import { model, Schema } from 'mongoose';

// The password hash must never leave the server.
const hidePassword = (_doc, result) => {
  delete result.password;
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
    address: { type: String, required: true, trim: true },
    isAdmin: { type: Boolean, default: false },
    isBlocked: { type: Boolean, default: false },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true, transform: hidePassword },
    toObject: { virtuals: true },
  }
);

export const UserModel = model('user', UserSchema);
