import CloseIcon from "@mui/icons-material/Close";
import EmojiIcon from "@mui/icons-material/SentimentSatisfiedAltOutlined";
import PhotoIcon from "@mui/icons-material/PhotoCameraOutlined";
import SendIcon from "@mui/icons-material/Send";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import IconButton from "@mui/material/IconButton";
import InputBase from "@mui/material/InputBase";
import Popover from "@mui/material/Popover";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import { useEffect, useRef, useState } from "react";
import { createPost } from "../api";
import { compressImage, IMAGE_TYPES } from "../utils/compressImage";

const MAX_TEXT = 1000;
const emojis = ["😀", "😂", "😍", "😎", "🥳", "🤔", "😢", "😡", "👍", "👏", "🙏", "💪", "❤️", "🔥", "🎉", "🎄"];

export default function CreatePost({ onCreated }) {
  const [text, setText] = useState("");
  const [photo, setPhoto] = useState(null); // { file, preview }
  const [error, setError] = useState("");
  const [isPosting, setIsPosting] = useState(false);
  const [emojiAnchor, setEmojiAnchor] = useState(null);
  const fileInput = useRef(null);

  // Free the preview's memory when the photo changes or the page closes.
  useEffect(() => () => photo && URL.revokeObjectURL(photo.preview), [photo]);

  const choosePhoto = async (event) => {
    const file = event.target.files[0];
    event.target.value = ""; // lets the user pick the same photo again
    if (!file) return;

    setError("");
    try {
      const smallFile = await compressImage(file);
      setPhoto({ file: smallFile, preview: URL.createObjectURL(smallFile) });
    } catch (err) {
      setError(err.message);
    }
  };

  const addEmoji = (emoji) => {
    setText((current) => (current + emoji).slice(0, MAX_TEXT));
    setEmojiAnchor(null);
  };

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setIsPosting(true);

    const formData = new FormData();
    formData.append("text", text.trim());
    if (photo) formData.append("image", photo.file);

    try {
      const { post } = await createPost(formData);
      setText("");
      setPhoto(null);
      onCreated(post);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsPosting(false);
    }
  };

  const isEmpty = !text.trim() && !photo;

  return (
    <Card component="form" onSubmit={submit} sx={{ p: 2 }}>
      <Typography variant="h2">Create Post</Typography>

      <InputBase
        multiline
        fullWidth
        minRows={2}
        maxRows={8}
        value={text}
        onChange={(event) => setText(event.target.value)}
        placeholder="What's on your mind?"
        inputProps={{ maxLength: MAX_TEXT, "aria-label": "Post text" }}
        sx={{ my: 1, fontSize: "1.05rem" }}
      />

      {photo && (
        <Box sx={{ position: "relative", mb: 1.5 }}>
          <Box
            component="img"
            src={photo.preview}
            alt="Your chosen photo"
            sx={{ display: "block", width: "100%", maxHeight: 320, objectFit: "contain", borderRadius: 3, bgcolor: "background.photo" }}
          />
          <IconButton
            aria-label="Remove photo"
            onClick={() => setPhoto(null)}
            disabled={isPosting}
            sx={{ position: "absolute", top: 8, right: 8, bgcolor: "rgba(0,0,0,.7)", "&:hover": { bgcolor: "#000" } }}
          >
            <CloseIcon />
          </IconButton>
        </Box>
      )}

      {error && (
        <Alert severity="error" sx={{ mb: 1.5 }}>
          {error}
        </Alert>
      )}

      <Box sx={{ display: "flex", alignItems: "center", borderTop: 1, borderColor: "divider", pt: 1.5 }}>
        <input ref={fileInput} type="file" accept={IMAGE_TYPES.join(",")} onChange={choosePhoto} hidden />
        <Tooltip title="Add photo">
          <IconButton aria-label="Add photo" onClick={() => fileInput.current.click()} sx={{ color: "primary.light" }}>
            <PhotoIcon />
          </IconButton>
        </Tooltip>
        <Tooltip title="Add emoji">
          <IconButton
            aria-label="Add emoji"
            onClick={(event) => setEmojiAnchor(event.currentTarget)}
            sx={{ color: "primary.light" }}
          >
            <EmojiIcon />
          </IconButton>
        </Tooltip>
        <Typography variant="body2" sx={{ color: "text.secondary", ml: 1, flexGrow: 1 }}>
          {text.length > MAX_TEXT - 200 && `${text.length}/${MAX_TEXT}`}
        </Typography>
        <Button type="submit" variant="contained" startIcon={<SendIcon />} disabled={isEmpty || isPosting} sx={{ px: 3 }}>
          {isPosting ? "Posting..." : "Post"}
        </Button>
      </Box>

      <Popover
        open={Boolean(emojiAnchor)}
        anchorEl={emojiAnchor}
        onClose={() => setEmojiAnchor(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
      >
        <Box sx={{ display: "grid", gridTemplateColumns: "repeat(8, 40px)", p: 1 }}>
          {emojis.map((emoji) => (
            <IconButton key={emoji} onClick={() => addEmoji(emoji)} sx={{ fontSize: 20, color: "text.primary" }}>
              {emoji}
            </IconButton>
          ))}
        </Box>
      </Popover>
    </Card>
  );
}
