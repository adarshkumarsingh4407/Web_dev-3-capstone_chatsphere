const express = require("express");
const {
  getMessages,
  getUnreadCounts,
  markAsRead,
} = require("../controllers/messageController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

// Dhyan do: "/unread/count" pehle likhna zaroori hai
router.get("/unread/count", protect, getUnreadCounts);
router.get("/:roomId", protect, getMessages);
router.put("/:roomId/read", protect, markAsRead);

module.exports = router;