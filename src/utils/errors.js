/**
 * Custom error handler and response formatter
 * Ensures consistent error responses across the API
 */

class ApiError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
  }
}

const errorHandler = (err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';

  console.error(`[${new Date().toISOString()}] Error:`, {
    statusCode,
    message,
    path: req.path,
    method: req.method
  });

  res.status(statusCode).json({
    success: false,
    error: {
      statusCode,
      message,
      timestamp: new Date().toISOString()
    }
  });
};

const successResponse = (data, message = 'Success', statusCode = 200) => ({
  success: true,
  message,
  data,
  timestamp: new Date().toISOString()
});

module.exports = {
  ApiError,
  errorHandler,
  successResponse
};
