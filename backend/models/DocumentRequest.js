
import mongoose from "mongoose";

const documentRequestSchema = new mongoose.Schema(
  {
    requesterUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
      index: true,
    },

    employerName: {
      type: String,
      required: [true, "Employer name is required"],
      trim: true,
      maxlength: 100,
    },

    organization: {
      type: String,
      required: [true, "Organization name is required"],
      trim: true,
      maxlength: 150,
    },

    email: {
      type: String,
      required: [true, "Work email is required"],
      lowercase: true,
      trim: true,
      maxlength: 254,
      match: [
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        "Please provide a valid email address",
      ],
    },

    phone: {
      type: String,
      trim: true,
      default: "",
      maxlength: 30,
    },

    requestedDocuments: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "ProfessionalDocument",
        required: true,
      },
    ],

    purpose: {
      type: String,
      trim: true,
      default: "",
      maxlength: 1500,
    },

    status: {
      type: String,
      enum: ["pending", "approved", "declined", "expired"],
      default: "pending",
      index: true,
    },

    adminNotes: {
      type: String,
      trim: true,
      default: "",
      maxlength: 1000,
    },

    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    reviewedAt: {
      type: Date,
      default: null,
    },

    accessTokenHash: {
      type: String,
      default: "",
      select: false,
    },

    // Encrypted token used to reconstruct the employer's access link.
    accessTokenEncrypted: {
      type: String,
      default: "",
      select: false,
    },

    accessExpiresAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

documentRequestSchema.index({ status: 1, createdAt: -1 });
documentRequestSchema.index({ email: 1, createdAt: -1 });
documentRequestSchema.index({ requesterUser: 1, createdAt: -1 });

const DocumentRequest =
  mongoose.models.DocumentRequest ||
  mongoose.model("DocumentRequest", documentRequestSchema);

export default DocumentRequest;
