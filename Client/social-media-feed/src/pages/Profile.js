import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import {
  Box,
  Container,
  Card,
  CardContent,
  Avatar,
  Typography,
  Button,
  Grid,
  Tab,
  Tabs,
  IconButton,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Chip,
  CircularProgress,
} from "@mui/material";
import {
  Edit as EditIcon,
  PhotoCamera,
  LocationOn,
  Link as LinkIcon,
  CalendarToday,
  People,
} from "@mui/icons-material";
import { useDropzone } from "react-dropzone";
import moment from "moment";
import { useAuth } from "../context/AuthContext";
import { usersAPI, postsAPI } from "../services/api";
import toast from "react-hot-toast";
import Post from "../components/Post";

const Profile = () => {
  const { username } = useParams();
  const [user, setUser] = useState(null);
  const [posts, setPosts] = useState([]);
  const [tab, setTab] = useState(0);
  const [loading, setLoading] = useState(true);
  const [editOpen, setEditOpen] = useState(false);
  const [profileData, setProfileData] = useState({});
  const [isFollowing, setIsFollowing] = useState(false);
  const [followersCount, setFollowersCount] = useState(0);
  const [followingCount, setFollowingCount] = useState(0);

  const { user: currentUser } = useAuth();

  const isOwnProfile = currentUser?.username === username;

  useEffect(() => {
    fetchUserProfile();
    fetchUserPosts();
  }, [username]);

  const fetchUserProfile = async () => {
    try {
      setLoading(true);
      const response = await usersAPI.getUser(username);
      setUser(response.data.user);
      setProfileData({
        bio: response.data.user.bio || "",
        location: response.data.user.location || "",
        website: response.data.user.website || "",
      });
      setIsFollowing(
        response.data.user.followers?.some((f) => f._id === currentUser?._id) ||
          false
      );
      setFollowersCount(response.data.user.followers?.length || 0);
      setFollowingCount(response.data.user.following?.length || 0);
    } catch (error) {
      toast.error("Failed to load profile");
    } finally {
      setLoading(false);
    }
  };

  const fetchUserPosts = async () => {
    try {
      const response = await postsAPI.getUserPosts(user?._id, {
        page: 1,
        limit: 20,
      });
      setPosts(response.data.posts);
    } catch (error) {
      console.error("Failed to load posts:", error);
    }
  };

  const handleFollow = async () => {
    try {
      if (isFollowing) {
        await usersAPI.unfollow(user._id);
        setFollowersCount((prev) => prev - 1);
        toast.success("Unfollowed");
      } else {
        await usersAPI.follow(user._id);
        setFollowersCount((prev) => prev + 1);
        toast.success("Followed");
      }
      setIsFollowing(!isFollowing);
    } catch (error) {
      toast.error("Operation failed");
    }
  };

  const handleSaveProfile = async () => {
    try {
      const formData = new FormData();
      Object.keys(profileData).forEach((key) => {
        formData.append(key, profileData[key]);
      });

      if (profileData.profilePicture) {
        formData.append("profilePicture", profileData.profilePicture);
      }

      await usersAPI.updateProfile(formData);
      fetchUserProfile();
      setEditOpen(false);
      toast.success("Profile updated");
    } catch (error) {
      toast.error("Failed to update profile");
    }
  };

  const onDrop = (acceptedFiles) => {
    if (acceptedFiles.length > 0) {
      setProfileData((prev) => ({
        ...prev,
        profilePicture: acceptedFiles[0],
      }));
    }
  };

  const { getRootProps, getInputProps } = useDropzone({
    onDrop,
    accept: {
      "image/*": [],
    },
    multiple: false,
  });

  if (loading) {
    return (
      <Box
        display="flex"
        justifyContent="center"
        alignItems="center"
        minHeight="60vh"
      >
        <CircularProgress />
      </Box>
    );
  }

  if (!user) {
    return (
      <Container>
        <Typography variant="h6" align="center" mt={4}>
          User not found
        </Typography>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg">
      {/* Cover Photo */}
      <Card sx={{ mb: 3, position: "relative" }}>
        <Box
          sx={{
            height: 200,
            bgcolor: "primary.light",
            position: "relative",
          }}
        >
          {user.coverPicture && (
            <img
              src={user.coverPicture}
              alt="Cover"
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
              }}
            />
          )}
        </Box>

        {/* Profile Info */}
        <CardContent sx={{ position: "relative", mt: -8 }}>
          <Box display="flex" alignItems="flex-end" mb={3}>
            <Box
              sx={{
                position: "relative",
                mr: 3,
              }}
            >
              <Avatar
                src={user.profilePicture}
                sx={{
                  width: 150,
                  height: 150,
                  border: 4,
                  borderColor: "background.paper",
                }}
              >
                {user.username?.charAt(0)}
              </Avatar>
              {isOwnProfile && (
                <IconButton
                  {...getRootProps()}
                  sx={{
                    position: "absolute",
                    bottom: 0,
                    right: 0,
                    bgcolor: "background.paper",
                  }}
                >
                  <input {...getInputProps()} />
                  <PhotoCamera />
                </IconButton>
              )}
            </Box>

            <Box flex={1}>
              <Typography variant="h4">{user.username}</Typography>
              <Typography variant="subtitle1" color="textSecondary">
                {user.bio}
              </Typography>
            </Box>

            <Box>
              {isOwnProfile ? (
                <Button
                  startIcon={<EditIcon />}
                  variant="outlined"
                  onClick={() => setEditOpen(true)}
                >
                  Edit Profile
                </Button>
              ) : (
                <Button
                  variant={isFollowing ? "outlined" : "contained"}
                  onClick={handleFollow}
                >
                  {isFollowing ? "Following" : "Follow"}
                </Button>
              )}
            </Box>
          </Box>

          {/* Stats */}
          <Grid container spacing={3} mb={2}>
            <Grid item>
              <Typography variant="h6">{posts.length}</Typography>
              <Typography variant="caption" color="textSecondary">
                Posts
              </Typography>
            </Grid>
            <Grid item>
              <Typography variant="h6">{followersCount}</Typography>
              <Typography variant="caption" color="textSecondary">
                Followers
              </Typography>
            </Grid>
            <Grid item>
              <Typography variant="h6">{followingCount}</Typography>
              <Typography variant="caption" color="textSecondary">
                Following
              </Typography>
            </Grid>
          </Grid>

          {/* Details */}
          <Grid container spacing={2}>
            {user.location && (
              <Grid item xs={12} sm={6}>
                <Box display="flex" alignItems="center">
                  <LocationOn
                    fontSize="small"
                    sx={{ mr: 1, color: "text.secondary" }}
                  />
                  <Typography variant="body2">{user.location}</Typography>
                </Box>
              </Grid>
            )}
            {user.website && (
              <Grid item xs={12} sm={6}>
                <Box display="flex" alignItems="center">
                  <LinkIcon
                    fontSize="small"
                    sx={{ mr: 1, color: "text.secondary" }}
                  />
                  <Typography
                    variant="body2"
                    component="a"
                    href={user.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    sx={{ textDecoration: "none", color: "primary.main" }}
                  >
                    {user.website}
                  </Typography>
                </Box>
              </Grid>
            )}
            <Grid item xs={12} sm={6}>
              <Box display="flex" alignItems="center">
                <CalendarToday
                  fontSize="small"
                  sx={{ mr: 1, color: "text.secondary" }}
                />
                <Typography variant="body2">
                  Joined {moment(user.createdAt).format("MMMM YYYY")}
                </Typography>
              </Box>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Box display="flex" alignItems="center">
                <People
                  fontSize="small"
                  sx={{ mr: 1, color: "text.secondary" }}
                />
                <Typography variant="body2">
                  {user.isOnline
                    ? "Online now"
                    : `Last seen ${moment(user.lastSeen).fromNow()}`}
                </Typography>
              </Box>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Tabs */}
      <Card sx={{ mb: 3 }}>
        <Tabs
          value={tab}
          onChange={(e, newValue) => setTab(newValue)}
          variant="fullWidth"
        >
          <Tab label="Posts" />
          <Tab label="Followers" />
          <Tab label="Following" />
        </Tabs>
      </Card>

      {/* Content */}
      {tab === 0 && (
        <Grid container spacing={3}>
          {posts.map((post) => (
            <Grid item xs={12} key={post._id}>
              <Post post={post} />
            </Grid>
          ))}
          {posts.length === 0 && (
            <Grid item xs={12}>
              <Typography align="center" color="textSecondary">
                No posts yet
              </Typography>
            </Grid>
          )}
        </Grid>
      )}

      {tab === 1 && (
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Followers ({followersCount})
            </Typography>
            {/* Followers list would go here */}
          </CardContent>
        </Card>
      )}

      {tab === 2 && (
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Following ({followingCount})
            </Typography>
            {/* Following list would go here */}
          </CardContent>
        </Card>
      )}

      {/* Edit Profile Dialog */}
      <Dialog
        open={editOpen}
        onClose={() => setEditOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Edit Profile</DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2 }}>
            <Box textAlign="center" mb={3}>
              <Box
                {...getRootProps()}
                sx={{ cursor: "pointer", display: "inline-block" }}
              >
                <input {...getInputProps()} />
                <Avatar
                  src={
                    profileData.profilePicture instanceof File
                      ? URL.createObjectURL(profileData.profilePicture)
                      : user.profilePicture
                  }
                  sx={{ width: 100, height: 100, mb: 1 }}
                />
                <Typography variant="caption" color="primary">
                  Change photo
                </Typography>
              </Box>
            </Box>

            <TextField
              fullWidth
              label="Bio"
              multiline
              rows={3}
              value={profileData.bio || ""}
              onChange={(e) =>
                setProfileData({ ...profileData, bio: e.target.value })
              }
              margin="normal"
            />
            <TextField
              fullWidth
              label="Location"
              value={profileData.location || ""}
              onChange={(e) =>
                setProfileData({ ...profileData, location: e.target.value })
              }
              margin="normal"
            />
            <TextField
              fullWidth
              label="Website"
              value={profileData.website || ""}
              onChange={(e) =>
                setProfileData({ ...profileData, website: e.target.value })
              }
              margin="normal"
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditOpen(false)}>Cancel</Button>
          <Button onClick={handleSaveProfile} variant="contained">
            Save
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default Profile;
