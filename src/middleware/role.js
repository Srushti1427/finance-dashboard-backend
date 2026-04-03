const { ApiError } = require("../utils/errors");

module.exports = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return next(new ApiError(403, `Access denied. Required role: ${roles.join(", ")}. Your role: ${req.user.role}`));
    }
    next();
  };
};