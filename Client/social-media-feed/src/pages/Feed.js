import React, { useState, useEffect, useCallback } from "react";
import {
  Box,
  Card,
  CardContent,
  CardActions,
  Typography,
  Avatar,
  IconButton,
  TextField,
  Button,
  Menu,
  MenuItem,
  CircularProgress,
  Grid,
  Divider,
  Chip,
} from "@mui/material";
import {
  Favorite,
  FavoriteBorder,
  Comment,
  Share,
  MoreVert,
  Image as ImageIcon,
  VideoLibrary,
  Send,
  Sort,
} from "@mui/icons-material";
import { useDropzone } from "react-dropzone";
import InfiniteScroll from "react-infinite-scroll-component";
import moment from "moment";
import { useAuth } from "../context/AuthContext";
import { useSocket } from "../context/SocketContext";
import { postsAPI } from "../services/api";
import toast from "react-hot-toast";

const Feed = () => {
  const [posts, setPosts] = useState([]);
  const [newPost, setNewPost] = useState("");
  const [sortBy, setSortBy] = useState("recent");
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(1);
  const [media, setMedia] = useState([]);
  const [anchorEl, setAnchorEl] = useState(null);
  const [commentingPost, setCommentingPost] = useState(null);
  const [commentText, setCommentText] = useState("");

  const { user } = useAuth();
  const { likePost, addComment } = useSocket();

  const onDrop = useCallback((acceptedFiles) => {
    setMedia((prev) => [...prev, ...acceptedFiles]);
  }, []);

  const { getRootProps, getInputProps } = useDropzone({
    onDrop,
    accept: {
      "image/*": [],
      "video/*": [],
    },
    multiple: true,
  });

  const fetchPosts = async (reset = false) => {
    try {
      setLoading(true);
      const currentPage = reset ? 1 : page;
      const response = await postsAPI.getFeed({
        page: currentPage,
        limit: 10,
        sort: sortBy,
      });

      if (reset) {
        setPosts(response.data.posts);
      } else {
        setPosts((prev) => [...prev, ...response.data.posts]);
      }

      setHasMore(currentPage < response.data.totalPages);
      if (!reset) {
        setPage(currentPage + 1);
      }
    } catch (error) {
      toast.error("Failed to load posts");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts(true);
  }, [sortBy]);

  const handleSortClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleSortClose = (sort) => {
    if (sort) {
      setSortBy(sort);
      setPage(1);
    }
    setAnchorEl(null);
  };

  const handleCreatePost = async () => {
    if (!newPost.trim() && media.length === 0) return;

    const formData = new FormData();
    formData.append("content", newPost);
    media.forEach((file, index) => {
      formData.append("media", file);
    });

    try {
      const response = await postsAPI.createPost(formData);
      setPosts((prev) => [response.data.post, ...prev]);
      setNewPost("");
      setMedia([]);
      toast.success("Post created successfully");
    } catch (error) {
      toast.error("Failed to create post");
    }
  };

  const handleLike = async (postId) => {
    try {
      const response = await postsAPI.likePost(postId);
      likePost(postId, user._id);

      setPosts((prev) =>
        prev.map((post) => {
          if (post._id === postId) {
            return {
              ...post,
              likes: response.data.liked
                ? [...post.likes, { _id: user._id, username: user.username }]
                : post.likes.filter((like) => like._id !== user._id),
              likesCount: response.data.likes,
            };
          }
          return post;
        })
      );
    } catch (error) {
      toast.error("Failed to like post");
    }
  };

  const handleAddComment = async (postId) => {
    if (!commentText.trim()) return;

    try {
      const response = await postsAPI.addComment(postId, commentText);
      addComment(postId, response.data.comment);

      setPosts((prev) =>
        prev.map((post) => {
          if (post._id === postId) {
            return {
              ...post,
              comments: [...post.comments, response.data.comment],
            };
          }
          return post;
        })
      );

      setCommentText("");
      setCommentingPost(null);
    } catch (error) {
      toast.error("Failed to add comment");
    }
  };

  const removeMedia = (index) => {
    setMedia((prev) => prev.filter((_, i) => i !== index));
  };

  const isLiked = (post) => {
    return post.likes.some((like) => like._id === user?._id);
  };

  return (
    <Box>
      {/* Create Post Card */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Box display="flex" alignItems="flex-start" mb={2}>
            <Avatar src={user?.profilePicture} sx={{ mr: 2 }}>
              {user?.username?.charAt(0)}
            </Avatar>
            <TextField
              fullWidth
              multiline
              rows={3}
              placeholder="What's on your mind?"
              value={newPost}
              onChange={(e) => setNewPost(e.target.value)}
              variant="outlined"
            />
          </Box>

          {media.length > 0 && (
            <Box mb={2}>
              <Grid container spacing={1}>
                {media.map((file, index) => (
                  <Grid item key={index}>
                    <Box position="relative">
                      {file.type.startsWith("image") ? (
                        <img
                          src={URL.createObjectURL(file)}
                          alt={`Preview ${index}`}
                          style={{
                            width: 100,
                            height: 100,
                            objectFit: "cover",
                            borderRadius: 4,
                          }}
                        />
                      ) : (
                        <video
                          src={URL.createObjectURL(file)}
                          style={{
                            width: 100,
                            height: 100,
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
                  </Grid>
                ))}
              </Grid>
            </Box>
          )}

          <Box
            display="flex"
            justifyContent="space-between"
            alignItems="center"
          >
            <Box>
              <Button
                {...getRootProps()}
                startIcon={<ImageIcon />}
                variant="outlined"
                size="small"
                sx={{ mr: 1 }}
              >
                <input {...getInputProps()} />
                Photo
              </Button>
              <Button
                {...getRootProps()}
                startIcon={<VideoLibrary />}
                variant="outlined"
                size="small"
              >
                <input {...getInputProps()} />
                Video
              </Button>
            </Box>
            <Button
              variant="contained"
              onClick={handleCreatePost}
              disabled={(!newPost.trim() && media.length === 0) || loading}
            >
              {loading ? "Posting..." : "Post"}
            </Button>
          </Box>
        </CardContent>
      </Card>

      {/* Sort Options */}
      <Box display="flex" justifyContent="flex-end" mb={2}>
        <Button
          startIcon={<Sort />}
          onClick={handleSortClick}
          variant="outlined"
        >
          Sort: {sortBy === "recent" ? "Most Recent" : "Most Popular"}
        </Button>
        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={() => handleSortClose(null)}
        >
          <MenuItem onClick={() => handleSortClose("recent")}>
            Most Recent
          </MenuItem>
          <MenuItem onClick={() => handleSortClose("popular")}>
            Most Popular
          </MenuItem>
        </Menu>
      </Box>

      {/* Posts */}
      <InfiniteScroll
        dataLength={posts.length}
        next={fetchPosts}
        hasMore={hasMore}
        loader={
          <Box display="flex" justifyContent="center" p={3}>
            <CircularProgress />
          </Box>
        }
        endMessage={
          <Typography textAlign="center" color="textSecondary" p={3}>
            No more posts to load
          </Typography>
        }
      >
        {posts.map((post) => (
          <Card key={post._id} sx={{ mb: 3 }}>
            <CardContent>
              {/* Post Header */}
              <Box display="flex" alignItems="center" mb={2}>
                <Avatar src={post.user?.profilePicture} sx={{ mr: 2 }}>
                  {post.user?.username?.charAt(0)}
                </Avatar>
                <Box flex={1}>
                  <Typography variant="subtitle1" fontWeight="bold">
                    {post.user?.username}
                  </Typography>
                  <Typography variant="caption" color="textSecondary">
                    {moment(post.createdAt).fromNow()}
                    {post.isEdited && " · Edited"}
                  </Typography>
                </Box>
                <IconButton size="small">
                  <MoreVert />
                </IconButton>
              </Box>

              {/* Post Content */}
              <Typography paragraph>{post.content}</Typography>

              {/* Media */}
              {post.media && post.media.length > 0 && (
                <Box mb={2}>
                  {post.media[0].mediaType === "image" ? (
                    <img
                      src={post.media[0].url}
                      alt="Post media"
                      style={{
                        width: "100%",
                        maxHeight: 400,
                        objectFit: "contain",
                        borderRadius: 8,
                      }}
                    />
                  ) : (
                    <video
                      src={post.media[0].url}
                      controls
                      style={{
                        width: "100%",
                        maxHeight: 400,
                        borderRadius: 8,
                      }}
                    />
                  )}
                </Box>
              )}

              {/* Tags */}
              {post.tags && post.tags.length > 0 && (
                <Box mb={2}>
                  {post.tags.map((tag, index) => (
                    <Chip
                      key={index}
                      label={`#${tag}`}
                      size="small"
                      sx={{ mr: 0.5, mb: 0.5 }}
                    />
                  ))}
                </Box>
              )}

              {/* Stats */}
              <Box display="flex" justifyContent="space-between" mb={1}>
                <Typography variant="caption" color="textSecondary">
                  {post.likes?.length || 0} likes
                </Typography>
                <Typography variant="caption" color="textSecondary">
                  {post.comments?.length || 0} comments
                </Typography>
              </Box>
            </CardContent>

            <Divider />

            {/* Actions */}
            <CardActions>
              <Button
                fullWidth
                startIcon={
                  isLiked(post) ? (
                    <Favorite color="error" />
                  ) : (
                    <FavoriteBorder />
                  )
                }
                onClick={() => handleLike(post._id)}
                sx={{
                  color: isLiked(post) ? "error.main" : "inherit",
                }}
              >
                Like
              </Button>
              <Button
                fullWidth
                startIcon={<Comment />}
                onClick={() =>
                  setCommentingPost(
                    commentingPost === post._id ? null : post._id
                  )
                }
              >
                Comment
              </Button>
              <Button fullWidth startIcon={<Share />}>
                Share
              </Button>
            </CardActions>

            {/* Comments Section */}
            {post.comments && post.comments.length > 0 && (
              <Box sx={{ px: 2, pb: 1 }}>
                {post.comments.slice(0, 3).map((comment) => (
                  <Box key={comment._id} display="flex" mb={1}>
                    <Avatar
                      src={comment.user?.profilePicture}
                      sx={{ width: 24, height: 24, mr: 1 }}
                    />
                    <Box flex={1} bgcolor="action.hover" borderRadius={2} p={1}>
                      <Typography variant="subtitle2">
                        {comment.user?.username}
                      </Typography>
                      <Typography variant="body2">{comment.content}</Typography>
                    </Box>
                  </Box>
                ))}
                {post.comments.length > 3 && (
                  <Typography variant="caption" color="textSecondary">
                    View all {post.comments.length} comments
                  </Typography>
                )}
              </Box>
            )}

            {/* Add Comment */}
            {commentingPost === post._id && (
              <Box display="flex" p={2} borderTop={1} borderColor="divider">
                <Avatar
                  src={user?.profilePicture}
                  sx={{ width: 32, height: 32, mr: 1 }}
                />
                <TextField
                  fullWidth
                  size="small"
                  placeholder="Write a comment..."
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleAddComment(post._id);
                    }
                  }}
                />
                <IconButton
                  color="primary"
                  onClick={() => handleAddComment(post._id)}
                  disabled={!commentText.trim()}
                >
                  <Send />
                </IconButton>
              </Box>
            )}
          </Card>
        ))}
      </InfiniteScroll>
    </Box>
  );
};

export default Feed;
