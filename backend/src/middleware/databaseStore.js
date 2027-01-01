import { RateLimitModel } from '../models/rateLimit.model.js';

const DUPLICATE_KEY = 11000;

/**
 * Keeps the counts of express-rate-limit in the database. Vercel runs many
 * small servers that do not share memory, so each would count from zero.
 */
export class DatabaseStore {
  constructor(name) {
    this.prefix = `${name}:`;
  }

  init({ windowMs }) {
    this.windowMs = windowMs;
  }

  async increment(key) {
    const _id = this.prefix + key;
    const now = new Date();
    const running = await RateLimitModel.findOneAndUpdate(
      { _id, resetAt: { $gt: now } },
      { $inc: { hits: 1 } },
      { returnDocument: 'after', lean: true }
    );
    if (running) return { totalHits: running.hits, resetTime: running.resetAt };

    const resetAt = new Date(now.getTime() + this.windowMs);
    try {
      await RateLimitModel.updateOne(
        { _id, resetAt: { $lte: now } },
        { $set: { hits: 1, resetAt } },
        { upsert: true }
      );
      return { totalHits: 1, resetTime: resetAt };
    } catch (error) {
      if (error.code !== DUPLICATE_KEY) throw error;
      // Another request started the count a moment ago, so join that one.
      return this.increment(key);
    }
  }

  async decrement(key) {
    await RateLimitModel.updateOne(
      { _id: this.prefix + key, hits: { $gt: 0 } },
      { $inc: { hits: -1 } }
    );
  }

  async resetKey(key) {
    await RateLimitModel.deleteOne({ _id: this.prefix + key });
  }
}
