import React, { createContext, useContext, useEffect, useState } from "react";
import io from "socket.io-client";
import { useAuth } from "./AuthContext";

const SocketContext = createContext();

export const useSocket = () => useContext(SocketContext);

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const { user, token } = useAuth();

  useEffect(() => {
    if (token && user) {
      const newSocket = io(
        process.env.REACT_APP_API_URL || "http://localhost:5000",
        {
          auth: { token },
          transports: ["websocket", "polling"],
        }
      );

      setSocket(newSocket);

      // Listen for online users
      newSocket.on("onlineUsers", (users) => {
        setOnlineUsers(users);
      });

      // Listen for notifications
      newSocket.on("notification", (notification) => {
        setNotifications((prev) => [notification, ...prev]);
      });

      // Listen for new messages
      newSocket.on("message", (message) => {
        // Handle new message
        console.log("New message:", message);
      });

      // Cleanup on unmount
      return () => {
        newSocket.disconnect();
      };
    }
  }, [token, user]);

  const joinRoom = (room) => {
    if (socket && user) {
      socket.emit("join", { userId: user._id, room });
    }
  };

  const sendMessage = (room, message) => {
    if (socket) {
      socket.emit("sendMessage", { room, message });
    }
  };

  const sendTyping = (room, userId, isTyping) => {
    if (socket) {
      socket.emit("typing", { room, userId, isTyping });
    }
  };

  const likePost = (postId, userId) => {
    if (socket) {
      socket.emit("likePost", { postId, userId });
    }
  };

  const addComment = (postId, comment) => {
    if (socket) {
      socket.emit("newComment", { postId, comment });
    }
  };

  const value = {
    socket,
    onlineUsers,
    notifications,
    joinRoom,
    sendMessage,
    sendTyping,
    likePost,
    addComment,
  };

  return (
    <SocketContext.Provider value={value}>{children}</SocketContext.Provider>
  );
};
