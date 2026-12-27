import { Router } from "express";
import {
  addComment,
  createPost,
  getPostImage,
  getPosts,
  toggleLike,
} from "../controllers/postController.js";
import protect from "../middleware/auth.js";
import upload from "../middleware/upload.js";

const router = Router();

// Anyone can see the feed.
router.get("/", getPosts);
router.get("/:id/image", getPostImage);

// Only logged-in users can do these.
router.post("/", protect, upload.single("image"), createPost);
router.post("/:id/like", protect, toggleLike);
router.post("/:id/comments", protect, addComment);

export default router;
