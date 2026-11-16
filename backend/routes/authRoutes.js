
import express from "express";

import {
  registerUser,
  loginUser,
  getCurrentUser,
  deleteAccount,
} from "../controllers/authController.js";

import protect from "../middleware/authMiddleware.js";

const router = express.Router();

// Public routes
router.post("/register", registerUser);
router.post("/login", loginUser);

// Protected routes
router.get("/me", protect, getCurrentUser);
router.delete("/delete-account", protect, deleteAccount);

export default router;