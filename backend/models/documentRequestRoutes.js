import express from "express";
import protect, { optionalAuth } from "../middleware/authMiddleware.js";
import adminOnly from "../middleware/adminMiddleware.js";

import {
  createDocumentRequest,
  getMyDocumentRequests,
  getAllDocumentRequests,
  getDocumentRequestById,
  reviewDocumentRequest,
  verifyDocumentAccess,
  downloadApprovedDocument,
  revokeDocumentAccess,
} from "../controllers/documentRequestController.js";

const router = express.Router();

// Public document requests
router.post("/", optionalAuth, createDocumentRequest);

// Authenticated employer's own requests
router.get("/my-requests", protect, getMyDocumentRequests);

// Public approved document access
router.get("/access/:token", verifyDocumentAccess);
router.get(
  "/access/:token/download/:documentId",
  downloadApprovedDocument
);

// Admin document request management
router.get("/admin/all", protect, adminOnly, getAllDocumentRequests);
router.get("/admin/:id", protect, adminOnly, getDocumentRequestById);

router.patch(
  "/admin/:id/review",
  protect,
  adminOnly,
  reviewDocumentRequest
);

router.patch(
  "/admin/:id/revoke",
  protect,
  adminOnly,
  revokeDocumentAccess
);

export default router;