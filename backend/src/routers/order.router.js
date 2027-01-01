import { Router } from 'express';
import handler from 'express-async-handler';
import auth from '../middleware/auth.mid.js';
import { limitNewOrders } from '../middleware/limits.mid.js';
import { BAD_REQUEST, CONFLICT, NOT_FOUND } from '../constants/httpStatus.js';
import { FoodModel } from '../models/food.model.js';
import { OrderModel } from '../models/order.model.js';
import { OrderStatus } from '../constants/orderStatus.js';
import { sendEmailReceipt } from '../helpers/mail.helper.js';
import {
  capturePaypalOrder,
  createPaypalOrder,
  findEarlierPayment,
} from '../helpers/payment.helper.js';
import { releasePortions, reservePortions } from '../helpers/portions.helper.js';
import { HttpError } from '../utils/httpError.js';
import { paginate } from '../utils/paginate.js';
import { isId, number, text } from '../utils/validate.js';

const router = Router();
router.use(auth);

const MAX_ITEMS = 50;
const MAX_QUANTITY = 10;

const roundMoney = amount => Math.round(amount * 100) / 100;

/** Only food ids and quantities come from the browser, never prices. */
const readItems = async items => {
  if (!Array.isArray(items) || items.length === 0) {
    throw new HttpError(BAD_REQUEST, 'Your cart is empty');
  }
  const ids = items.map(item => item?.food?.id ?? item?.food);
  if (
    items.length > MAX_ITEMS ||
    !ids.every(isId) ||
    new Set(ids).size !== ids.length
  ) {
    throw new HttpError(BAD_REQUEST, 'The cart is not valid');
  }

  const foods = await FoodModel.find({ _id: { $in: ids } });
  return items.map((item, index) => {
    const food = foods.find(({ id }) => id === ids[index]);
    if (!food) {
      throw new HttpError(
        BAD_REQUEST,
        'Some food in your cart is no longer available'
      );
    }
    const quantity = number(item.quantity, 'Quantity', {
      min: 1,
      max: MAX_QUANTITY,
    });
    if (!Number.isInteger(quantity)) {
      throw new HttpError(BAD_REQUEST, 'Quantity must be a whole number');
    }
    if (food.portions < quantity) {
      throw new HttpError(
        CONFLICT,
        food.portions === 0
          ? `Sorry, "${food.name}" is all gone`
          : `Only ${food.portions} of "${food.name}" left`
      );
    }
    return {
      food: food._id,
      donor: food.owner,
      name: food.name,
      imageUrl: food.imageUrl,
      quantity,
      price: roundMoney(food.price * quantity),
    };
  });
};

const readLocation = location => ({
  lat: String(number(location?.lat, 'Location', { min: -90, max: 90 })),
  // Leaflet goes past 180 when the map is dragged around the world.
  lng: String(number(location?.lng, 'Location', { min: -3600, max: 3600 })),
});

const findNewOrder = async user => {
  const order = await OrderModel.findOne({
    user: user._id,
    status: OrderStatus.NEW,
  })
    .sort('-createdAt')
    .populate('items.food', '-owner');
  if (!order) throw new HttpError(NOT_FOUND, 'Order not found');
  return order;
};

/** Saves the new status. False when another request already did it. */
const finishOrder = async (order, user, changes) => {
  const finished = await OrderModel.findOneAndUpdate(
    { _id: order._id, status: OrderStatus.NEW },
    { $set: changes },
    { returnDocument: 'after' }
  );
  // Vercel stops working after the answer, so the email goes out before it.
  if (finished) await sendEmailReceipt(finished, user);
  return Boolean(finished);
};

/**
 * Takes the portions first and then finishes the order. When anything goes
 * wrong, a refused payment for example, the portions go back.
 */
const reserveAndFinish = async (order, user, getChanges) => {
  await reservePortions(order.items);
  let isFinished = false;
  try {
    isFinished = await finishOrder(order, user, await getChanges());
  } finally {
    if (!isFinished) await releasePortions(order.items);
  }
};

