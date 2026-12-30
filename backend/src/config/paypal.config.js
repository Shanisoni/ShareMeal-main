import { BAD_GATEWAY, SERVICE_UNAVAILABLE } from '../constants/httpStatus.js';
import { HttpError } from '../utils/httpError.js';

export const PAYMENT_CURRENCY = 'USD';

const API =
  process.env.PAYPAL_API_BASE ||
  (process.env.PAYPAL_ENV === 'live'
    ? 'https://api-m.paypal.com'
    : 'https://api-m.sandbox.paypal.com');

export const isPaypalReady = () =>
  Boolean(process.env.PAYPAL_CLIENT_ID && process.env.PAYPAL_CLIENT_SECRET);

let savedToken = { value: null, expiresAt: 0 };

const send = async (path, options) => {
  let response;
  try {
    response = await fetch(API + path, {
      ...options,
      signal: AbortSignal.timeout(20_000),
    });
  } catch (error) {
    console.error('PayPal is not reachable:', error.message);
    throw new HttpError(BAD_GATEWAY, 'PayPal is not reachable, try again');
  }
  const body = await response.json().catch(() => ({}));
  return { ok: response.ok, status: response.status, body };
};

const getToken = async () => {
  if (savedToken.value && Date.now() < savedToken.expiresAt) {
    return savedToken.value;
  }
  const { PAYPAL_CLIENT_ID, PAYPAL_CLIENT_SECRET } = process.env;
  const login = Buffer.from(
    `${PAYPAL_CLIENT_ID}:${PAYPAL_CLIENT_SECRET}`
  ).toString('base64');

  const { ok, status, body } = await send('/v1/oauth2/token', {
    method: 'POST',
    headers: {
      Authorization: `Basic ${login}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: 'grant_type=client_credentials',
  });
  if (!ok) {
    console.error('PayPal refused the client id or secret:', status);
    throw new HttpError(BAD_GATEWAY, 'Payment is not available right now');
  }
  savedToken = {
    value: body.access_token,
    expiresAt: Date.now() + (body.expires_in - 60) * 1000,
  };
  return savedToken.value;
};

/** requestId makes PayPal answer a repeated request without doing it twice. */
export const paypal = async (method, path, { body, requestId } = {}) => {
  if (!isPaypalReady()) {
    throw new HttpError(SERVICE_UNAVAILABLE, 'Online payment is not set up yet');
  }
  return send(path, {
    method,
    headers: {
      Authorization: `Bearer ${await getToken()}`,
      'Content-Type': 'application/json',
      ...(requestId && { 'PayPal-Request-Id': requestId }),
    },
    body: body && JSON.stringify(body),
  });
};
