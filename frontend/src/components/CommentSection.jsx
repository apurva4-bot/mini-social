import SendIcon from "@mui/icons-material/Send";
import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import InputBase from "@mui/material/InputBase";
import Typography from "@mui/material/Typography";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { timeAgo } from "../utils/timeAgo";
import UserAvatar from "./UserAvatar";

// onAdd returns true when the comment was saved.
export default function CommentSection({ comments, onAdd }) {
  const { user } = useAuth();
  const [text, setText] = useState("");
  const [isSending, setIsSending] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    if (!text.trim() || isSending) return;

    setIsSending(true);
    const isSaved = await onAdd(text.trim());
    if (isSaved) setText("");
    setIsSending(false);
  };

  return (
    <Box sx={{ borderTop: 1, borderColor: "divider", p: 2 }}>
      {comments.length === 0 && (
        <Typography variant="body2" sx={{ color: "text.secondary", mb: user ? 1.5 : 0 }}>
          No comments yet.
        </Typography>
      )}

      {comments.map((comment) => (
        <Box key={comment._id} sx={{ display: "flex", gap: 1.25, mb: 1.5 }}>
          <UserAvatar username={comment.username} size={32} />
          <Box sx={{ minWidth: 0, flexGrow: 1, bgcolor: "background.raised", borderRadius: 3, px: 1.5, py: 1 }}>
            <Typography variant="body2" sx={{ fontWeight: 700 }}>
              {comment.username}
              <Box component="span" sx={{ color: "text.secondary", fontWeight: 400, ml: 1 }}>
                {timeAgo(comment.createdAt)}
              </Box>
            </Typography>
            <Typography variant="body2" sx={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>
              {comment.text}
            </Typography>
          </Box>
        </Box>
      ))}

      {user && (
        <Box
          component="form"
          onSubmit={submit}
          sx={{ display: "flex", border: 1, borderColor: "divider", borderRadius: 999, pl: 2, pr: 0.5 }}
        >
          <InputBase
            fullWidth
            value={text}
            onChange={(event) => setText(event.target.value)}
            placeholder="Write a comment..."
            inputProps={{ maxLength: 300, "aria-label": "Write a comment" }}
          />
          <IconButton
            type="submit"
            aria-label="Send comment"
            disabled={!text.trim() || isSending}
            sx={{ color: "primary.light" }}
          >
            <SendIcon />
          </IconButton>
        </Box>
      )}
    </Box>
  );
}
