const Room = require("../models/Room");
const Message = require("../models/Message");

// GET /api/messages/:roomId  -> room ki purani messages
const getMessages = async (req, res, next) => {
  try {
    const room = await Room.findById(req.params.roomId);
    if (!room) {
      res.status(404);
      throw new Error("Room not found");
    }

    const isMember = room.members.some(
      (m) => m.toString() === req.user._id.toString()
    );
    if (!isMember) {
      res.status(403);
      throw new Error("You are not a member of this room");
    }

    const messages = await Message.find({ room: room._id })
      .populate("sender", "name email")
      .sort({ createdAt: 1 });

    res.json(messages);
  } catch (error) {
    next(error);
  }
};

// GET /api/messages/unread/count  -> har room ke unread messages (aggregation)
const getUnreadCounts = async (req, res, next) => {
  try {
    const rooms = await Room.find({ members: req.user._id }).select("_id");
    const roomIds = rooms.map((r) => r._id);

    const counts = await Message.aggregate([
      {
        $match: {
          room: { $in: roomIds },
          sender: { $ne: req.user._id },
          readBy: { $ne: req.user._id },
        },
      },
      { $group: { _id: "$room", unread: { $sum: 1 } } },
    ]);

    res.json(counts);
  } catch (error) {
    next(error);
  }
};

// PUT /api/messages/:roomId/read  -> room ki saari messages read mark karo
const markAsRead = async (req, res, next) => {
  try {
    await Message.updateMany(
      { room: req.params.roomId, readBy: { $ne: req.user._id } },
      { $push: { readBy: req.user._id } }
    );

    res.json({ message: "Marked as read" });
  } catch (error) {
    next(error);
  }
};

module.exports = { getMessages, getUnreadCounts, markAsRead };