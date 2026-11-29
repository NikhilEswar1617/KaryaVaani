// src/middleware/errorHandler.js
// Standardized JSON error response handler

function errorHandler(err, req, res, next) {
  console.error(`❌ [Error ${req.method} ${req.url}]:`, err.stack || err.message);

  const status = err.status || err.statusCode || 500;
  const message = err.message || 'Internal server error occurred.';

  res.status(status).json({
    success: false,
    error: message,
    code: err.code || 'SERVER_ERROR',
    timestamp: new Date().toISOString()
  });
}

function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    error: `Endpoint not found: ${req.method} ${req.originalUrl}`,
    code: 'NOT_FOUND'
  });
}

module.exports = {
  errorHandler,
  notFoundHandler
};
