
import crypto from "crypto";
import mongoose from "mongoose";

import DocumentRequest from "../models/DocumentRequest.js";
import ProfessionalDocument from "../models/ProfessionalDocument.js";
import getDocumentBucket from "../config/documentStorage.js";

const ACCESS_DURATION_DAYS = 7;

const hashToken = (token) =>
  crypto.createHash("sha256").update(token).digest("hex");

// Requires a 64-character hexadecimal key (32 bytes).
const getEncryptionKey = () => {
  const key = process.env.DOCUMENT_ACCESS_ENCRYPTION_KEY;

  if (!key || !/^[a-fA-F0-9]{64}$/.test(key)) {
    throw new Error(
      "DOCUMENT_ACCESS_ENCRYPTION_KEY must be a 64-character hexadecimal key."
    );
  }

  return Buffer.from(key, "hex");
};

const encryptToken = (token) => {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv(
    "aes-256-gcm",
    getEncryptionKey(),
    iv
  );

  const encrypted = Buffer.concat([
    cipher.update(token, "utf8"),
    cipher.final(),
  ]);

  const authTag = cipher.getAuthTag();

  return [
    iv.toString("hex"),
    authTag.toString("hex"),
    encrypted.toString("hex"),
  ].join(":");
};

const decryptToken = (encryptedValue) => {
  const [ivHex, authTagHex, encryptedHex] =
    (encryptedValue || "").split(":");

  if (!ivHex || !authTagHex || !encryptedHex) {
    throw new Error("Stored access token is invalid.");
  }

  const decipher = crypto.createDecipheriv(
    "aes-256-gcm",
    getEncryptionKey(),
    Buffer.from(ivHex, "hex")
  );

  decipher.setAuthTag(Buffer.from(authTagHex, "hex"));

  return Buffer.concat([
    decipher.update(Buffer.from(encryptedHex, "hex")),
    decipher.final(),
  ]).toString("utf8");
};

const removeSecrets = (request) => {
  const data = request.toObject
    ? request.toObject()
    : { ...request };

  delete data.accessTokenHash;
  delete data.accessTokenEncrypted;

  return data;
};

const handleRequestError = (error, res, fallbackMessage) => {
  console.error(fallbackMessage, error);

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
    message: fallbackMessage,
  });
};

// PUBLIC / OPTIONAL AUTH: Employer submits a document request
export const createDocumentRequest = async (req, res) => {
  try {
    const {
      employerName: submittedEmployerName,
      organization,
      email: submittedEmail,
      phone: submittedPhone,
      requestedDocuments,
      purpose,
    } = req.body;

    // Authenticated users use their account details.
    // Visitors provide their details manually.
    const employerName = req.user
      ? req.user.name
      : submittedEmployerName;

    const email = req.user
      ? req.user.email
      : submittedEmail;

    const phone = req.user
      ? req.user.phone
      : submittedPhone;

    if (
      !employerName?.trim() ||
      !organization?.trim() ||
      !email?.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Please complete all required fields.",
      });
    }

    if (
      !Array.isArray(requestedDocuments) ||
      requestedDocuments.length === 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Select at least one document.",
      });
    }

    if (requestedDocuments.length > 10) {
      return res.status(400).json({
        success: false,
        message: "You can request a maximum of 10 documents.",
      });
    }

    const uniqueDocumentIds = [
      ...new Set(requestedDocuments.map(String)),
    ];

    if (
      uniqueDocumentIds.some(
        (id) => !mongoose.isValidObjectId(id)
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "One or more document IDs are invalid.",
      });
    }

    const documents = await ProfessionalDocument.find({
      _id: { $in: uniqueDocumentIds },
      isActive: true,
      isRequestable: true,
    }).select("_id title category");

    if (documents.length !== uniqueDocumentIds.length) {
      return res.status(400).json({
        success: false,
        message:
          "Some selected documents are unavailable. Refresh and try again.",
      });
    }

    const request = await DocumentRequest.create({
      requesterUser: req.user ? req.user._id : null,
      employerName: employerName.trim(),
      organization: organization.trim(),
      email: email.trim().toLowerCase(),
      phone: phone?.trim() || "",
      requestedDocuments: uniqueDocumentIds,
      purpose:
        typeof purpose === "string" ? purpose.trim() : "",
    });

    return res.status(201).json({
      success: true,
      message:
        "Your document request has been submitted successfully. It is pending review.",
      requestId: request._id,
    });
  } catch (error) {
    return handleRequestError(
      error,
      res,
      "Failed to submit document request."
    );
  }
};

