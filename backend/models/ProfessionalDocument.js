
import mongoose from "mongoose";

const professionalDocumentSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Document title is required"],
      trim: true,
      maxlength: 150,
    },

    description: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: "",
    },

    category: {
      type: String,
      enum: [
        "CV",
        "Academic Certificate",
        "Professional Certificate",
        "Recommendation Letter",
        "Portfolio",
        "Other",
      ],
      default: "Other",
    },

    // Private original document
    fileId: {
      type: mongoose.Schema.Types.ObjectId,
      required: [true, "Document file reference is required"],
      index: true,
    },

    originalName: {
      type: String,
      required: [true, "Original filename is required"],
      trim: true,
      maxlength: 255,
    },

    mimeType: {
      type: String,
      required: [true, "File type is required"],
      trim: true,
    },

    fileSize: {
      type: Number,
      required: [true, "File size is required"],
      min: 1,
    },

    // Separate redacted public preview
    previewFileId: {
      type: mongoose.Schema.Types.ObjectId,
      default: null,
    },

    previewOriginalName: {
      type: String,
      trim: true,
      maxlength: 255,
      default: "",
    },

    previewMimeType: {
      type: String,
      enum: [
        "application/pdf",
        "image/png",
        "image/jpeg",
        "image/webp",
        null,
      ],
      default: null,
    },

    previewFileSize: {
      type: Number,
      default: 0,
      min: 0,
    },

    isPreviewPublic: {
      type: Boolean,
      default: false,
    },

    // Controls whether employers can request the private original
    isRequestable: {
      type: Boolean,
      default: true,
    },

    isActive: {
      type: Boolean,
      default: true,
    },

    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

professionalDocumentSchema.index({
  isActive: 1,
  isRequestable: 1,
  category: 1,
});

professionalDocumentSchema.index({
  isActive: 1,
  isPreviewPublic: 1,
});

const ProfessionalDocument =
  mongoose.models.ProfessionalDocument ||
  mongoose.model("ProfessionalDocument", professionalDocumentSchema);

export default ProfessionalDocument;
