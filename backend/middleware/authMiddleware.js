const jwt = require("jsonwebtoken");
const User = require("../models/User");

// Token check: login hai ya nahi
const protect = async (req, res, next) => {
  try {
    const header = req.headers.authorization;

    if (!header || !header.startsWith("Bearer ")) {
      res.status(401);
      throw new Error("Not authorized, no token");
    }

    const token = header.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    req.user = await User.findById(decoded.id).select("-password -refreshToken");
    if (!req.user) {
      res.status(401);
      throw new Error("User not found");
    }

    next();
  } catch (error) {
    if (res.statusCode === 200) res.status(401);
    next(error);
  }
};

// Role check: sirf admin ke liye
const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === "admin") {
    next();
  } else {
    res.status(403);
    next(new Error("Access denied, admin only"));
  }
};

module.exports = { protect, adminOnly };