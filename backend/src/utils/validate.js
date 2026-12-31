import mongoose from 'mongoose';
import { BAD_REQUEST } from '../constants/httpStatus.js';
import { isEasyPassword } from './easyPassword.js';
import { HttpError } from './httpError.js';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const fail = message => {
  throw new HttpError(BAD_REQUEST, message);
};

// Only real text passes, so an object can never reach a database query.
export const text = (value, label, { min = 1, max = 200 } = {}) => {
  if (typeof value !== 'string') fail(`${label} is required`);
  const trimmed = value.trim();
  if (trimmed.length < min) {
    fail(
      min === 1
        ? `${label} is required`
        : `${label} must be at least ${min} characters`
    );
  }
  if (trimmed.length > max) fail(`${label} is too long`);
  return trimmed;
};

export const email = value => {
  const address = text(value, 'Email', { max: 254 }).toLowerCase();
  if (!EMAIL.test(address)) fail('Email is not valid');
  return address;
};

const PASSWORD_MIN = 10;

// bcrypt only reads the first 72 bytes, so longer passwords are refused.
export const newPassword = (value, { name = '', email: address = '' } = {}) => {
  if (typeof value !== 'string' || value.length < PASSWORD_MIN) {
    fail(`Password must be at least ${PASSWORD_MIN} characters`);
  }
  if (Buffer.byteLength(value) > 72) fail('Password is too long');
  if (isEasyPassword(value, [name, address, address.split('@')[0]])) {
    fail('That password is easy to guess. Try three random words');
  }
  return value;
};

export const number = (value, label, { min = 0, max = 100000 } = {}) => {
  const parsed =
    typeof value === 'string' && value.trim() === '' ? NaN : Number(value);
  if (value === null || !Number.isFinite(parsed)) {
    fail(`${label} must be a number`);
  }
  if (parsed < min || parsed > max) {
    fail(`${label} must be between ${min} and ${max}`);
  }
  return parsed;
};

/** Accepts "Lucknow, Kanpur" or ["Lucknow", "Kanpur"]. */
export const list = (value, label, { required = false } = {}) => {
  const parts = Array.isArray(value)
    ? value
    : typeof value === 'string'
      ? value.split(',')
      : [];
  const clean = parts
    .filter(part => typeof part === 'string')
    .map(part => part.trim())
    .filter(Boolean);
  if (required && clean.length === 0) fail(`${label} is required`);
  if (clean.length > 10 || clean.some(part => part.length > 60)) {
    fail(`${label} is too long`);
  }
  return [...new Set(clean)];
};

export const isId = value =>
  typeof value === 'string' && mongoose.isObjectIdOrHexString(value);

/** Lets visitors search for any text, including ( [ * and so on. */
export const searchRegex = value =>
  new RegExp(
    String(value)
      .slice(0, 100)
      .replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
    'i'
  );