router.post(
  '/create',
  limitNewOrders,
  handler(async (req, res) => {
    const items = await readItems(req.body.items);
    const order = await OrderModel.create({
      user: req.user._id,
      name: text(req.body.name, 'Name', { max: 80 }),
      address: text(req.body.address, 'Address', { min: 5, max: 300 }),
      addressLatLng: readLocation(req.body.addressLatLng),
      items,
      totalPrice: roundMoney(items.reduce((sum, item) => sum + item.price, 0)),
    });
    // A visitor has one unfinished order, so the older ones go.
    await OrderModel.deleteMany({
      user: req.user._id,
      status: OrderStatus.NEW,
      _id: { $ne: order._id },
    });
    res.status(201).send(order);
  })
);

router.get(
  '/newOrderForCurrentUser',
  handler(async (req, res) => {
    res.send(await findNewOrder(req.user));
  })
);

router.put(
  '/confirmFree',
  handler(async (req, res) => {
    const order = await findNewOrder(req.user);
    if (order.totalPrice > 0) {
      throw new HttpError(BAD_REQUEST, 'This order needs a payment');
    }
    await reserveAndFinish(order, req.user, () => ({
      status: OrderStatus.CONFIRMED,
    }));
    res.send({ id: order.id });
  })
);

router.post(
  '/paypal/create',
  handler(async (req, res) => {
    const order = await findNewOrder(req.user);
    if (order.totalPrice <= 0) {
      throw new HttpError(BAD_REQUEST, 'This order is free');
    }

    const earlierPayment = await findEarlierPayment(order);
    if (earlierPayment) {
      // The money is already taken, so this order counts even if the last
      // portion went to someone else meanwhile.
      await reservePortions(order.items).catch(error =>
        console.error(`Order ${order.id} is paid, but: ${error.message}`)
      );
      await finishOrder(order, req.user, {
        status: OrderStatus.PAYED,
        paymentId: earlierPayment,
      });
      res.send({ paidOrderId: order.id });
      return;
    }

    order.paypalOrderId = await createPaypalOrder(order);
    await order.save();
    res.send({ paypalOrderId: order.paypalOrderId });
  })
);

router.post(
  '/paypal/capture',
  handler(async (req, res) => {
    const order = await findNewOrder(req.user);
    await reserveAndFinish(order, req.user, async () => ({
      status: OrderStatus.PAYED,
      paymentId: await capturePaypalOrder(order, req.body.paypalOrderId),
    }));
    res.send({ id: order.id });
  })
);

router.get(
  '/track/:orderId',
  handler(async (req, res) => {
    const { orderId } = req.params;
    const filter = { _id: orderId };
    if (!req.user.isAdmin) filter.user = req.user._id;

    const order = isId(orderId)
      ? await OrderModel.findOne(filter).populate('items.food', '-owner')
      : null;
    if (!order) throw new HttpError(NOT_FOUND, 'Order not found');
    // Both sides need each other's contact for the pickup, but only once the
    // order is really placed.
    if (order.status !== OrderStatus.NEW) {
      await order.populate('items.donor', 'name email');
    }
    res.send(order);
  })
);

/** Orders for food this user listed, with only what the donor needs. */
router.get(
  '/received',
  handler(async (req, res) => {
    const filter = {
      'items.donor': req.user._id,
      status: { $ne: OrderStatus.NEW },
    };
    const result = await paginate(OrderModel, filter, req, query =>
      query.populate('user', 'email')
    );
    res.send({
      ...result,
      items: result.items.map(order => ({
        id: order.id,
        createdAt: order.createdAt,
        status: order.status,
        name: order.name,
        address: order.address,
        email: order.user?.email,
        foods: order.items
          .filter(item => item.donor?.equals(req.user._id))
          .map(({ name, quantity }) => ({ name, quantity })),
      })),
    });
  })
);

router.get('/allstatus', (req, res) => {
  res.send(Object.values(OrderStatus));
});

router.get(
  '/:status?',
  handler(async (req, res) => {
    const filter = {};
    if (!req.user.isAdmin) filter.user = req.user._id;
    if (req.params.status) filter.status = req.params.status;

    res.send(
      await paginate(OrderModel, filter, req, query =>
        query.populate('items.food', '-owner')
      )
    );
  })
);

export default router;
