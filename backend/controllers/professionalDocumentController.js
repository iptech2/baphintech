
import mongoose from "mongoose";
import ProfessionalDocument from "../models/ProfessionalDocument.js";
import getDocumentBucket from "../config/documentStorage.js";
import getPreviewBucket from "../config/previewStorage.js";

// Original document formats
const ALLOWED_FILES = {
  ".pdf": ["application/pdf"],
  ".doc": ["application/msword"],
  ".docx": [
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ],
  ".png": ["image/png"],
  ".jpg": ["image/jpeg"],
  ".jpeg": ["image/jpeg"],
  ".webp": ["image/webp"],
};

// Public preview formats
const ALLOWED_PREVIEWS = {
  ".pdf": "application/pdf",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
};

const MAX_FILE_SIZE = 10 * 1024 * 1024;

const ALLOWED_CATEGORIES = [
  "CV",
  "Academic Certificate",
  "Professional Certificate",
  "Recommendation Letter",
  "Portfolio",
  "Other",
];

const getExtension = (filename = "") => {
  const lastDot = filename.lastIndexOf(".");
  return lastDot >= 0 ? filename.slice(lastDot).toLowerCase() : "";
};

const sanitizeFilename = (filename = "") => {
  return filename
    .replace(/[^\w.\- ]/g, "_")
    .replace(/\s+/g, "_")
    .slice(0, 200);
};

const parseBoolean = (value, fallback = false) => {
  if (value === undefined || value === null || value === "") {
    return fallback;
  }

  return value === true || value === "true";
};

// Validate the actual file signature, not only its extension and MIME type.
const hasValidFileSignature = (file, mimeType) => {
  const buffer = file.buffer;

  if (!buffer || buffer.length < 4) return false;

  if (mimeType === "application/pdf") {
    return buffer.subarray(0, 5).toString() === "%PDF-";
  }

  if (mimeType === "image/png") {
    return buffer.subarray(0, 8).equals(
      Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
    );
  }

  if (mimeType === "image/jpeg") {
    return (
      buffer[0] === 0xff &&
      buffer[1] === 0xd8 &&
      buffer[2] === 0xff
    );
  }

  if (mimeType === "image/webp") {
    return (
      buffer.subarray(0, 4).toString() === "RIFF" &&
      buffer.subarray(8, 12).toString() === "WEBP"
    );
  }

  return true;
};

const validateFile = (file) => {
  if (!file || !file.buffer) {
    return "Please select a document to upload.";
  }

  if (!file.size || file.size > MAX_FILE_SIZE) {
    return "Document size must be greater than zero and must not exceed 10 MB.";
  }

  const extension = getExtension(file.originalname);
  const allowedMimeTypes = ALLOWED_FILES[extension];

  if (
    !allowedMimeTypes ||
    !allowedMimeTypes.includes(file.mimetype)
  ) {
    return "Unsupported file format. Upload PDF, DOC, DOCX, PNG, JPG or WEBP.";
  }

  if (!hasValidFileSignature(file, file.mimetype)) {
    return "The uploaded file content does not match its file type.";
  }

  return null;
};

const validatePreviewFile = (file) => {
  if (!file || !file.buffer) {
    return "Please select a preview PDF or image.";
  }

  if (!file.size || file.size > MAX_FILE_SIZE) {
    return "Preview size must be greater than zero and must not exceed 10 MB.";
  }

  const extension = getExtension(file.originalname);
  const expectedMimeType = ALLOWED_PREVIEWS[extension];

  if (!expectedMimeType || expectedMimeType !== file.mimetype) {
    return "Preview must be a PDF, PNG, JPG, JPEG or WEBP file.";
  }

  if (!hasValidFileSignature(file, file.mimetype)) {
    return "The preview content does not match its file type.";
  }

  return null;
};

const storeFile = (file) =>
  new Promise((resolve, reject) => {
    const bucket = getDocumentBucket();
    const safeName = sanitizeFilename(file.originalname);

    const uploadStream = bucket.openUploadStream(safeName, {
      contentType: file.mimetype,
      metadata: {
        originalName: safeName,
        uploadedAt: new Date(),
      },
    });

    uploadStream.on("error", reject);

    uploadStream.on("finish", () => {
      resolve(uploadStream.id);
    });

    uploadStream.end(file.buffer);
  });

