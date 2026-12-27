import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import Container from "@mui/material/Container";
import Snackbar from "@mui/material/Snackbar";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getPosts } from "../api";
import CreatePost from "../components/CreatePost";
import FeedFilters from "../components/FeedFilters";
import PostCard from "../components/PostCard";
import PostSkeleton from "../components/PostSkeleton";
import TopBar from "../components/TopBar";
import { useAuth } from "../context/AuthContext";

export default function SocialPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [posts, setPosts] = useState([]);
  const [sort, setSort] = useState("latest");
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSlow, setIsSlow] = useState(false);
  const [hasLoadError, setHasLoadError] = useState(false);
  const [message, setMessage] = useState("");
  const latestRequest = useRef(0);

  const loadPosts = useCallback(async (pageToLoad, sortBy) => {
    const requestNumber = ++latestRequest.current;
    setIsLoading(true);
    setHasLoadError(false);

    try {
      const data = await getPosts(pageToLoad, sortBy);
      // If the user already changed the filter, ignore this old reply.
      if (requestNumber !== latestRequest.current) return;

      setPosts((current) => {
        if (pageToLoad === 1) return data.posts;
        const shown = new Set(current.map((post) => post._id));
        return [...current, ...data.posts.filter((post) => !shown.has(post._id))];
      });
      setPage(pageToLoad);
      setHasMore(data.hasMore);
    } catch {
      if (requestNumber === latestRequest.current) setHasLoadError(true);
    } finally {
      if (requestNumber === latestRequest.current) setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPosts(1, sort);
  }, [loadPosts, sort]);

  // Free hosting sleeps when nobody visits, so explain a long first load.
  useEffect(() => {
    if (!isLoading) return setIsSlow(false);
    const timer = setTimeout(() => setIsSlow(true), 5000);
    return () => clearTimeout(timer);
  }, [isLoading]);

  const changeSort = (newSort) => {
    if (newSort === sort) return;
    setPosts([]);
    setHasMore(false);
    setSort(newSort);
  };

  const addNewPost = (post) => {
    setMessage("Your post is live!");
    // New posts belong at the top of "All Post", so switch there if needed.
    if (sort === "latest") setPosts((current) => [post, ...current]);
    else changeSort("latest");
  };

  const updatePost = (updated) =>
    setPosts((current) => current.map((post) => (post._id === updated._id ? updated : post)));

  return (
    <>
      <TopBar />
      <Container component="main" maxWidth="sm" sx={{ py: 2 }}>
        <Stack spacing={2}>
          {user ? (
            <CreatePost onCreated={addNewPost} />
          ) : (
            <Card sx={{ p: 2.5, textAlign: "center" }}>
              <Typography variant="h2">Join the conversation</Typography>
              <Typography sx={{ color: "text.secondary", my: 1 }}>
                Log in to post, like and comment.
              </Typography>
              <Button component={Link} to="/login" variant="contained" sx={{ px: 4 }}>
                Log in
              </Button>
            </Card>
          )}

          <FeedFilters value={sort} onChange={changeSort} />

          {posts.map((post) => (
            <PostCard
              key={post._id}
              post={post}
              onChange={updatePost}
              onError={setMessage}
              onNeedLogin={() => navigate("/login")}
            />
          ))}

          {isLoading && (
            <>
              {isSlow && (
                <Alert severity="info">The server is waking up. This can take up to a minute.</Alert>
              )}
              <PostSkeleton />
              {posts.length === 0 && <PostSkeleton />}
            </>
          )}

          {hasLoadError && (
            <Box sx={{ textAlign: "center", py: 4 }}>
              <Typography sx={{ color: "text.secondary", mb: 1.5 }}>
                Posts are taking a little longer to load.
              </Typography>
              <Button
                variant="outlined"
                onClick={() => loadPosts(posts.length ? page + 1 : 1, sort)}
                sx={{ color: "primary.light" }}
              >
                Load posts
              </Button>
            </Box>
          )}

          {!isLoading && !hasLoadError && posts.length === 0 && (
            <Box sx={{ textAlign: "center", py: 5 }}>
              <Typography variant="h2">No posts yet</Typography>
              <Typography sx={{ color: "text.secondary" }}>Be the first to share something.</Typography>
            </Box>
          )}

          {hasMore && !isLoading && !hasLoadError && (
            <Button variant="outlined" onClick={() => loadPosts(page + 1, sort)} sx={{ color: "primary.light" }}>
              Load more posts
            </Button>
          )}
        </Stack>
      </Container>

      <Snackbar
        open={Boolean(message)}
        message={message}
        autoHideDuration={4000}
        onClose={() => setMessage("")}
      />
    </>
  );
}
