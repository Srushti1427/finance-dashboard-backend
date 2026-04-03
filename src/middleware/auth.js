const jwt = require("jsonwebtoken");
const { ApiError } = require("../utils/errors");

module.exports = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      throw new ApiError(401, "Missing or invalid authorization header. Format: Bearer <token>");
    }

    const token = authHeader.split(" ")[1];

    if (!token) {
      throw new ApiError(401, "No token provided");
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = decoded;
      next();
    } catch (err) {
      if (err.name === "TokenExpiredError") {
        throw new ApiError(401, "Token has expired");
      }
      throw new ApiError(401, "Invalid token");
    }
  } catch (err) {
    next(err);
  }
};
