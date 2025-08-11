const jwt = require("jsonwebtoken");
const User = require("../model/userModel");

require("dotenv").config();

const authMiddlewareHandler = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.success("Unauthorized - No token provided", null, 401);
    }

    const token = authHeader.split(" ")[1];

    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
      return res.success("Invalid or expired token", null, 401);
    }

    const user = await User.findById(decoded.id).select("-password");
    if (!user) {
      return res.success("User not found", null, 404);
    }

    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
};

module.exports = authMiddlewareHandler;
