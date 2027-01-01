import cors from 'cors';
import express from 'express';
import handler from 'express-async-handler';
import helmet from 'helmet';
import foodRouter from './routers/food.router.js';
import userRouter from './routers/user.router.js';
import orderRouter from './routers/order.router.js';
import uploadRouter from './routers/upload.router.js';
import { connectToDatabase } from './config/database.config.js';
import { isPaypalReady, PAYMENT_CURRENCY } from './config/paypal.config.js';
import { SERVICE_UNAVAILABLE } from './constants/httpStatus.js';
import { apiNotFound, errorHandler } from './middleware/error.mid.js';
import { limitRequests } from './middleware/limits.mid.js';
import { HttpError } from './utils/httpError.js';

const app = express();

// The host puts a proxy in front. The real visitor is read in limits.mid.js.
app.set('trust proxy', 1);
app.disable('x-powered-by');
app.use(
  helmet({
    // PayPal, Cloudinary and the map load from many hosts of their own.
    contentSecurityPolicy: false,
    // PayPal opens a window that has to talk back to this page.
    crossOriginOpenerPolicy: { policy: 'same-origin-allow-popups' },
    // OpenStreetMap only serves map pictures when it knows the website.
    referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
  })
);

if (process.env.NODE_ENV !== 'production') {
  app.use(cors({ origin: 'http://localhost:3000' }));
}

/** True when the database answers. Connects first if that did not happen yet. */
const isReady = async () => {
  if (!process.env.JWT_SECRET) {
    console.error('JWT_SECRET is not set. Add it to the environment.');
    return false;
  }
  try {
    await connectToDatabase();
    return true;
  } catch (error) {
    console.error('Database not reachable:', error.message);
    return false;
  }
};

app.get(
  '/api/health',
  handler(async (req, res) => {
    const ready = await isReady();
    res
      .status(ready ? 200 : SERVICE_UNAVAILABLE)
      .send({ status: ready ? 'ok' : 'not ready' });
  })
);

app.get('/api/config', (req, res) => {
  res.send({
    currency: PAYMENT_CURRENCY,
    paypalClientId: isPaypalReady() ? process.env.PAYPAL_CLIENT_ID : null,
  });
});

app.use('/api', limitRequests, (req, res, next) => {
  // Answers can hold private details, so browsers must not keep them.
  res.set('Cache-Control', 'no-store');
  next();
});
app.use(
  '/api',
  handler(async (req, res, next) => {
    if (await isReady()) return next();
    throw new HttpError(
      SERVICE_UNAVAILABLE,
      'ShareMeal is not available right now, please try again in a minute'
    );
  })
);
app.use('/api', express.json({ limit: '100kb' }));
app.use('/api/foods', foodRouter);
app.use('/api/users', userRouter);
app.use('/api/orders', orderRouter);
app.use('/api/upload', uploadRouter);
app.use('/api', apiNotFound);
app.use('/api', errorHandler);

export default app;
