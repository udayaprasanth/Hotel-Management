const multer = require('multer');

/**
 * Centralized Express error handling middleware.
 * Ensures internal database details or stack traces are never exposed to clients.
 */
const errorHandler = (err, _req, res, _next) => {
  if (process.env.NODE_ENV !== 'test') {
    console.error('[API Error]', err.code || err.statusCode || 500, err.message);
  }

  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        message: 'Image file size must not exceed 5 MB.',
      });
    }
    return res.status(400).json({
      success: false,
      message: `File upload error: ${err.message}`,
    });
  }

  if (err.code === 'INVALID_FILE_TYPE') {
    return res.status(400).json({
      success: false,
      message: err.message,
    });
  }

  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({
      success: false,
      message: 'Invalid JSON payload.',
    });
  }

  // PostgreSQL error codes
  if (err.code === '22P02') {
    return res.status(400).json({
      success: false,
      message: 'Invalid input syntax.',
    });
  }

  if (err.code === '23514') {
    return res.status(400).json({
      success: false,
      message: 'Input violates database field constraints.',
    });
  }

  if (err.code === '42P01') {
    return res.status(503).json({
      success: false,
      message: 'Database table "hotels" is missing. Run "npm run db:init" in server/ to initialize the schema.',
    });
  }

  if (
    err.code === 'ECONNREFUSED' ||
    err.code === 'ENOTFOUND' ||
    err.code === '28P01' ||
    err.code === '28000' ||
    err.code === '3D000'
  ) {
    return res.status(503).json({
      success: false,
      message: 'Database service is unavailable. Please verify PostgreSQL is running and server/.env is configured.',
    });
  }

  const statusCode = err.statusCode || 500;
  const message =
    statusCode >= 500
      ? 'An unexpected server error occurred. Please try again later.'
      : err.message;

  return res.status(statusCode).json({
    success: false,
    message,
    ...(err.errors ? { errors: err.errors } : {}),
  });
};

module.exports = errorHandler;
