const { authenticateToken, authorizeRoles } = require('../utils/jwt');

module.exports = {
  authenticateToken,
  authorizeRoles,
  // Admin only middleware
  adminOnly: (req, res, next) => {
    return authorizeRoles('admin')(req, res, next);
  },
  // Manager and admin only middleware
  managerOrAdmin: (req, res, next) => {
    return authorizeRoles('admin', 'manager')(req, res, next);
  },
  // Staff, manager, and admin middleware
  staffOrAbove: (req, res, next) => {
    return authorizeRoles('admin', 'manager', 'staff')(req, res, next);
  }
};