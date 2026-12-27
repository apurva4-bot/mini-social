import CommentIcon from "@mui/icons-material/ChatBubbleOutlineOutlined";
import LikedIcon from "@mui/icons-material/Favorite";
import LikeIcon from "@mui/icons-material/FavoriteBorder";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import Collapse from "@mui/material/Collapse";
import Typography from "@mui/material/Typography";
import { useRef, useState } from "react";
import { addComment, imageLink, toggleLike } from "../api";
import { useAuth } from "../context/AuthContext";
import { timeAgo } from "../utils/timeAgo";
import CommentSection from "./CommentSection";
import UserAvatar from "./UserAvatar";

// Example: "Liked by asha, ravi and 3 others"
const likedByText = (likes) => {
  const names = likes.slice(0, 2).map((like) => like.username);
  const others = likes.length - names.length;
  if (others > 0) return `Liked by ${names.join(", ")} and ${others} other${others > 1 ? "s" : ""}`;
  return `Liked by ${names.join(" and ")}`;
};

// onChange receives the updated post. onError receives a message to show.
export default function PostCard({ post, onChange, onError, onNeedLogin }) {
  const { user } = useAuth();
  const [showComments, setShowComments] = useState(false);
  const isLiking = useRef(false);

  const isLiked = Boolean(user) && post.likes.some((like) => like.user === user._id);

  const handleLike = async () => {
    if (!user) return onNeedLogin();
    if (isLiking.current) return;
    isLiking.current = true;

    // Update the screen first so it feels instant, then tell the server.
    const likes = isLiked
      ? post.likes.filter((like) => like.user !== user._id)
      : [...post.likes, { user: user._id, username: user.username }];
    onChange({ ...post, likes, likesCount: likes.length });

    try {
      const { post: saved } = await toggleLike(post._id);
      onChange(saved);
    } catch (err) {
      onChange(post); // it failed, so put the old likes back
      onError(err.message);
    } finally {
      isLiking.current = false;
    }
  };

  const handleComment = async (text) => {
    try {
      const { post: saved } = await addComment(post._id, text);
      onChange(saved);
      return true;
    } catch (err) {
      onError(err.message);
      return false;
    }
  };

  return (
    <Card component="article">
      <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, p: 2, pb: 1.5 }}>
        <UserAvatar username={post.username} />
        <Box sx={{ minWidth: 0 }}>
          <Typography noWrap sx={{ fontWeight: 700 }}>
            {post.username}
          </Typography>
          <Typography variant="body2" sx={{ color: "text.secondary" }}>
            {timeAgo(post.createdAt)}
          </Typography>
        </Box>
      </Box>

      {post.text && (
        <Typography sx={{ px: 2, pb: 1.5, whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>
          {post.text}
        </Typography>
      )}

      {post.imageUrl && (
        <Box
          component="img"
          src={imageLink(post.imageUrl)}
          alt={`Photo shared by ${post.username}`}
          loading="lazy"
          sx={{ display: "block", width: "100%", minHeight: 120, maxHeight: 520, objectFit: "contain", bgcolor: "background.photo" }}
        />
      )}

      {post.likes.length > 0 && (
        <Typography variant="body2" sx={{ color: "text.secondary", px: 2, pt: 1.5 }}>
          {likedByText(post.likes)}
        </Typography>
      )}

      <Box sx={{ display: "flex", gap: 1, p: 1 }}>
        <Button
          onClick={handleLike}
          aria-pressed={isLiked}
          startIcon={isLiked ? <LikedIcon /> : <LikeIcon />}
          sx={{ px: 1.5, color: isLiked ? "error.main" : "text.secondary" }}
        >
          {post.likesCount} {post.likesCount === 1 ? "Like" : "Likes"}
        </Button>
        <Button
          onClick={() => setShowComments((isOpen) => !isOpen)}
          aria-expanded={showComments}
          startIcon={<CommentIcon />}
          sx={{ px: 1.5, color: "text.secondary" }}
        >
          {post.commentsCount} {post.commentsCount === 1 ? "Comment" : "Comments"}
        </Button>
      </Box>

      <Collapse in={showComments} unmountOnExit>
        <CommentSection comments={post.comments} onAdd={handleComment} />
      </Collapse>
    </Card>
  );
}
