import { PAYMENT_CURRENCY, paypal } from '../config/paypal.config.js';
import { BAD_GATEWAY, BAD_REQUEST } from '../constants/httpStatus.js';
import { HttpError } from '../utils/httpError.js';

const notConfirmed = () =>
  new HttpError(BAD_REQUEST, 'PayPal did not confirm this payment');

const amountOf = order => order.totalPrice.toFixed(2);

const isFor = (order, unit) =>
  unit?.custom_id === order.id &&
  unit.amount?.currency_code === PAYMENT_CURRENCY &&
  unit.amount?.value === amountOf(order);

/** The amount comes from our own order and never from the browser. */
export const createPaypalOrder = async order => {
  const { ok, body } = await paypal('POST', '/v2/checkout/orders', {
    body: {
      intent: 'CAPTURE',
      purchase_units: [
        {
          custom_id: order.id,
          description: 'ShareMeal order',
          amount: { currency_code: PAYMENT_CURRENCY, value: amountOf(order) },
        },
      ],
    },
  });
  if (!ok || !body.id) {
    console.error('PayPal could not create the order:', body.name);
    throw new HttpError(BAD_GATEWAY, 'Payment could not be started');
  }
  return body.id;
};

/**
 * Takes the money and returns PayPal's payment id. The check against our order
 * comes first, so nobody is charged for an order that has changed meanwhile.
 */
export const capturePaypalOrder = async (order, paypalOrderId) => {
  if (!/^[A-Z0-9]{8,36}$/i.test(paypalOrderId ?? '')) throw notConfirmed();
  const path = `/v2/checkout/orders/${paypalOrderId}`;

  const before = await paypal('GET', path);
  if (!before.ok || !isFor(order, before.body.purchase_units?.[0])) {
    throw notConfirmed();
  }

  let paid = before.body;
  // Already COMPLETED means the money was taken but not saved here yet.
  if (paid.status !== 'COMPLETED') {
    const captured = await paypal('POST', `${path}/capture`, {
      requestId: `capture-${paypalOrderId}`,
    });
    if (!captured.ok) {
      console.error('PayPal capture failed:', captured.body.name);
      throw notConfirmed();
    }
    paid = captured.body;
  }

  const payment = paid.purchase_units?.[0]?.payments?.captures?.[0];
  if (
    paid.status !== 'COMPLETED' ||
    payment?.status !== 'COMPLETED' ||
    payment.amount?.currency_code !== PAYMENT_CURRENCY ||
    payment.amount?.value !== amountOf(order)
  ) {
    throw notConfirmed();
  }
  return payment.id;
};

/**
 * If the server stopped right after PayPal took the money, the order still
 * looks unpaid here. This finds that payment, so nobody pays twice.
 */
export const findEarlierPayment = async order => {
  if (!order.paypalOrderId) return null;
  const { ok, body } = await paypal(
    'GET',
    `/v2/checkout/orders/${order.paypalOrderId}`
  );
  return ok && body.status === 'COMPLETED'
    ? capturePaypalOrder(order, order.paypalOrderId)
    : null;
};
