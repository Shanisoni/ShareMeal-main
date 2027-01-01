import { model, Schema } from 'mongoose';

const RateLimitSchema = new Schema({
  _id: String,
  hits: { type: Number, required: true },
  resetAt: { type: Date, required: true },
});

// The database deletes old counts by itself.
RateLimitSchema.index({ resetAt: 1 }, { expireAfterSeconds: 0 });

export const RateLimitModel = model('rateLimit', RateLimitSchema);
