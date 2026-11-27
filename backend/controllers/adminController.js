const User = require("../models/User");
const Room = require("../models/Room");

// GET /api/admin/users  -> saare users dekho
const getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find().select("-password -refreshToken");
    res.json(users);
  } catch (error) {
    next(error);
  }
};

// DELETE /api/admin/users/:id  -> user remove karo
const removeUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      res.status(404);
      throw new Error("User not found");
    }

    if (user._id.toString() === req.user._id.toString()) {
      res.status(400);
      throw new Error("Admin cannot remove himself");
    }

    // User ko saari rooms se hata do
    await Room.updateMany(
      { members: user._id },
      { $pull: { members: user._id } }
    );

    await user.deleteOne();

    res.json({ message: "User removed" });
  } catch (error) {
    next(error);
  }
};

module.exports = { getAllUsers, removeUser };