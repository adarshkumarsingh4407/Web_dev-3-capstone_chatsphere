const express = require("express");
const { register, login, refresh } = require("../controllers/authController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.post("/refresh", refresh);

// Test ke liye protected route
router.get("/me", protect, (req, res) => {
  res.json(req.user);
});

module.exports = router;