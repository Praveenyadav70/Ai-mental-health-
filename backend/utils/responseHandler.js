/**
 * ============================================================================
 * MEDIRESQ - Health & Emergency Cloud Platform
 * Utils: Standardized API Response Handler
 * [SIH Presentation]: Clean REST API response contracts
 * ============================================================================
 */

function sendSuccess(res, data = {}, message = 'Operation successful', statusCode = 200) {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
    timestamp: new Date().toISOString()
  });
}

function sendError(res, message = 'Internal Server Error', statusCode = 500, details = null) {
  return res.status(statusCode).json({
    success: false,
    message,
    details,
    timestamp: new Date().toISOString()
  });
}

module.exports = {
  sendSuccess,
  sendError
};
