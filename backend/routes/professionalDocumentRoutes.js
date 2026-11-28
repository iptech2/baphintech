
import express from "express";
import multer from "multer";

import {
  getPublicRequestableDocuments,
  streamPublicDocumentPreview,
  getAdminProfessionalDocuments,
  uploadProfessionalDocument,
  uploadProfessionalDocumentPreview,
  deleteProfessionalDocumentPreview,
  updateProfessionalDocument,
  replaceProfessionalDocumentFile,
  downloadProfessionalDocument,
  deleteProfessionalDocument,
} from "../controllers/professionalDocumentController.js";

import protect from "../middleware/authMiddleware.js";
import adminOnly from "../middleware/adminMiddleware.js";

const router = express.Router();

// Store uploads in memory before saving them to MongoDB GridFS.
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024,
    files: 1,
  },
});

// PUBLIC: List documents available for preview or full-document requests.
router.get("/", getPublicRequestableDocuments);

// PUBLIC: Display an intentionally published PDF or image preview.
router.get("/:id/preview", streamPublicDocumentPreview);

// ADMIN: Get all professional documents.
router.get(
  "/admin/all",
  protect,
  adminOnly,
  getAdminProfessionalDocuments
);

// ADMIN: Upload a new private original document.
router.post(
  "/admin/upload",
  protect,
  adminOnly,
  upload.single("document"),
  uploadProfessionalDocument
);

// ADMIN: Update document information and access settings.
router.put(
  "/admin/:id",
  protect,
  adminOnly,
  updateProfessionalDocument
);

// ADMIN: Replace the private original document.
router.put(
  "/admin/:id/replace",
  protect,
  adminOnly,
  upload.single("document"),
  replaceProfessionalDocumentFile
);

// ADMIN: Upload or replace a separate public preview.
// Frontend FormData field name must be "preview".
router.post(
  "/admin/:id/preview",
  protect,
  adminOnly,
  upload.single("preview"),
  uploadProfessionalDocumentPreview
);

// ADMIN: Remove a preview without deleting the original document.
router.delete(
  "/admin/:id/preview",
  protect,
  adminOnly,
  deleteProfessionalDocumentPreview
);

// ADMIN: Download the private original document.
router.get(
  "/admin/:id/download",
  protect,
  adminOnly,
  downloadProfessionalDocument
);

// ADMIN: Delete the original document and its preview.
router.delete(
  "/admin/:id",
  protect,
  adminOnly,
  deleteProfessionalDocument
);

// Handle Multer upload errors.
router.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    return res.status(400).json({
      success: false,
      message:
        error.code === "LIMIT_FILE_SIZE"
          ? "File size must not exceed 10 MB."
          : error.message,
    });
  }

  next(error);
});

export default router;
