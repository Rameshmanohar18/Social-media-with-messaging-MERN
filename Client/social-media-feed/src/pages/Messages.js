import React, { useState, useEffect, useRef } from "react";
import { useParams } from "react-router-dom";
import {
  Box,
  Container,
  Card,
  CardContent,
  Avatar,
  Typography,
  TextField,
  IconButton,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Badge,
  Divider,
  Button,
} from "@mui/material";
import {
  Send as SendIcon,
  AttachFile,
  Image as ImageIcon,
  VideoLibrary,
  Mood,
  Search,
} from "@mui/icons-material";
import { useDropzone } from "react-dropzone";
import moment from "moment";
import { useAuth } from "../context/AuthContext";
import { useSocket } from "../context/SocketContext";
import { messagesAPI, usersAPI } from "../services/api";
import toast from "react-hot-toast";

const Messages = () => {
  const { userId } = useParams();
  const [conversations, setConversations] = useState([]);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [selectedUser, setSelectedUser] = useState(null);
  const [media, setMedia] = useState([]);
  const [typing, setTyping] = useState(false);
  const [typingUser, setTypingUser] = useState(null);
  const messagesEndRef = useRef(null);

  const { user } = useAuth();
  const { socket, joinRoom, sendMessage, sendTyping } = useSocket();

  useEffect(() => {
    fetchConversations();
    if (userId) {
      fetchUser(userId);
    }
  }, [userId]);

  useEffect(() => {
    if (selectedUser && user) {
      const room = [user._id, selectedUser._id].sort().join("_");
      joinRoom(room);
      fetchMessages(selectedUser._id);
    }
  }, [selectedUser, user]);

  useEffect(() => {
    if (socket) {
      socket.on("message", (message) => {
        if (
          message.sender === selectedUser?._id ||
          message.receiver === selectedUser?._id
        ) {
          setMessages((prev) => [...prev, message]);
        }
      });

      socket.on("typing", ({ userId, isTyping }) => {
        if (userId === selectedUser?._id) {
          setTyping(isTyping);
          setTypingUser(userId);
          if (isTyping) {
            setTimeout(() => setTyping(false), 3000);
          }
        }
      });

      return () => {
        socket.off("message");
        socket.off("typing");
      };
    }
  }, [socket, selectedUser]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);  

  const fetchConversations = async () => {
    try {
      const response = await messagesAPI.getConversations();
      setConversations(response.data.conversations);
    } catch (error) {
      toast.error("Failed to load conversations");
    }
  };

  const fetchUser = async (userId) => {
    try {
      const response = await usersAPI.getUser(userId);
      setSelectedUser(response.data.user);
    } catch (error) {
      toast.error("Failed to load user");
    }
  };

  const fetchMessages = async (userId) => {
    try {
      const response = await messagesAPI.getConversation(userId);
      setMessages(response.data.messages);
    } catch (error) {
      toast.error("Failed to load messages");
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const onDrop = (acceptedFiles) => {
    setMedia((prev) => [...prev, ...acceptedFiles]);
  };

  const { getRootProps, getInputProps } = useDropzone({
    onDrop,
    accept: {
      "image/*": [],
      "video/*": [],
    },
    multiple: true,
  });

  const handleSendMessage = async () => {
    if (!newMessage.trim() && media.length === 0) return;

    const formData = new FormData();
    formData.append("receiver", selectedUser._id);
    formData.append("content", newMessage);
    formData.append("room", [user._id, selectedUser._id].sort().join("_"));
    media.forEach((file) => {
      formData.append("media", file);
    });

    try {
      const response = await messagesAPI.sendMessage(formData);
      sendMessage(
        [user._id, selectedUser._id].sort().join("_"),
        response.data.message
      );
      setMessages((prev) => [...prev, response.data.message]);
      setNewMessage("");
      setMedia([]);
    } catch (error) {
      toast.error("Failed to send message");
    }
  };

  const handleTyping = (isTyping) => {
    if (selectedUser && user) {
      sendTyping(
        [user._id, selectedUser._id].sort().join("_"),
        user._id,
        isTyping
      );
    }
  };

  const removeMedia = (index) => {
    setMedia((prev) => prev.filter((_, i) => i !== index));
  };

  return (
    <Container maxWidth="lg">
      <Card sx={{ height: "calc(100vh - 200px)" }}>
        <Box display="flex" height="100%">
          {/* Conversations List */}
          <Box
            width={300}
            borderRight={1}
            borderColor="divider"
            display="flex"
            flexDirection="column"
          >
            <Box p={2}>
              <TextField
                fullWidth
                placeholder="Search conversations..."
                size="small"
                InputProps={{
                  startAdornment: (
                    <Search
                      fontSize="small"
                      sx={{ mr: 1, color: "text.secondary" }}
                    />
                  ),
                }}
              />
            </Box>
            <Divider />
            <List sx={{ flex: 1, overflow: "auto" }}>
              {conversations.map((conv) => (
                <ListItem
                  key={conv._id}
                  button
                  selected={selectedUser?._id === conv.user._id}
                  onClick={() => setSelectedUser(conv.user)}
                >
                  <ListItemAvatar>
                    <Badge
                      badgeContent={conv.unreadCount}
                      color="error"
                      invisible={!conv.unreadCount}
                    >
                      <Avatar src={conv.user.profilePicture}>
                        {conv.user.username?.charAt(0)}
                      </Avatar>
                    </Badge>
                  </ListItemAvatar>
                  <ListItemText
                    primary={conv.user.username}
                    secondary={
                      <Typography noWrap variant="body2" color="textSecondary">
                        {conv.lastMessage.content}
                      </Typography>
                    }
                  />
                </ListItem>
              ))}
            </List>
          </Box>

          {/* Chat Area */}
          <Box flex={1} display="flex" flexDirection="column">
            {/* Chat Header */}
            {selectedUser && (
              <Box
                p={2}
                borderBottom={1}
                borderColor="divider"
                display="flex"
                alignItems="center"
              >
                <Avatar src={selectedUser.profilePicture} sx={{ mr: 2 }}>
                  {selectedUser.username?.charAt(0)}
                </Avatar>
                <Box flex={1}>
                  <Typography variant="subtitle1">
                    {selectedUser.username}
                  </Typography>
                  <Typography variant="caption" color="textSecondary">
                    {selectedUser.isOnline
                      ? "Online"
                      : `Last seen ${moment(selectedUser.lastSeen).fromNow()}`}
                  </Typography>
                </Box>
              </Box>
            )}

            {/* Messages */}
            <Box
              flex={1}
              p={2}
              overflow="auto"
              display="flex"
              flexDirection="column"
              gap={1}
            >
              {messages.map((message) => (
                <Box
                  key={message._id}
                  display="flex"
                  justifyContent={
                    message.sender._id === user._id ? "flex-end" : "flex-start"
                  }
                  mb={1}
                >
                  <Box
                    sx={{
                      maxWidth: "70%",
                      bgcolor:
                        message.sender._id === user._id
                          ? "primary.main"
                          : "action.hover",
                      color:
                        message.sender._id === user._id
                          ? "primary.contrastText"
                          : "text.primary",
                      borderRadius: 2,
                      p: 1.5,
                    }}
                  >
                    {message.media && message.media.length > 0 && (
                      <Box mb={1}>
                        {message.media[0].mediaType === "image" ? (
                          <img
                            src={message.media[0].url}
                            alt="Message attachment"
                            style={{
                              maxWidth: "100%",
                              maxHeight: 200,
                              borderRadius: 4,
                            }}
                          />
                        ) : (
                          <video
                            src={message.media[0].url}
                            controls
                            style={{
                              maxWidth: "100%",
                              maxHeight: 200,
                              borderRadius: 4,
                            }}
                          />
                        )}
                      </Box>
                    )}
                    <Typography variant="body2">{message.content}</Typography>
                    <Typography
                      variant="caption"
                      display="block"
                      textAlign="right"
                      sx={{
                        opacity: 0.7,
                        mt: 0.5,
                      }}
                    >
                      {moment(message.createdAt).format("HH:mm")}
                    </Typography>
                  </Box>
                </Box>
              ))}

              {typing && (
                <Box display="flex" justifyContent="flex-start">
                  <Box
                    sx={{
                      bgcolor: "action.hover",
                      borderRadius: 2,
                      p: 1.5,
                    }}
                  >
                    <Typography variant="caption" color="textSecondary">
                      {selectedUser?.username} is typing...
                    </Typography>
                  </Box>
                </Box>
              )}

              <div ref={messagesEndRef} />
            </Box>

            {/* Message Input */}
            {selectedUser && (
              <Box borderTop={1} borderColor="divider" p={2}>
                {media.length > 0 && (
                  <Box mb={1} display="flex" gap={1} flexWrap="wrap">
                    {media.map((file, index) => (
                      <Box key={index} position="relative">
                        {file.type.startsWith("image") ? (
                          <img
                            src={URL.createObjectURL(file)}
                            alt={`Preview ${index}`}
                            style={{
                              width: 60,
                              height: 60,
                              objectFit: "cover",
                              borderRadius: 4,
                            }}
                          />
                        ) : (
                          <video
                            src={URL.createObjectURL(file)}
                            style={{
                              width: 60,
                              height: 60,
                              objectFit: "cover",
                              borderRadius: 4,
                            }}
                          />
                        )}
                        <IconButton
                          size="small"
                          sx={{
                            position: "absolute",
                            top: -8,
                            right: -8,
                            bgcolor: "white",
                          }}
                          onClick={() => removeMedia(index)}
                        >
                          ×
                        </IconButton>
                      </Box>
                    ))}
                  </Box>
                )}

                <Box display="flex" alignItems="center" gap={1}>
                  <IconButton {...getRootProps()}>
                    <input {...getInputProps()} />
                    <AttachFile />
                  </IconButton>
                  <IconButton>
                    <Mood />
                  </IconButton>
                  <TextField
                    fullWidth
                    multiline
                    maxRows={4}
                    placeholder="Type a message..."
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    onKeyPress={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        handleSendMessage();
                      }
                    }}
                    onFocus={() => handleTyping(true)}
                    onBlur={() => handleTyping(false)}
                  />
                  <IconButton
                    color="primary"
                    onClick={handleSendMessage}
                    disabled={!newMessage.trim() && media.length === 0}
                  >
                    <SendIcon />
                  </IconButton>
                </Box>
              </Box>
            )}
          </Box>
        </Box>
      </Card>
    </Container>
  );
};

export default Messages;
