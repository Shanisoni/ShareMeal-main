import { ipKeyGenerator, rateLimit } from 'express-rate-limit';
import { DatabaseStore } from './databaseStore.js';

const MINUTE = 60 * 1000;

/**
 * Render sits behind Cloudflare, so the connection address belongs to one of
 * their servers and is shared by many visitors. Cloudflare sends the real
 * address in this header and refuses requests that try to set it themselves.
 */
const visitorAddress = req =>
  (process.env.RENDER && req.get('cf-connecting-ip')) || req.ip;

const byVisitor = req => ipKeyGenerator(visitorAddress(req));
const byUser = req => req.user.id;

const limit = (minutes, amount, message, options) =>
  rateLimit({
    windowMs: minutes * MINUTE,
    limit: amount,
    keyGenerator: byVisitor,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message },
    ...options,
  });

// Only against a flood from one visitor, so a count per server is enough.
export const limitRequests = limit(
  5,
  600,
  'Too many requests, please wait a few minutes'
);

// Stops password guessing. Correct logins are not counted.
export const limitGuesses = limit(
  15,
  20,
  'Too many tries, please wait 15 minutes',
  { store: new DatabaseStore('guesses'), skipSuccessfulRequests: true }
);

// The same for one account, when the guesses come from many computers. It is
// higher than the limit above, so one person cannot lock out someone else.
export const limitAccountGuesses = limit(
  60,
  50,
  'Too many tries for this account, please try again in an hour',
  {
    store: new DatabaseStore('account'),
    skipSuccessfulRequests: true,
    keyGenerator: req => {
      const email = req.user?.email ?? req.body.email;
      return typeof email === 'string'
        ? `account:${email.trim().toLowerCase().slice(0, 254)}`
        : byVisitor(req);
    },
  }
);

// A lost password has its own count, so wrong passwords do not use it up.
export const limitRecovery = limit(
  15,
  10,
  'Too many tries, please wait 15 minutes',
  { store: new DatabaseStore('recovery'), skipSuccessfulRequests: true }
);

export const limitNewAccounts = limit(
  60,
  20,
  'Too many new accounts, please try again in an hour',
  { store: new DatabaseStore('accounts') }
);

// These need the logged in user, so they come after the auth check.
export const limitNewFoods = limit(
  60,
  20,
  'You listed a lot of food, please try again in an hour',
  {
    store: new DatabaseStore('foods'),
    keyGenerator: byUser,
    skipFailedRequests: true,
  }
);

export const limitNewOrders = limit(
  60,
  30,
  'You made a lot of orders, please try again in an hour',
  {
    store: new DatabaseStore('orders'),
    keyGenerator: byUser,
    skipFailedRequests: true,
  }
);

export const limitUploads = limit(
  60,
  30,
  'Too many photos, please try again in an hour',
  { store: new DatabaseStore('photos'), keyGenerator: byUser }
);
