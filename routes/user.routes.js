import express from "express";

import { 
  getAllusers, 
  updateUserRole, 
  deleteUser 
} from "../controllers/user.controller.js";
import auth from "../middleware/auth.middleware.js";
import { adminOnly } from "../middleware/roleAuth.middleware.js";

const router = express.Router();

// Get all users (admin only)
router.get("/", auth, adminOnly, getAllusers);

// Edit user role (admin only)
router.patch("/:userId/role", auth, adminOnly, updateUserRole);

// Delete user (admin only)
router.delete("/:userId", auth, adminOnly, deleteUser);

export default router;
