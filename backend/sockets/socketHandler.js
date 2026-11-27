const jwt = require("jsonwebtoken");
const User = require("../models/User");
const Room = require("../models/Room");
const Message = require("../models/Message");
const appEvents = require("../utils/eventEmitter");

const socketHandler = (io) => {
  // 1. Handshake par JWT check (galat token = connection reject)
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;
      if (!token) return next(new Error("No token"));

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id).select("-password -refreshToken");
      if (!user) return next(new Error("User not found"));

      socket.user = user;
      next();
    } catch (error) {
      next(new Error("Invalid token"));
    }
  });

  io.on("connection", async (socket) => {
    const user = socket.user;

    // 2. Online status
    await User.findByIdAndUpdate(user._id, { isOnline: true });
    io.emit("userOnline", user._id);
    appEvents.emit("userConnected", user);

    // 3. Room join (socket room)
    socket.on("joinRoom", async (roomId) => {
      const room = await Room.findById(roomId);
      if (!room) return;

      const isMember = room.members.some(
        (m) => m.toString() === user._id.toString()
      );
      if (!isMember) return;

      socket.join(roomId);
    });

    // 4. Message bhejna: pehle DB mein save, phir emit
    socket.on("sendMessage", async ({ roomId, text }) => {
      try {
        if (!text || !text.trim()) return;

        const room = await Room.findById(roomId);
        if (!room) return;

        const isMember = room.members.some(
          (m) => m.toString() === user._id.toString()
        );
        if (!isMember) return;

        const message = await Message.create({
          room: roomId,
          sender: user._id,
          text,
          readBy: [user._id],
        });

        const populated = await message.populate("sender", "name email");

        appEvents.emit("messageSaved", message);
        io.to(roomId).emit("newMessage", populated);
      } catch (error) {
        socket.emit("errorMessage", error.message);
      }
    });

    // 5. Typing indicator
    socket.on("typing", (roomId) => {
      socket.to(roomId).emit("userTyping", { roomId, name: user.name });
    });

    socket.on("stopTyping", (roomId) => {
      socket.to(roomId).emit("userStopTyping", { roomId });
    });

    // 6. Disconnect: offline status
    socket.on("disconnect", async () => {
      await User.findByIdAndUpdate(user._id, { isOnline: false });
      io.emit("userOffline", user._id);
      appEvents.emit("userDisconnected", user);
    });
  });
};

module.exports = socketHandler;