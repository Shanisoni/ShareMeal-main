import { Router } from 'express';
import handler from 'express-async-handler';
import { FoodModel } from '../models/food.model.js';
import auth from '../middleware/auth.mid.js';
import {
  BAD_REQUEST,
  FORBIDDEN,
  NOT_FOUND,
} from '../constants/httpStatus.js';
import { HttpError } from '../utils/httpError.js';
import { isId, list, number, searchRegex, text } from '../utils/validate.js';

const router = Router();

const readImageUrl = value => {
  const url = text(value, 'Photo', { max: 500 }).replace(
    /^http:\/\/res\.cloudinary\.com\//,
    'https://res.cloudinary.com/'
  );
  if (!/^https:\/\//.test(url) && !/^\/foods\/[\w.-]+$/.test(url)) {
    throw new HttpError(BAD_REQUEST, 'Photo is not valid');
  }
  return url;
};

const readFood = body => ({
  name: text(body.name, 'Food name', { min: 3, max: 80 }),
  price: Math.round(number(body.price, 'Price', { max: 10000 }) * 100) / 100,
  quantity:
    body.quantity === undefined ||
    body.quantity === null ||
    body.quantity === ''
      ? undefined
      : number(body.quantity, 'Quantity', { max: 10000 }),
  tags: list(body.tags, 'City', { required: true }),
  origins: list(body.origins, 'Locality', { required: true }),
  cookTime: text(body.cookTime, 'Expiry time', { max: 40 }),
  imageUrl: readImageUrl(body.imageUrl),
});

const findFood = async id => {
  const food = isId(id) ? await FoodModel.findById(id) : null;
  if (!food) throw new HttpError(NOT_FOUND, 'Food not found');
  return food;
};

const findOwnFood = async (id, user) => {
  const food = await findFood(id);
  if (!user.isAdmin && !food.owner?.equals(user._id)) {
    throw new HttpError(FORBIDDEN, 'You can only change food you listed');
  }
  return food;
};

router.get(
  '/',
  handler(async (req, res) => {
    res.send(await FoodModel.find({}).sort('-createdAt'));
  })
);

// An admin manages all food, everyone else the food they listed.
router.get(
  '/mine/:searchTerm?',
  auth,
  handler(async (req, res) => {
    const filter = req.user.isAdmin ? {} : { owner: req.user._id };
    if (req.params.searchTerm) {
      filter.name = searchRegex(req.params.searchTerm);
    }
    res.send(await FoodModel.find(filter).sort('-createdAt'));
  })
);

router.post(
  '/',
  auth,
  handler(async (req, res) => {
    const food = await FoodModel.create({
      ...readFood(req.body),
      owner: req.user._id,
    });
    res.status(201).send(food);
  })
);

router.put(
  '/',
  auth,
  handler(async (req, res) => {
    const food = await findOwnFood(req.body.id, req.user);
    food.set(readFood(req.body));
    await food.save();
    res.send(food);
  })
);

router.delete(
  '/:foodId',
  auth,
  handler(async (req, res) => {
    const food = await findOwnFood(req.params.foodId, req.user);
    await FoodModel.deleteOne({ _id: food._id });
    res.sendStatus(204);
  })
);

router.get(
  '/tags',
  handler(async (req, res) => {
    const [tags, count] = await Promise.all([
      FoodModel.aggregate([
        { $unwind: '$tags' },
        { $group: { _id: '$tags', count: { $sum: 1 } } },
        { $project: { _id: 0, name: '$_id', count: '$count' } },
        { $sort: { count: -1, name: 1 } },
      ]),
      FoodModel.countDocuments(),
    ]);
    res.send([{ name: 'All', count }, ...tags]);
  })
);

router.get(
  '/search/:searchTerm',
  handler(async (req, res) => {
    const term = searchRegex(req.params.searchTerm);
    res.send(
      await FoodModel.find({
        $or: [{ name: term }, { tags: term }, { origins: term }],
      }).sort('-createdAt')
    );
  })
);

router.get(
  '/tag/:tag',
  handler(async (req, res) => {
    res.send(
      await FoodModel.find({ tags: req.params.tag }).sort('-createdAt')
    );
  })
);

router.get(
  '/:foodId',
  handler(async (req, res) => {
    res.send(await findFood(req.params.foodId));
  })
);

export default router;
