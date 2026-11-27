const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    const uri = process.env.MONGO_URI || (() => {
      const username = encodeURIComponent(process.env.MONGO_USERNAME);
      const password = encodeURIComponent(process.env.MONGO_PASSWORD);
      return `mongodb://${username}:${password}@${process.env.MONGO_HOST}:27017/chatsphere?authSource=admin`;
    })();
    await mongoose.connect(uri);
    console.log("MongoDB connected");
  } catch (error) {
    console.log("DB error:", error.message);
    process.exit(1);
  }
};

module.exports = connectDB;
