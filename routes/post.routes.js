import express from "express";
import {
  createPost,
  getAllPosts,
  getAllPostsAdmin,
  getPostBySlug,
  updatePost,
  deletePost,
} from "../controllers/post.controller.js";
import auth from "../middleware/auth.middleware.js";
import { adminOnly } from "../middleware/roleAuth.middleware.js";
import { uploadPost } from "../middleware/upload.middleware.js";

const router = express.Router();

// Public routes
router.get("/", getAllPosts);
router.get("/:slug", getPostBySlug);

// Admin only routes
router.get("/admin/all-posts", auth, adminOnly, getAllPostsAdmin);

// Protected routes (requires authentication)
router.post("/", auth, uploadPost.single("image"), createPost);
router.put("/:postId", auth, uploadPost.single("image"), updatePost);
router.delete("/:postId", auth, deletePost);

export default router;
