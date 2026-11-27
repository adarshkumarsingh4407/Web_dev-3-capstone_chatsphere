const express = require("express");
const {
  createRoom,
  getMyRooms,
  joinRoom,
  leaveRoom,
  deleteRoom,
} = require("../controllers/roomController");
const { protect, adminOnly } = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/", protect, createRoom);
router.get("/", protect, getMyRooms);
router.put("/:id/join", protect, joinRoom);
router.put("/:id/leave", protect, leaveRoom);
router.delete("/:id", protect, adminOnly, deleteRoom);

module.exports = router;