// USER: Get only the logged-in user's document requests.
export const getMyDocumentRequests = async (req, res) => {
  try {
    const requests = await DocumentRequest.find({
      requesterUser: req.user._id,
    })
      .select("+accessTokenEncrypted")
      .populate(
        "requestedDocuments",
        "title category description"
      )
      .sort({ createdAt: -1 });

    const results = requests.map((request) => {
      const data = removeSecrets(request);

      let accessLink = null;
      let effectiveStatus = request.status;

      const isApprovedAndValid =
        request.status === "approved" &&
        request.accessExpiresAt &&
        request.accessExpiresAt > new Date();

      if (request.status === "approved" && !isApprovedAndValid) {
        effectiveStatus = "expired";
      }

      if (
        isApprovedAndValid &&
        request.accessTokenEncrypted
      ) {
        try {
          const token = decryptToken(
            request.accessTokenEncrypted
          );

          const frontendUrl = (
            process.env.CLIENT_URL || "http://localhost:5173"
          )
            .split(",")[0]
            .trim()
            .replace(/\/$/, "");

          accessLink =
            `${frontendUrl}/professional-documents/access/${token}`;
        } catch (error) {
          console.error(
            "Unable to decrypt employer access token:",
            error.message
          );
        }
      }

      return {
        ...data,
        status: effectiveStatus,
        accessLink,
      };
    });

    return res.status(200).json({
      success: true,
      requests: results,
    });
  } catch (error) {
    return handleRequestError(
      error,
      res,
      "Failed to fetch your document requests."
    );
  }
};

// ADMIN: Get all document requests
export const getAllDocumentRequests = async (req, res) => {
  try {
    const requests = await DocumentRequest.find()
      .populate(
        "requestedDocuments",
        "title category description originalName"
      )
      .populate("reviewedBy", "name email")
      .populate("requesterUser", "name email phone")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      requests: requests.map(removeSecrets),
    });
  } catch (error) {
    return handleRequestError(
      error,
      res,
      "Failed to fetch document requests."
    );
  }
};

// ADMIN: Get one request
export const getDocumentRequestById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid request ID.",
      });
    }

    const request = await DocumentRequest.findById(id)
      .populate(
        "requestedDocuments",
        "title category description originalName fileSize"
      )
      .populate("reviewedBy", "name email")
      .populate("requesterUser", "name email phone");

    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Document request not found.",
      });
    }

    return res.status(200).json({
      success: true,
      request: removeSecrets(request),
    });
  } catch (error) {
    return handleRequestError(
      error,
      res,
      "Failed to fetch document request."
    );
  }
};

// ADMIN: Approve or decline a request
export const reviewDocumentRequest = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, adminNotes } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid request ID.",
      });
    }

    if (!["approved", "declined"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be approved or declined.",
      });
    }

    const request = await DocumentRequest.findById(id);

    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Document request not found.",
      });
    }

    if (request.status !== "pending") {
      return res.status(400).json({
        success: false,
        message: "This request has already been reviewed.",
      });
    }

    request.status = status;
    request.adminNotes = adminNotes?.trim() || "";
    request.reviewedBy = req.user._id;
    request.reviewedAt = new Date();

    let accessLink = null;

    if (status === "approved") {
      // Validate encryption configuration before approving.
      getEncryptionKey();

      const token = crypto.randomBytes(32).toString("hex");

      request.accessTokenHash = hashToken(token);
      request.accessTokenEncrypted = encryptToken(token);

      request.accessExpiresAt = new Date(
        Date.now() +
          ACCESS_DURATION_DAYS * 24 * 60 * 60 * 1000
      );

      const frontendUrl = (
        process.env.CLIENT_URL || "http://localhost:5173"
      )
        .split(",")[0]
        .trim()
        .replace(/\/$/, "");

      accessLink =
        `${frontendUrl}/professional-documents/access/${token}`;
    } else {
      request.accessTokenHash = "";
      request.accessTokenEncrypted = "";
      request.accessExpiresAt = null;
    }

    await request.save();

    await request.populate(
      "requestedDocuments",
      "title category description"
    );

    return res.status(200).json({
      success: true,
      message:
        status === "approved"
          ? "Document request approved successfully."
          : "Document request declined.",
      request: removeSecrets(request),
      accessLink,
      accessExpiresAt: request.accessExpiresAt,
    });
  } catch (error) {
    return handleRequestError(
      error,
      res,
      "Failed to review document request."
    );
  }
};

