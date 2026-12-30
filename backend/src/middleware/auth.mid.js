import jwt from 'jsonwebtoken';
import handler from 'express-async-handler';
import { FORBIDDEN, UNAUTHORIZED } from '../constants/httpStatus.js';
import { UserModel } from '../models/user.model.js';
import { HttpError } from '../utils/httpError.js';

const readToken = req => {
  const header = req.get('authorization') ?? '';
  return header.startsWith('Bearer ') ? header.slice(7) : null;
};

const signInAgain = () => new HttpError(UNAUTHORIZED, 'Please log in again');

/**
 * Lets the request through only for a real, active user. The account is read
 * from the database every time, so blocking someone or removing their admin
 * role works at once and not only when their login expires.
 */
export default handler(async (req, res, next) => {
  const token = readToken(req);
  if (!token) throw new HttpError(UNAUTHORIZED, 'Please log in first');

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET, {
      algorithms: ['HS256'],
    });
  } catch {
    throw signInAgain();
  }

  const user = await UserModel.findById(decoded.id);
  if (!user) throw signInAgain();
  if (user.isBlocked) {
    throw new HttpError(UNAUTHORIZED, 'This account is blocked');
  }

  // A login made before the last password change is no longer valid.
  // Token times are whole seconds, so compare whole seconds.
  const changedAt = Math.floor((user.passwordChangedAt?.getTime() ?? 0) / 1000);
  if (decoded.iat < changedAt) throw signInAgain();

  req.user = user;
  next();
});

export const adminOnly = (req, res, next) =>
  next(
    req.user?.isAdmin
      ? undefined
      : new HttpError(FORBIDDEN, 'Only an admin can do this')
  );
