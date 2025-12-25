import React, { useState, useEffect, useCallback } from "react";
import {
  Container,
  Box,
  TextField,
  Card,
  CardContent,
  Avatar,
  Typography,
  Button,
  Grid,
  Tab,
  Tabs,
  Chip,
  CircularProgress,
} from "@mui/material";
import { Search as SearchIcon, Person } from "@mui/icons-material";
import { debounce } from "lodash";
import { useAuth } from "../context/AuthContext";
import { usersAPI, postsAPI } from "../services/api";

const Search = () => {
  const [query, setQuery] = useState("");
  const [searchResults, setSearchResults] = useState({ users: [], posts: [] });
  const [tab, setTab] = useState(0);
  const [loading, setLoading] = useState(false);

  const { user } = useAuth();

  const debouncedSearch = useCallback(
    debounce(async (searchQuery) => {
      if (!searchQuery.trim()) {
        setSearchResults({ users: [], posts: [] });
        return;
      }

      try {
        setLoading(true);

        if (tab === 0) {
          const response = await usersAPI.searchUsers(searchQuery);
          setSearchResults({ users: response.data.users, posts: [] });
        } else {
          // Search posts would be implemented here
          setSearchResults({ users: [], posts: [] });
        }
      } catch (error) {
        console.error("Search failed:", error);
      } finally {
        setLoading(false);
      }
    }, 500),
    [tab]
  );

  useEffect(() => {
    debouncedSearch(query);
  }, [query, tab, debouncedSearch]);

  const handleFollow = async (userId) => {
    // Follow logic would be implemented here
  };

  return (
    <Container maxWidth="lg">
      <Box mb={4}>
        <Typography variant="h4" gutterBottom>
          Search
        </Typography>
        <TextField
          fullWidth
          placeholder="Search for people or posts..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          InputProps={{
            startAdornment: (
              <SearchIcon sx={{ mr: 1, color: "text.secondary" }} />
            ),
          }}
          sx={{ mb: 3 }}
        />

        <Tabs
          value={tab}
          onChange={(e, newValue) => setTab(newValue)}
          sx={{ mb: 3 }}
        >
          <Tab label="People" />
          <Tab label="Posts" />
          <Tab label="Tags" />
        </Tabs>

        {loading ? (
          <Box display="flex" justifyContent="center" py={4}>
            <CircularProgress />
          </Box>
        ) : tab === 0 ? (
          <Grid container spacing={3}>
            {searchResults.users.map((userResult) => (
              <Grid item xs={12} sm={6} md={4} key={userResult._id}>
                <Card>
                  <CardContent>
                    <Box display="flex" alignItems="center" mb={2}>
                      <Avatar
                        src={userResult.profilePicture}
                        sx={{ width: 60, height: 60, mr: 2 }}
                      >
                        {userResult.username?.charAt(0)}
                      </Avatar>
                      <Box>
                        <Typography variant="h6">
                          {userResult.username}
                        </Typography>
                        <Typography variant="body2" color="textSecondary">
                          {userResult.followers?.length || 0} followers
                        </Typography>
                      </Box>
                    </Box>
                    {userResult.bio && (
                      <Typography
                        variant="body2"
                        color="textSecondary"
                        paragraph
                      >
                        {userResult.bio}
                      </Typography>
                    )}
                    <Button
                      fullWidth
                      variant="outlined"
                      size="small"
                      onClick={() => handleFollow(userResult._id)}
                    >
                      Follow
                    </Button>
                  </CardContent>
                </Card>
              </Grid>
            ))}
            {searchResults.users.length === 0 && query && (
              <Grid item xs={12}>
                <Typography align="center" color="textSecondary">
                  No users found
                </Typography>
              </Grid>
            )}
          </Grid>
        ) : tab === 1 ? (
          <Box>
            <Typography color="textSecondary" align="center" py={4}>
              Post search would be implemented here
            </Typography>
          </Box>
        ) : (
          <Box>
            <Typography color="textSecondary" align="center" py={4}>
              Tag search would be implemented here
            </Typography>
          </Box>
        )}
      </Box>
    </Container>
  );
};

export default Search;
