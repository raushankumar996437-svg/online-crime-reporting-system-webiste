// src/utils/errorHandler.js
class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

// Handle Mongoose Errors
const handleMongooseError = (err) => {
  // Duplicate key
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    return new AppError(`${field} already exists. Please use a different value.`, 400);
  }
  // Validation error
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map(e => e.message);
    return new AppError(`Validation Error: ${messages.join(', ')}`, 400);
  }
  // Cast error (invalid ObjectId)
  if (err.name === 'CastError') {
    return new AppError(`Invalid ${err.path}: ${err.value}`, 400);
  }
  // JWT errors
  if (err.name === 'JsonWebTokenError') return new AppError('Invalid token. Please login again.', 401);
  if (err.name === 'TokenExpiredError') return new AppError('Token expired. Please login again.', 401);
  return err;
};

module.exports = { AppError, asyncHandler, handleMongooseError };
