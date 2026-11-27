const EventEmitter = require("events");

const appEvents = new EventEmitter();

// Event 1: user connect hua
appEvents.on("userConnected", (user) => {
  console.log(`[EVENT] User connected: ${user.name}`);
});

// Event 2: user disconnect hua
appEvents.on("userDisconnected", (user) => {
  console.log(`[EVENT] User disconnected: ${user.name}`);
});

// Event 3: message save hua
appEvents.on("messageSaved", (message) => {
  console.log(`[EVENT] Message saved in room: ${message.room}`);
});

module.exports = appEvents;