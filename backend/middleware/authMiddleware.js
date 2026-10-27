/**
 * ============================================================================
 * MEDIRESQ - Health & Emergency Cloud Platform
 * Middleware: Role-Based Access Control (RBAC) & Authentication
 * [SIH Presentation]: Explain authorization security for medical data
 * ============================================================================
 */

const { sendError } = require('../utils/responseHandler');

/**
 * Verify role authorization for protected endpoints
 */
function requireRole(...allowedRoles) {
  return (req, res, next) => {
    // Check role header or session / body token
    const userRole = req.headers['x-user-role'] || (req.body && req.body.role) || 'patient';
    
    if (allowedRoles.length > 0 && !allowedRoles.includes(userRole) && userRole !== 'admin') {
      return sendError(
        res,
        `Access denied: Role '${userRole}' is not authorized to access this resource.`,
        403
      );
    }
    
    req.userRole = userRole;
    next();
  };
}

module.exports = {
  requireRole
};