const storePreviewFile = (file) =>
  new Promise((resolve, reject) => {
    const bucket = getPreviewBucket();
    const safeName = sanitizeFilename(file.originalname);

    const uploadStream = bucket.openUploadStream(safeName, {
      contentType: file.mimetype,
      metadata: {
        originalName: safeName,
        uploadedAt: new Date(),
        purpose: "public-document-preview",
      },
    });

    uploadStream.on("error", reject);

    uploadStream.on("finish", () => {
      resolve(uploadStream.id);
    });

    uploadStream.end(file.buffer);
  });

const removeFileFromBucket = async (bucketGetter, fileId) => {
  if (!fileId) return;

  try {
    await bucketGetter().delete(fileId);
  } catch (error) {
    if (error.code !== "ENOENT") {
      throw error;
    }
  }
};

const removeStoredFile = (fileId) =>
  removeFileFromBucket(getDocumentBucket, fileId);

const removeStoredPreview = (fileId) =>
  removeFileFromBucket(getPreviewBucket, fileId);

const handleDocumentError = (error, res, message) => {
  console.error(message, error);

  if (
    error.name === "ValidationError" ||
    error.name === "CastError"
  ) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }

  return res.status(500).json({
    success: false,
    message,
  });
};

// PUBLIC: List documents available for preview or full-document requests.
// Never expose private original file IDs or preview storage IDs.
export const getPublicRequestableDocuments = async (req, res) => {
  try {
    const documents = await ProfessionalDocument.find({
      isActive: true,
      $or: [
        { isRequestable: true },
        { isPreviewPublic: true, previewFileId: { $ne: null } },
      ],
    })
      .select(
        "title description category isRequestable isPreviewPublic previewMimeType"
      )
      .sort({ category: 1, title: 1 })
      .lean();

    return res.status(200).json({
      success: true,
      documents,
    });
  } catch (error) {
    return handleDocumentError(
      error,
      res,
      "Failed to fetch available documents."
    );
  }
};

// PUBLIC: Stream an intentionally published preview.
export const streamPublicDocumentPreview = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid document ID.",
      });
    }

    const document = await ProfessionalDocument.findOne({
      _id: id,
      isActive: true,
      isPreviewPublic: true,
      previewFileId: { $ne: null },
    }).select(
      "previewFileId previewOriginalName previewMimeType previewFileSize"
    );

    if (!document) {
      return res.status(404).json({
        success: false,
        message: "Public preview not found or unavailable.",
      });
    }

    const bucket = getPreviewBucket();

    const file = await bucket
      .find({ _id: document.previewFileId })
      .next();

    if (!file) {
      return res.status(404).json({
        success: false,
        message: "Preview file not found.",
      });
    }

    const filename =
      sanitizeFilename(document.previewOriginalName) || "document-preview";

    res.setHeader("Content-Type", document.previewMimeType);
    res.setHeader(
      "Content-Disposition",
      `inline; filename="${filename}"`
    );

    if (document.previewFileSize > 0) {
      res.setHeader("Content-Length", document.previewFileSize);
    }

    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Cache-Control", "public, max-age=300");

    const previewStream = bucket.openDownloadStream(
      document.previewFileId
    );

    previewStream.on("error", (error) => {
      console.error("Preview streaming error:", error.message);

      if (!res.headersSent) {
        res.status(500).json({
          success: false,
          message: "Unable to display preview.",
        });
      } else {
        res.destroy(error);
      }
    });

    previewStream.pipe(res);
  } catch (error) {
    return handleDocumentError(
      error,
      res,
      "Failed to display document preview."
    );
  }
};

// ADMIN: Get all documents, including preview management information.
export const getAdminProfessionalDocuments = async (req, res) => {
  try {
    const documents = await ProfessionalDocument.find()
      .populate("uploadedBy", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      documents,
    });
  } catch (error) {
    return handleDocumentError(
      error,
      res,
      "Failed to fetch professional documents."
    );
  }
};

