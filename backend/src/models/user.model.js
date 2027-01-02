import { model, Schema } from 'mongoose';

// The hashes must never leave the server.
const hideHashes = (_doc, result) => {
  delete result.password;
  delete result.recoveryHash;
  return result;
};

const UserSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: { type: String, required: true },
    passwordChangedAt: { type: Date },
    recoveryHash: { type: String },
    address: { type: String, required: true, trim: true },
    isAdmin: { type: Boolean, default: false },
    isBlocked: { type: Boolean, default: false },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true, transform: hideHashes },
    toObject: { virtuals: true },
  }
);

export const UserModel = model('user', UserSchema);
