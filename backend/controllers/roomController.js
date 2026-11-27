const Room = require("../models/Room");
const Message = require("../models/Message");

// POST /api/rooms  -> naya room banao
const createRoom = async (req, res, next) => {
  try {
    const { name, isGroup, members } = req.body;

    let roomMembers = [req.user._id];
    if (members && members.length > 0) {
      roomMembers = [...roomMembers, ...members];
    }

    // One-to-one chat: pehle check karo room pehle se hai ya nahi
    if (!isGroup && members && members.length === 1) {
      const existing = await Room.findOne({
        isGroup: false,
        members: { $all: [req.user._id, members[0]], $size: 2 },
      });
      if (existing) return res.json(existing);
    }

    const room = await Room.create({
      name,
      isGroup: isGroup || false,
      members: roomMembers,
      createdBy: req.user._id,
    });

    res.status(201).json(room);
  } catch (error) {
    next(error);
  }
};

// GET /api/rooms  -> meri saari rooms
const getMyRooms = async (req, res, next) => {
  try {
    const rooms = await Room.find({ members: req.user._id })
      .populate("members", "name email isOnline")
      .sort({ updatedAt: -1 });

    res.json(rooms);
  } catch (error) {
    next(error);
  }
};

// PUT /api/rooms/:id/join  -> group room join karo
const joinRoom = async (req, res, next) => {
  try {
    const room = await Room.findById(req.params.id);
    if (!room) {
      res.status(404);
      throw new Error("Room not found");
    }
    if (!room.isGroup) {
      res.status(400);
      throw new Error("Cannot join a private chat");
    }

    if (!room.members.includes(req.user._id)) {
      room.members.push(req.user._id);
      await room.save();
    }

    res.json(room);
  } catch (error) {
    next(error);
  }
};

// PUT /api/rooms/:id/leave  -> room chhodo
const leaveRoom = async (req, res, next) => {
  try {
    const room = await Room.findById(req.params.id);
    if (!room) {
      res.status(404);
      throw new Error("Room not found");
    }

    room.members = room.members.filter(
      (m) => m.toString() !== req.user._id.toString()
    );
    await room.save();

    res.json({ message: "Left the room" });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/rooms/:id  -> admin: room delete
const deleteRoom = async (req, res, next) => {
  try {
    const room = await Room.findById(req.params.id);
    if (!room) {
      res.status(404);
      throw new Error("Room not found");
    }

    await Message.deleteMany({ room: room._id });
    await room.deleteOne();

    res.json({ message: "Room deleted" });
  } catch (error) {
    next(error);
  }
};

module.exports = { createRoom, getMyRooms, joinRoom, leaveRoom, deleteRoom };