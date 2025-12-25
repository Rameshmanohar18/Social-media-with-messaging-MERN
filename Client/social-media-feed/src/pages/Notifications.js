import React, { useState, useEffect } from "react";
import {
  Box,
  Container,
  Card,
  CardContent,
  Typography,
  Avatar,
  Button,
  Tabs,
  Tab,
  IconButton,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  ListItemSecondaryAction,
  Divider,
  Badge,
} from "@mui/material";
import {
  Favorite as LikeIcon,
  Comment as CommentIcon,
  PersonAdd as FollowIcon,
  Chat as MessageIcon,
  Close as CloseIcon,
  Notifications as NotificationIcon,
} from "@mui/icons-material";
import moment from "moment";
import { useAuth } from "../context/AuthContext";
import { notificationsAPI } from "../services/api";
import toast from "react-hot-toast";

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [tab, setTab] = useState(0);
  const [loading, setLoading] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  const { user } = useAuth();

  useEffect(() => {
    fetchNotifications();
  }, [tab]);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const response = await notificationsAPI.getNotifications({
        page: 1,
        limit: 50,
        unreadOnly: tab === 1,
      });
      setNotifications(response.data.notifications);
      setUnreadCount(response.data.unreadCount);
    } catch (error) {
      toast.error("Failed to load notifications");
    } finally {
      setLoading(false);
    }
  };

  const getNotificationIcon = (type) => {
    switch (type) {
      case "like":
        return <LikeIcon color="error" />;
      case "comment":
        return <CommentIcon color="primary" />;
      case "follow":
        return <FollowIcon color="success" />;
      case "message":
        return <MessageIcon color="info" />;
      default:
        return <NotificationIcon />;
    }
  };

  const getNotificationText = (notification) => {
    const username = notification.sender?.username;
    switch (notification.type) {
      case "like":
        return `${username} liked your post`;
      case "comment":
        return `${username} commented on your post`;
      case "follow":
        return `${username} started following you`;
      case "message":
        return `${username} sent you a message`;
      default:
        return "New notification";
    }
  };

  const handleMarkAsRead = async (notificationId) => {
    try {
      await notificationsAPI.markAsRead(notificationId);
      setNotifications((prev) =>
        prev.map((n) => (n._id === notificationId ? { ...n, isRead: true } : n))
      );
      setUnreadCount((prev) => prev - 1);
    } catch (error) {
      toast.error("Failed to mark as read");
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await notificationsAPI.markAllAsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
      toast.success("All notifications marked as read");
    } catch (error) {
      toast.error("Failed to mark all as read");
    }
  };

  const handleDelete = async (notificationId) => {
    try {
      await notificationsAPI.deleteNotification(notificationId);
      setNotifications((prev) => prev.filter((n) => n._id !== notificationId));
      toast.success("Notification deleted");
    } catch (error) {
      toast.error("Failed to delete notification");
    }
  };

  return (
    <Container maxWidth="md">
      <Box mb={3}>
        <Typography variant="h4" gutterBottom>
          Notifications
        </Typography>
        {unreadCount > 0 && (
          <Button
            variant="outlined"
            size="small"
            onClick={handleMarkAllAsRead}
            sx={{ mr: 2 }}
          >
            Mark all as read
          </Button>
        )}
      </Box>

      <Card>
        <Tabs
          value={tab}
          onChange={(e, newValue) => setTab(newValue)}
          variant="fullWidth"
        >
          <Tab
            label={
              <Badge badgeContent={unreadCount} color="error">
                All
              </Badge>
            }
          />
          <Tab label="Unread" />
        </Tabs>

        <Divider />

        <List>
          {notifications.length === 0 ? (
            <Box textAlign="center" py={4}>
              <NotificationIcon
                sx={{ fontSize: 60, color: "text.secondary", mb: 2 }}
              />
              <Typography variant="h6" color="textSecondary">
                No notifications
              </Typography>
              <Typography variant="body2" color="textSecondary">
                You're all caught up!
              </Typography>
            </Box>
          ) : (
            notifications.map((notification) => (
              <React.Fragment key={notification._id}>
                <ListItem
                  sx={{
                    bgcolor: notification.isRead
                      ? "transparent"
                      : "action.hover",
                    "&:hover": { bgcolor: "action.hover" },
                  }}
                >
                  <ListItemAvatar>
                    <Avatar src={notification.sender?.profilePicture}>
                      {getNotificationIcon(notification.type)}
                    </Avatar>
                  </ListItemAvatar>
                  <ListItemText
                    primary={getNotificationText(notification)}
                    secondary={moment(notification.createdAt).fromNow()}
                    primaryTypographyProps={{
                      fontWeight: notification.isRead ? "normal" : "bold",
                    }}
                  />
                  <ListItemSecondaryAction>
                    {!notification.isRead && (
                      <Button
                        size="small"
                        onClick={() => handleMarkAsRead(notification._id)}
                        sx={{ mr: 1 }}
                      >
                        Mark as read
                      </Button>
                    )}
                    <IconButton
                      size="small"
                      onClick={() => handleDelete(notification._id)}
                    >
                      <CloseIcon />
                    </IconButton>
                  </ListItemSecondaryAction>
                </ListItem>
                <Divider />
              </React.Fragment>
            ))
          )}
        </List>
      </Card>
    </Container>
  );
};

export default Notifications;
