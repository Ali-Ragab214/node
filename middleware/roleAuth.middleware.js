import HttpError from "../utils/HttpError.js";

// Middleware to check if user has required role(s)
export const roleAuth = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(new HttpError(401, "Unauthorized - User not found"));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(new HttpError(403, "Forbidden - Insufficient permissions"));
    }

    next();
  };
};

// Specific role middlewares
export const adminOnly = roleAuth("admin");
export const userOnly = roleAuth("user", "admin"); // Admin can access user routes
export const authorOnly = roleAuth("author", "admin");
