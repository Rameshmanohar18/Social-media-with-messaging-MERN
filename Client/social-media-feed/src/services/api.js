import axios from "axios";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000/api";

// Auth API
export const authAPI = {
  login: (email, password) =>
    axios.post(`${API_URL}/auth/login`, { email, password }),

  register: (username, email, password) =>
    axios.post(`${API_URL}/auth/register`, { username, email, password }),

  getCurrentUser: () => axios.get(`${API_URL}/auth/me`),

  logout: () => axios.post(`${API_URL}/auth/logout`),
};

// Users API
export const usersAPI = {
  getUser: (username) => axios.get(`${API_URL}/users/${username}`),

  updateProfile: (data) =>
    axios.put(`${API_URL}/users/profile`, data, {
      headers: { "Content-Type": "multipart/form-data" },
    }),

  follow: (userId) => axios.post(`${API_URL}/users/follow/${userId}`),

  unfollow: (userId) => axios.post(`${API_URL}/users/unfollow/${userId}`),

  getFollowers: (userId) => axios.get(`${API_URL}/users/followers/${userId}`),

  getFollowing: (userId) => axios.get(`${API_URL}/users/following/${userId}`),

  searchUsers: (query) => axios.get(`${API_URL}/users/search/${query}`),
};

// Posts API
export const postsAPI = {
  createPost: (data) =>
    axios.post(`${API_URL}/posts`, data, {
      headers: { "Content-Type": "multipart/form-data" },
    }),

  getFeed: (params) => axios.get(`${API_URL}/posts/feed`, { params }),

  getUserPosts: (userId, params) =>
    axios.get(`${API_URL}/posts/user/${userId}`, { params }),

  likePost: (postId) => axios.post(`${API_URL}/posts/${postId}/like`),

  addComment: (postId, content) =>
    axios.post(`${API_URL}/posts/${postId}/comments`, { content }),

  addReply: (postId, commentId, content) =>
    axios.post(`${API_URL}/posts/${postId}/comments/${commentId}/replies`, {
      content,
    }),

  updatePost: (postId, data) => axios.put(`${API_URL}/posts/${postId}`, data),

  deletePost: (postId) => axios.delete(`${API_URL}/posts/${postId}`),

  getPost: (postId) => axios.get(`${API_URL}/posts/${postId}`),
};

// Messages API
export const messagesAPI = {
  sendMessage: (data) =>
    axios.post(`${API_URL}/messages`, data, {
      headers: { "Content-Type": "multipart/form-data" },
    }),

  getConversation: (userId, params) =>
    axios.get(`${API_URL}/messages/conversation/${userId}`, { params }),

  getConversations: () => axios.get(`${API_URL}/messages/conversations`),

  markAsRead: (messageId) => axios.put(`${API_URL}/messages/${messageId}/read`),

  deleteMessage: (messageId) =>
    axios.delete(`${API_URL}/messages/${messageId}`),
};

// Notifications API
export const notificationsAPI = {
  getNotifications: (params) =>
    axios.get(`${API_URL}/notifications`, { params }),

  markAsRead: (notificationId) =>
    axios.put(`${API_URL}/notifications/${notificationId}/read`),

  markAllAsRead: () => axios.put(`${API_URL}/notifications/read-all`),

  deleteNotification: (notificationId) =>
    axios.delete(`${API_URL}/notifications/${notificationId}`),
};
