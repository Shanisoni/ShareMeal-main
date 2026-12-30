import 'dotenv/config';
import path from 'path';
import { fileURLToPath } from 'url';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import foodRouter from './routers/food.router.js';
import userRouter from './routers/user.router.js';
import orderRouter from './routers/order.router.js';
import uploadRouter from './routers/upload.router.js';
import { connectToDatabase, isDatabaseReady } from './config/database.config.js';
import { isPaypalReady, PAYMENT_CURRENCY } from './config/paypal.config.js';
import { SERVICE_UNAVAILABLE } from './constants/httpStatus.js';
import { apiNotFound, errorHandler } from './middleware/error.mid.js';
import { limitRequests } from './middleware/limits.mid.js';
import { HttpError } from './utils/httpError.js';

const PORT = process.env.PORT || 5000;
const publicFolder = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  'public'
);

const isReady = () => isDatabaseReady() && Boolean(process.env.JWT_SECRET);

if (!process.env.JWT_SECRET) {
  console.error('JWT_SECRET is not set. Add it to the environment variables.');
}

const app = express();

// Render puts a proxy in front. The real visitor is read in limits.mid.js.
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

app.get('/api/health', (req, res) => {
  const ready = isReady();
  res
    .status(ready ? 200 : SERVICE_UNAVAILABLE)
    .send({ status: ready ? 'ok' : 'starting' });
});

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
app.use('/api', (req, res, next) =>
  next(
    isReady()
      ? undefined
      : new HttpError(
          SERVICE_UNAVAILABLE,
          'ShareMeal is starting, please try again in a minute'
        )
  )
);
app.use('/api', express.json({ limit: '100kb' }));
app.use('/api/foods', foodRouter);
app.use('/api/users', userRouter);
app.use('/api/orders', orderRouter);
app.use('/api/upload', uploadRouter);
app.use('/api', apiNotFound);

// These file names change with every build, so browsers may keep them.
app.use(
  '/static',
  express.static(path.join(publicFolder, 'static'), {
    immutable: true,
    maxAge: '1y',
    fallthrough: false,
  })
);
app.use(express.static(publicFolder, { index: false, maxAge: '1h' }));
app.get('*', (req, res) => {
  res.set('Cache-Control', 'no-cache');
  res.sendFile(path.join(publicFolder, 'index.html'));
});

app.use(errorHandler);

const server = app.listen(PORT, () => {
  console.log(`Listening on port ${PORT}`);
  connectToDatabase();
});

// Render sends this before a new version starts. Finish open requests first.
process.on('SIGTERM', () => server.close(() => process.exit(0)));
