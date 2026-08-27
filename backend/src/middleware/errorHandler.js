const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal Server Error';

  // Handle specific domain errors cleanly
  if (message.includes('INTEGRATION_NOT_CONNECTED')) {
    statusCode = 400;
  } else if (message.includes('AUTH_EXPIRED')) {
    statusCode = 401;
  } else if (message.includes('MISSING_FIELDS')) {
    statusCode = 422;
  } else if (message.includes('RATE_LIMIT')) {
    statusCode = 429;
  }

  // Hide internal stack trace details in production
  const response = {
    success: false,
    error: message,
    code: err.code || (statusCode === 401 ? 'AUTH_ERROR' : statusCode === 403 ? 'FORBIDDEN' : 'SERVER_ERROR'),
  };

  if (process.env.NODE_ENV === 'development' && statusCode === 500) {
    response.stack = err.stack;
  }

  res.status(statusCode).json(response);
};

module.exports = errorHandler;
