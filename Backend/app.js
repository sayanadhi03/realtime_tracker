const express = require("express");
const app = express();
const http = require("http");
const { Server } = require("socket.io");

const server = http.createServer(app);

app.use(express.static("public"));

// Configure Socket.IO with CORS for React frontend
const io = new Server(server, {
  cors: {
    origin: ["http://localhost:5173", "http://localhost:5174"], // Vite dev server ports
    methods: ["GET", "POST"],
  },
});

// Store connected users and their locations
const connectedUsers = new Map();

app.get("/", function (req, res) {
  res.send("Realtime Tracker Backend Running - Use React Frontend");
});

// Socket.IO connection handling
io.on("connection", (socket) => {
  console.log(`User connected: ${socket.id}`);

  // Add user to connected users
  connectedUsers.set(socket.id, {
    id: socket.id,
    latitude: null,
    longitude: null,
    lastSeen: new Date(),
  });

  // Broadcast updated user count
  io.emit("users-count", connectedUsers.size);

  // Handle location updates from React frontend
  socket.on("send-location", (data) => {
    const { latitude, longitude } = data;

    // Update user's location
    const user = connectedUsers.get(socket.id);
    if (user) {
      user.latitude = latitude;
      user.longitude = longitude;
      user.lastSeen = new Date();

      // Broadcast to all users (including sender for React frontend)
      io.emit("receive-location", {
        id: socket.id,
        latitude,
        longitude,
      });

      console.log(
        `Location update from ${socket.id}: ${latitude}, ${longitude}`
      );
    }
  });

  // Handle disconnect
  socket.on("disconnect", () => {
    console.log(`User disconnected: ${socket.id}`);

    // Remove user from connected users
    connectedUsers.delete(socket.id);

    // Broadcast user disconnection and updated count
    socket.broadcast.emit("user-disconnected", socket.id);
    io.emit("users-count", connectedUsers.size);
  });
});

server.listen(3000, () => {
  console.log("Server running on port 3000");
  console.log("Socket.IO server ready for React frontend connections");
});