// ADMIN: Upload a new private original document.
export const uploadProfessionalDocument = async (req, res) => {
  let storedFileId = null;

  try {
    const { title, description, category, isRequestable } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({
        success: false,
        message: "Document title is required.",
      });
    }

    const fileError = validateFile(req.file);

    if (fileError) {
      return res.status(400).json({
        success: false,
        message: fileError,
      });
    }

    if (category && !ALLOWED_CATEGORIES.includes(category)) {
      return res.status(400).json({
        success: false,
        message: "Invalid document category.",
      });
    }

    storedFileId = await storeFile(req.file);

    const document = await ProfessionalDocument.create({
      title: title.trim(),
      description: description || "",
      category: category || "Other",
      fileId: storedFileId,
      originalName: sanitizeFilename(req.file.originalname),
      mimeType: req.file.mimetype,
      fileSize: req.file.size,
      isRequestable: parseBoolean(isRequestable, true),
      uploadedBy: req.user?._id || null,
    });

    return res.status(201).json({
      success: true,
      message: "Professional document uploaded successfully.",
      document,
    });
  } catch (error) {
    if (storedFileId) {
      await removeStoredFile(storedFileId).catch((cleanupError) => {
        console.error("Document cleanup failed:", cleanupError.message);
      });
    }

    return handleDocumentError(
      error,
      res,
      "Failed to upload professional document."
    );
  }
};

// ADMIN: Upload or replace the separate public preview.
export const uploadProfessionalDocumentPreview = async (req, res) => {
  let newPreviewFileId = null;
  let metadataSaved = false;

  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid document ID.",
      });
    }

    const document = await ProfessionalDocument.findById(id);

    if (!document) {
      return res.status(404).json({
        success: false,
        message: "Document not found.",
      });
    }

    const fileError = validatePreviewFile(req.file);

    if (fileError) {
      return res.status(400).json({
        success: false,
        message: fileError,
      });
    }

    newPreviewFileId = await storePreviewFile(req.file);

    const oldPreviewFileId = document.previewFileId;

    document.previewFileId = newPreviewFileId;
    document.previewOriginalName = sanitizeFilename(
      req.file.originalname
    );
    document.previewMimeType = req.file.mimetype;
    document.previewFileSize = req.file.size;

    // A newly uploaded preview stays private until explicitly enabled.
    document.isPreviewPublic = parseBoolean(
      req.body.isPreviewPublic,
      false
    );

    await document.save();
    metadataSaved = true;

    if (oldPreviewFileId) {
      await removeStoredPreview(oldPreviewFileId).catch((error) => {
        console.error("Old preview cleanup failed:", error.message);
      });
    }

    return res.status(200).json({
      success: true,
      message: "Document preview uploaded successfully.",
      document,
    });
  } catch (error) {
    if (newPreviewFileId && !metadataSaved) {
      await removeStoredPreview(newPreviewFileId).catch((cleanupError) => {
        console.error("Preview cleanup failed:", cleanupError.message);
      });
    }

    return handleDocumentError(
      error,
      res,
      "Failed to upload document preview."
    );
  }
};

// ADMIN: Remove a preview without deleting the private original.
export const deleteProfessionalDocumentPreview = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid document ID.",
      });
    }

    const document = await ProfessionalDocument.findById(id);

    if (!document) {
      return res.status(404).json({
        success: false,
        message: "Document not found.",
      });
    }

    const oldPreviewFileId = document.previewFileId;

    document.previewFileId = null;
    document.previewOriginalName = "";
    document.previewMimeType = null;
    document.previewFileSize = 0;
    document.isPreviewPublic = false;

    await document.save();

    if (oldPreviewFileId) {
      await removeStoredPreview(oldPreviewFileId).catch((error) => {
        console.error("Preview deletion cleanup failed:", error.message);
      });
    }

    return res.status(200).json({
      success: true,
      message: "Document preview removed successfully.",
      document,
    });
  } catch (error) {
    return handleDocumentError(
      error,
      res,
      "Failed to remove document preview."
    );
  }
};