// PUBLIC: Verify employer access token
export const verifyDocumentAccess = async (req, res) => {
  try {
    const { token } = req.params;

    if (!token || token.length !== 64) {
      return res.status(401).json({
        success: false,
        message: "Invalid access link.",
      });
    }

    const request = await DocumentRequest.findOne({
      accessTokenHash: hashToken(token),
      status: "approved",
      accessExpiresAt: { $gt: new Date() },
    }).populate(
      "requestedDocuments",
      "title category description originalName fileSize mimeType"
    );

    if (!request) {
      return res.status(401).json({
        success: false,
        message: "This document access link is invalid or expired.",
      });
    }

    return res.status(200).json({
      success: true,
      employerName: request.employerName,
      organization: request.organization,
      documents: request.requestedDocuments,
      expiresAt: request.accessExpiresAt,
    });
  } catch (error) {
    return handleRequestError(
      error,
      res,
      "Failed to verify document access."
    );
  }
};

// PUBLIC: Download an approved document using the access token
export const downloadApprovedDocument = async (req, res) => {
  try {
    const { token, documentId } = req.params;

    if (
      !token ||
      token.length !== 64 ||
      !mongoose.isValidObjectId(documentId)
    ) {
      return res.status(401).json({
        success: false,
        message: "Invalid document access link.",
      });
    }

    const request = await DocumentRequest.findOne({
      accessTokenHash: hashToken(token),
      status: "approved",
      accessExpiresAt: { $gt: new Date() },
    });

    if (!request) {
      return res.status(401).json({
        success: false,
        message: "Document access has expired or been revoked.",
      });
    }

    const permitted = request.requestedDocuments.some(
      (requestedId) => requestedId.toString() === documentId
    );

    if (!permitted) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to access this document.",
      });
    }

    const document = await ProfessionalDocument.findOne({
      _id: documentId,
      isActive: true,
    });

    if (!document) {
      return res.status(404).json({
        success: false,
        message: "Document is no longer available.",
      });
    }

    const bucket = getDocumentBucket();

    const storedFile = await bucket
      .find({ _id: document.fileId })
      .next();

    if (!storedFile) {
      return res.status(404).json({
        success: false,
        message: "Document file not found.",
      });
    }

    const filename = document.originalName.replace(
      /[^\w.\-]/g,
      "_"
    );

    res.setHeader("Content-Type", document.mimeType);
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${filename}"`
    );
    res.setHeader("Content-Length", document.fileSize);
    res.setHeader(
      "Cache-Control",
      "private, no-store, max-age=0"
    );
    res.setHeader("X-Content-Type-Options", "nosniff");

    const stream = bucket.openDownloadStream(document.fileId);

    stream.on("error", (error) => {
      console.error("Employer document download failed:", error);

      if (!res.headersSent) {
        res.status(500).json({
          success: false,
          message: "Unable to download document.",
        });
      } else {
        res.destroy(error);
      }
    });

    stream.pipe(res);
  } catch (error) {
    return handleRequestError(
      error,
      res,
      "Failed to download approved document."
    );
  }
};

// ADMIN: Revoke approved access
export const revokeDocumentAccess = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid request ID.",
      });
    }

    const request = await DocumentRequest.findById(id);

    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Document request not found.",
      });
    }

    request.status = "declined";
    request.accessTokenHash = "";
    request.accessTokenEncrypted = "";
    request.accessExpiresAt = null;
    request.adminNotes = "Access revoked by administrator.";
    request.reviewedBy = req.user._id;
    request.reviewedAt = new Date();

    await request.save();

    return res.status(200).json({
      success: true,
      message: "Document access revoked successfully.",
    });
  } catch (error) {
    return handleRequestError(
      error,
      res,
      "Failed to revoke document access."
    );
  }
};
