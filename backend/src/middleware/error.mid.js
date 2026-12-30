import multer from 'multer';
import { BAD_REQUEST, CONFLICT, NOT_FOUND } from '../constants/httpStatus.js';
import { HttpError } from '../utils/httpError.js';

export const apiNotFound = (req, res, next) =>
  next(new HttpError(NOT_FOUND, 'Not found'));

const describe = error => {
  if (error instanceof HttpError) return [error.status, error.message];
  if (error instanceof multer.MulterError) {
    return [
      BAD_REQUEST,
      error.code === 'LIMIT_FILE_SIZE'
        ? 'The photo must be smaller than 5 MB'
        : 'The photo could not be read',
    ];
  }
  if (error.name === 'ValidationError' || error.name === 'CastError') {
    return [BAD_REQUEST, 'Some details are not valid'];
  }
  if (error.code === 11000) return [CONFLICT, 'This already exists'];
  // Errors from Express itself, such as broken JSON or a too large request.
  if (error.expose && error.status) {
    return [error.status, 'The request is not valid'];
  }
  return [500, 'Something went wrong, please try again'];
};

// Express only treats a function with four arguments as an error handler.
export const errorHandler = (error, req, res, next) => {
  if (res.headersSent) return next(error);
  const [status, message] = describe(error);
  if (status === 500) console.error(`${req.method} ${req.path}`, error);
  res.status(status).json({ message });
};
