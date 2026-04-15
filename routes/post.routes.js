import express from "express";
import {
  createPost,
  getAllPosts,
  getAllPostsAdmin,
  getPostBySlug,
  updatePost,
  deletePost,
  getUserPosts,
} from "../controllers/post.controller.js";
import auth from "../middleware/auth.middleware.js";
import { adminOnly, authorOnly } from "../middleware/roleAuth.middleware.js";
import { uploadPost } from "../middleware/upload.middleware.js";

const router = express.Router();

// Public routes
router.get("/", getAllPosts);
router.get("/:slug", getPostBySlug);

// Admin only routes
router.get("/admin/all-posts", auth, adminOnly, getAllPostsAdmin);

// User posts
router.get("/user/posts", auth, authorOnly, getUserPosts);

// Protected routes (requires authentication)
router.post("/", auth, authorOnly, uploadPost.single("image"), createPost);
router.put(
  "/:postId",
  auth,
  authorOnly,
  uploadPost.single("image"),
  updatePost,
);
router.delete("/:postId", auth, authorOnly, deletePost);

export default router;
