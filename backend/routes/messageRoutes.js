
import express from "express";

import {
  createMessage,
  getMyMessages,
  getAllMessages,
  getMessageById,
  updateMessage,
  deleteMessage,
  replyToMessage,
} from "../controllers/messageController.js";

import protect, {
  optionalAuth,
} from "../middleware/authMiddleware.js";

import adminOnly from "../middleware/adminMiddleware.js";

const router = express.Router();

// Public contact form (supports logged-in and anonymous visitors)
router.post("/", optionalAuth, createMessage);

// Logged-in user's messages and replies
router.get("/my-messages", protect, getMyMessages);

// Admin message management
router.get("/admin/all", protect, adminOnly, getAllMessages);

router.get("/admin/:id", protect, adminOnly, getMessageById);

router.post("/admin/:id/reply", protect, adminOnly, replyToMessage);

router.patch("/admin/:id", protect, adminOnly, updateMessage);

router.delete("/admin/:id", protect, adminOnly, deleteMessage);

export default router;
