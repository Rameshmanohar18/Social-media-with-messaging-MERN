const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const http = require("http");
const socketio = require("socket.io");
require("dotenv").config();

const authRoutes = require("./Routes/userRoutes");
const userRoutes = require("./Routes/userRoutes");
const postRoutes = require("./Routes/postRoute");
const messageRoutes = require("./Routes/messageRoutes");
const notificationRoutes = require("./Routes/notification");

const app = express();
const server = http.createServer(app);
const io = socketio(server, {
  cors: {
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
    credentials: true,
  },
});

// Middleware
app.use(helmet());
app.use(
  cors({      
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
    credentials: true,
  })
);
app.use(morgan("dev"));
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true, limit: "50mb" }));

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/posts", postRoutes);
app.use("/api/messages", messageRoutes);
app.use("/api/notifications", notificationRoutes);

// Socket.io
const {
  addUser,
  removeUser,
  getUser,
  getUsersInRoom,
} = require("./utils/socketUsers");

io.on("connection", (socket) => {
  console.log("New WebSocket connection");

  socket.on("join", ({ userId, room }) => {
    const user = addUser(socket.id, userId, room);
    socket.join(room);

    // Notify others in the room
    socket.to(room).emit("userJoined", { userId });
  });

  socket.on("sendMessage", ({ room, message }) => {
    io.to(room).emit("message", message);
  });

  socket.on("typing", ({ room, userId, isTyping }) => {
    socket.to(room).emit("typing", { userId, isTyping });
  });

  socket.on("likePost", ({ postId, userId }) => {
    socket.emit("postLiked", { postId, userId });
  });

  socket.on("newComment", ({ postId, comment }) => {
    socket.broadcast.emit("commentAdded", { postId, comment });
  });

  socket.on("disconnect", () => {
    const user = removeUser(socket.id);
    if (user) {
      io.to(user.room).emit("userLeft", { userId: user.userId });
    }
  });
});

// Database connection
mongoose
  .connect(process.env.MONGODB_URI || "mongodb://localhost:27017/socialmedia", {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.log("MongoDB connection error:", err));

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