// ADMIN: Update document information and access settings.
export const updateProfessionalDocument = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid document ID.",
      });
    }

    const document = await ProfessionalDocument.findById(id);

    if (!document) {
      return res.status(404).json({
        success: false,
        message: "Document not found.",
      });
    }

    const textFields = ["title", "description", "category"];

    textFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        document[field] = req.body[field];
      }
    });

    if (req.body.isRequestable !== undefined) {
      document.isRequestable = parseBoolean(
        req.body.isRequestable
      );
    }

    if (req.body.isActive !== undefined) {
      document.isActive = parseBoolean(req.body.isActive);
    }

    if (req.body.isPreviewPublic !== undefined) {
      document.isPreviewPublic = parseBoolean(
        req.body.isPreviewPublic
      );
    }

    if (
      document.isPreviewPublic &&
      !document.previewFileId
    ) {
      return res.status(400).json({
        success: false,
        message: "Upload a preview before making it public.",
      });
    }

    if (!document.isActive) {
      document.isRequestable = false;
      document.isPreviewPublic = false;
    }

    await document.save();

    return res.status(200).json({
      success: true,
      message: "Document details updated successfully.",
      document,
    });
  } catch (error) {
    return handleDocumentError(
      error,
      res,
      "Failed to update document."
    );
  }
};

// ADMIN: Replace the private original document.
export const replaceProfessionalDocumentFile = async (req, res) => {
  let newFileId = null;
  let metadataSaved = false;

  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid document ID.",
      });
    }

    const document = await ProfessionalDocument.findById(id);

    if (!document) {
      return res.status(404).json({
        success: false,
        message: "Document not found.",
      });
    }

    const fileError = validateFile(req.file);

    if (fileError) {
      return res.status(400).json({
        success: false,
        message: fileError,
      });
    }

    newFileId = await storeFile(req.file);

    const oldFileId = document.fileId;

    document.fileId = newFileId;
    document.originalName = sanitizeFilename(req.file.originalname);
    document.mimeType = req.file.mimetype;
    document.fileSize = req.file.size;
    document.uploadedBy = req.user?._id || document.uploadedBy;

    await document.save();
    metadataSaved = true;

    if (oldFileId) {
      await removeStoredFile(oldFileId).catch((error) => {
        console.error("Old document cleanup failed:", error.message);
      });
    }

    return res.status(200).json({
      success: true,
      message: "Document file replaced successfully.",
      document,
    });
  } catch (error) {
    if (newFileId && !metadataSaved) {
      await removeStoredFile(newFileId).catch((cleanupError) => {
        console.error("Replacement cleanup failed:", cleanupError.message);
      });
    }

    return handleDocumentError(
      error,
      res,
      "Failed to replace document file."
    );
  }
};

// ADMIN: Download the private original document.
export const downloadProfessionalDocument = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid document ID.",
      });
    }

    const document = await ProfessionalDocument.findById(id);

    if (!document) {
      return res.status(404).json({
        success: false,
        message: "Document not found.",
      });
    }

    const bucket = getDocumentBucket();

    const file = await bucket
      .find({ _id: document.fileId })
      .next();

    if (!file) {
      return res.status(404).json({
        success: false,
        message: "Stored document file not found.",
      });
    }

    const filename = sanitizeFilename(document.originalName);

    res.setHeader("Content-Type", document.mimeType);
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${filename}"`
    );
    res.setHeader("Content-Length", document.fileSize);
    res.setHeader("Cache-Control", "private, no-store, max-age=0");
    res.setHeader("X-Content-Type-Options", "nosniff");

    const downloadStream = bucket.openDownloadStream(document.fileId);

    downloadStream.on("error", (error) => {
      console.error("Document download error:", error.message);

      if (!res.headersSent) {
        res.status(500).json({
          success: false,
          message: "Unable to download document.",
        });
      } else {
        res.destroy(error);
      }
    });

    downloadStream.pipe(res);
  } catch (error) {
    return handleDocumentError(
      error,
      res,
      "Failed to download document."
    );
  }
};

// ADMIN: Delete document metadata, private original and public preview.
export const deleteProfessionalDocument = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid document ID.",
      });
    }

    const document = await ProfessionalDocument.findById(id);

    if (!document) {
      return res.status(404).json({
        success: false,
        message: "Document not found.",
      });
    }

    await ProfessionalDocument.findByIdAndDelete(id);

    await Promise.allSettled([
      removeStoredFile(document.fileId),
      removeStoredPreview(document.previewFileId),
    ]);

    return res.status(200).json({
      success: true,
      message: "Professional document and its preview deleted successfully.",
    });
  } catch (error) {
    return handleDocumentError(
      error,
      res,
      "Failed to delete professional document."
    );
  }
};
