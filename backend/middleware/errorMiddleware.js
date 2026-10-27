/**
 * ============================================================================
 * MEDIRESQ - Pure Backend REST API Error Middleware
 * ============================================================================
 */

const { sendError } = require('../utils/responseHandler');

function notFoundHandler(req, res, next) {
  return sendError(res, `API Endpoint not found: ${req.method} ${req.originalUrl}`, 404);
}

function errorHandler(err, req, res, next) {
  console.error('🔥 [Backend API Exception Handler]:', err.message);
  
  const statusCode = err.status || err.statusCode || 500;
  const message = err.message || 'Internal Server Error';

  return sendError(res, message, statusCode, process.env.NODE_ENV === 'development' ? err.stack : undefined);
}

module.exports = {
  notFoundHandler,
  errorHandler
};
