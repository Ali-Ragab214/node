import express from "express";
import {
  createComment,
  getPostComments,
  getCommentById,
  updateComment,
  deleteComment,
} from "../controllers/comment.controller.js";
import auth from "../middleware/auth.middleware.js";

const router = express.Router();

// Public routes
router.get("/post/:postId", getPostComments);
router.get("/:commentId", getCommentById);

// Protected routes (requires authentication)
router.post("/post/:postId", auth, createComment);
router.put("/:commentId", auth, updateComment);
router.delete("/:commentId", auth, deleteComment);

export default router;
