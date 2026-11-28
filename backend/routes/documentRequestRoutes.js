
import express from "express";

import {
  createDocumentRequest,
  getAllDocumentRequests,
  getDocumentRequestById,
  getMyDocumentRequests,
  reviewDocumentRequest,
  verifyDocumentAccess,
  downloadApprovedDocument,
  revokeDocumentAccess,
} from "../controllers/documentRequestController.js";

import protect, { optionalAuth } from "../middleware/authMiddleware.js";
import adminOnly from "../middleware/adminMiddleware.js";

const router = express.Router();

// PUBLIC / OPTIONAL AUTH: Employer submits a request
router.post("/", optionalAuth, createDocumentRequest);

// AUTHENTICATED: Employer views their own requests
router.get("/my-requests", protect, getMyDocumentRequests);

// PUBLIC: Employer verifies approved access
router.get("/access/:token", verifyDocumentAccess);

// PUBLIC: Download an approved document
router.get(
  "/access/:token/download/:documentId",
  downloadApprovedDocument
);

// ADMIN: View and manage requests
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
