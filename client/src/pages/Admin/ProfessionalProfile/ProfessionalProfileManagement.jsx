
import { useEffect, useState } from "react";
import {
  FaIdCard,
  FaFileUpload,
  FaFileAlt,
  FaDownload,
  FaEdit,
  FaTrash,
  FaCheck,
  FaTimes,
  FaSync,
  FaEye,
  FaLock,
  FaGlobe,
  FaImage,
  FaEyeSlash,
} from "react-icons/fa";

import api from "../../../services/api";

const categories = [
  "CV",
  "Academic Certificate",
  "Professional Certificate",
  "Recommendation Letter",
  "Portfolio",
  "Other",
];

const MAX_FILE_SIZE = 10 * 1024 * 1024;

const allowedExtensions = [
  ".pdf",
  ".doc",
  ".docx",
  ".png",
  ".jpg",
  ".jpeg",
  ".webp",
];

const previewExtensions = [
  ".pdf",
  ".png",
  ".jpg",
  ".jpeg",
  ".webp",
];

function ProfessionalProfileManagement() {
  const [activeTab, setActiveTab] = useState("documents");
  const [documents, setDocuments] = useState([]);
  const [requests, setRequests] = useState([]);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [uploadForm, setUploadForm] = useState({
    title: "",
    description: "",
    category: "Other",
    isRequestable: true,
    document: null,
  });

  const [editingId, setEditingId] = useState(null);

  const [editForm, setEditForm] = useState({
    title: "",
    description: "",
    category: "Other",
    isRequestable: true,
    isActive: true,
  });

  // -----------------------------
  // Load documents
  // -----------------------------

  const loadDocuments = async () => {
    const response = await api.get(
      "/professional-documents/admin/all"
    );

    setDocuments(response.data?.documents || []);
  };

  // -----------------------------
  // Load employer requests
  // -----------------------------

  const loadRequests = async () => {
    const response = await api.get(
      "/document-requests/admin/all"
    );

    setRequests(response.data?.requests || []);
  };

  // -----------------------------
  // Load all information
  // -----------------------------

  const loadData = async () => {
    setLoading(true);
    setError("");

    try {
      await Promise.all([loadDocuments(), loadRequests()]);
    } catch (err) {
      console.error("Professional profile loading error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load professional profile information."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // -----------------------------
  // File validation
  // -----------------------------

  const validateFile = (file) => {
    if (!file) {
      return "Please select a document to upload.";
    }

    if (file.size === 0) {
      return "The selected file is empty.";
    }

    if (file.size > MAX_FILE_SIZE) {
      return "Document size must not exceed 10 MB.";
    }

    const extension = file.name
      .substring(file.name.lastIndexOf("."))
      .toLowerCase();

    if (!allowedExtensions.includes(extension)) {
      return "Unsupported file type. Select PDF, DOC, DOCX, PNG, JPG or WEBP.";
    }

    return null;
  };

  const validatePreviewFile = (file) => {
    if (!file) {
      return "Please select a preview file.";
    }

    if (file.size === 0) {
      return "The selected preview file is empty.";
    }

    if (file.size > MAX_FILE_SIZE) {
      return "Preview size must not exceed 10 MB.";
    }

    const extension = file.name
      .substring(file.name.lastIndexOf("."))
      .toLowerCase();

    if (!previewExtensions.includes(extension)) {
      return "Preview must be PDF, PNG, JPG, JPEG or WEBP.";
    }

    return null;
  };

  // -----------------------------
  // Upload form changes
  // -----------------------------

  const handleUploadChange = (e) => {
    const { name, value, type, checked, files } = e.target;

    if (type === "file") {
      const file = files?.[0] || null;

      setUploadForm((prev) => ({
        ...prev,
        document: file,
      }));

      setError("");
      setMessage("");
      return;
    }

    setUploadForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  // -----------------------------
  // Upload original document
  // -----------------------------

  const handleUpload = async (e) => {
    e.preventDefault();

    if (submitting) return;

    setSubmitting(true);
    setMessage("");
    setError("");

    try {
      const form = e.currentTarget;
      const fileInput = form.elements.namedItem("document");
      const selectedFile = fileInput?.files?.[0];
      const file = selectedFile || uploadForm.document;

      const validationError = validateFile(file);

      if (validationError) {
        throw new Error(validationError);
      }

      if (!uploadForm.title.trim()) {
        throw new Error("Please enter a document title.");
      }

      const formData = new FormData();

      formData.append("title", uploadForm.title.trim());
      formData.append(
        "description",
        uploadForm.description.trim()
      );
      formData.append("category", uploadForm.category);
      formData.append(
        "isRequestable",
        String(uploadForm.isRequestable)
      );
      formData.append("document", file, file.name);

      const response = await api.post(
        "/professional-documents/admin/upload",
        formData
      );

      setUploadForm({
        title: "",
        description: "",
        category: "Other",
        isRequestable: true,
        document: null,
      });

      form.reset();

      setMessage(
        response.data?.message ||
          "Document uploaded successfully."
      );

      await loadDocuments();
    } catch (err) {
      console.error("Professional document upload error:", err);

      setError(
        err.response?.data?.message ||
          err.message ||
          "Document upload failed."
      );
    } finally {
      setSubmitting(false);
    }
  };

  // -----------------------------
  // Edit document
  // -----------------------------

  const startEditing = (document) => {
    setEditingId(document._id);

    setEditForm({
      title: document.title || "",
      description: document.description || "",
      category: document.category || "Other",
      isRequestable: document.isRequestable ?? true,
      isActive: document.isActive ?? true,
    });
  };

  const handleEditChange = (e) => {
    const { name, value, type, checked } = e.target;

    setEditForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const saveEdit = async (id) => {
    if (!editForm.title.trim()) {
      setError("Document title is required.");
      return;
    }

    setSubmitting(true);
    setError("");
    setMessage("");

    try {
      await api.put(
        `/professional-documents/admin/${id}`,
        {
          ...editForm,
          title: editForm.title.trim(),
          description: editForm.description.trim(),
        }
      );

      setEditingId(null);
      setMessage("Document details updated successfully.");

      await loadDocuments();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to update document."
      );
    } finally {
      setSubmitting(false);
    }
  };

  // -----------------------------
  // Replace original document
  // -----------------------------

  const replaceDocument = async (id, file) => {
    if (!file) return;

    const validationError = validateFile(file);

    if (validationError) {
      setError(validationError);
      return;
    }

    const formData = new FormData();
    formData.append("document", file, file.name);

    setSubmitting(true);
    setError("");
    setMessage("");

    try {
      await api.put(
        `/professional-documents/admin/${id}/replace`,
        formData
      );

      setMessage("Document file replaced successfully.");
      await loadDocuments();
    } catch (err) {
      console.error("Document replacement error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to replace document."
      );
    } finally {
      setSubmitting(false);
    }
  };

  // -----------------------------
  // Upload or replace public preview
  // -----------------------------

  const uploadPreview = async (documentId, file) => {
    if (!file) return;

    const validationError = validatePreviewFile(file);

    if (validationError) {
      setError(validationError);
      return;
    }

    const formData = new FormData();

    formData.append("preview", file, file.name);

    // Preview is private by default until explicitly enabled.
    formData.append("isPreviewPublic", "false");

    setSubmitting(true);
    setError("");
    setMessage("");

    try {
      const response = await api.post(
        `/professional-documents/admin/${documentId}/preview`,
        formData
      );

      setMessage(
        response.data?.message ||
          "Preview uploaded successfully. It is currently private."
      );

      await loadDocuments();
    } catch (err) {
      console.error("Preview upload error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to upload preview."
      );
    } finally {
      setSubmitting(false);
    }
  };

  // -----------------------------
  // View preview
  // -----------------------------

  const viewPreview = async (document) => {
    if (!document.previewFileId) {
      setError("This document does not have a preview.");
      return;
    }

    setError("");
    setMessage("");

    // Open the tab immediately to avoid popup blockers.
    const previewWindow = window.open("", "_blank");

    try {
      const response = await api.get(
        `/professional-documents/${document._id}/preview`,
        {
          responseType: "blob",
        }
      );

      const blob = new Blob([response.data], {
        type:
          document.previewMimeType ||
          response.headers?.["content-type"] ||
          "application/octet-stream",
      });

      const url = window.URL.createObjectURL(blob);

      if (previewWindow) {
        previewWindow.location.href = url;
      } else {
        const link = window.document.createElement("a");
        link.href = url;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.click();
      }

      // Keep the object URL available while the preview is open.
      window.setTimeout(() => {
        window.URL.revokeObjectURL(url);
      }, 60000);
    } catch (err) {
      if (previewWindow) previewWindow.close();

      console.error("Preview viewing error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to open this preview."
      );
    }
  };

  // -----------------------------
  // Change preview visibility
  // -----------------------------

  const togglePreviewVisibility = async (document) => {
    if (!document.previewFileId) {
      setError("Upload a preview before making it public.");
      return;
    }

    const nextValue = !document.isPreviewPublic;

    const confirmed = window.confirm(
      nextValue
        ? `Make the preview for "${document.title}" publicly visible on your professional profile? Anyone who can access the preview may save or screenshot it.`
        : `Hide the public preview for "${document.title}"?`
    );

    if (!confirmed) return;

    setSubmitting(true);
    setError("");
    setMessage("");

    try {
      await api.put(
        `/professional-documents/admin/${document._id}`,
        {
          isPreviewPublic: nextValue,
        }
      );

      setMessage(
        nextValue
          ? "Preview is now publicly visible."
          : "Preview is now private."
      );

      await loadDocuments();
    } catch (err) {
      console.error("Preview visibility update error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to update preview visibility."
      );
    } finally {
      setSubmitting(false);
    }
  };

  // -----------------------------
  // Delete preview
  // -----------------------------

  const deletePreview = async (document) => {
    const confirmed = window.confirm(
      `Delete the preview for "${document.title}"? The original private document will remain stored.`
    );

    if (!confirmed) return;

    setSubmitting(true);
    setError("");
    setMessage("");

    try {
      const response = await api.delete(
        `/professional-documents/admin/${document._id}/preview`
      );

      setMessage(
        response.data?.message ||
          "Preview deleted. The original document remains available."
      );

      await loadDocuments();
    } catch (err) {
      console.error("Preview deletion error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to delete preview."
      );
    } finally {
      setSubmitting(false);
    }
  };

  // -----------------------------
  // Delete original document
  // -----------------------------

  const deleteDocument = async (document) => {
    const confirmed = window.confirm(
      `Delete "${document.title}" permanently? This also deletes its preview.`
    );

    if (!confirmed) return;

    setError("");
    setMessage("");

    try {
      await api.delete(
        `/professional-documents/admin/${document._id}`
      );

      setMessage("Document deleted successfully.");
      await loadDocuments();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to delete document."
      );
    }
  };

  // -----------------------------
  // Download original document
  // -----------------------------

  const downloadDocument = async (document) => {
    setError("");

    try {
      const response = await api.get(
        `/professional-documents/admin/${document._id}/download`,
        {
          responseType: "blob",
        }
      );

      const url = window.URL.createObjectURL(
        new Blob([response.data], {
          type: document.mimeType || "application/octet-stream",
        })
      );

      const link = window.document.createElement("a");

      link.href = url;
      link.download =
        document.originalName || document.title;

      window.document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(url);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to download document."
      );
    }
  };

  // -----------------------------
  // Review employer request
  // -----------------------------

  const reviewRequest = async (request, status) => {
    const adminNotes = window.prompt(
      status === "approved"
        ? "Optional note for this approval:"
        : "Reason for declining this request (optional):",
      ""
    );

    if (adminNotes === null) return;

    setSubmitting(true);
    setError("");
    setMessage("");

    try {
      const response = await api.patch(
        `/document-requests/admin/${request._id}/review`,
        {
          status,
          adminNotes,
        }
      );

      if (
        status === "approved" &&
        response.data?.accessLink
      ) {
        const accessLink = response.data.accessLink;

        try {
          await navigator.clipboard.writeText(accessLink);

          setMessage(
            "Request approved. Secure access link copied to clipboard."
          );
        } catch {
          window.prompt(
            "Request approved. Copy this secure access link:",
            accessLink
          );

          setMessage(
            "Request approved. Copy the access link from the prompt."
          );
        }
      } else {
        setMessage(
          status === "approved"
            ? "Employer request approved."
            : "Employer request declined."
        );
      }

      await loadRequests();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to review this request."
      );
    } finally {
      setSubmitting(false);
    }
  };

  // -----------------------------
  // Revoke employer access
  // -----------------------------

  const revokeRequest = async (request) => {
    const confirmed = window.confirm(
      "Revoke this employer's document access?"
    );

    if (!confirmed) return;

    setSubmitting(true);
    setError("");
    setMessage("");

    try {
      await api.patch(
        `/document-requests/admin/${request._id}/revoke`
      );

      setMessage("Employer document access revoked.");
      await loadRequests();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to revoke access."
      );
    } finally {
      setSubmitting(false);
    }
  };

  // -----------------------------
  // Helpers
  // -----------------------------

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const statusStyle = (status) => {
    const styles = {
      pending:
        "bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400",
      approved:
        "bg-green-100 text-green-700 dark:bg-green-950/40 dark:text-green-400",
      declined:
        "bg-red-100 text-red-700 dark:bg-red-950/40 dark:text-red-400",
      expired:
        "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300",
    };

    return styles[status] || styles.expired;
  };

  // -----------------------------
  // Render
  // -----------------------------

  return (
    <div className="space-y-8">
      {/* Page Header */}

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-blue-600 dark:text-blue-400">
            <FaIdCard />
            Administration
          </div>

          <h1 className="text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">
            Professional Profile
          </h1>

          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Manage employer documents, public previews and access requests.
          </p>
        </div>

        <button
          type="button"
          onClick={loadData}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <FaSync className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {/* Alerts */}

      {message && (
        <div className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700 dark:border-green-900 dark:bg-green-950/30 dark:text-green-400">
          {message}
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-400">
          {error}
        </div>
      )}

      {/* Summary Cards */}

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Stored Documents
            </p>
            <FaFileAlt className="text-xl text-blue-600" />
          </div>

          <p className="mt-3 text-3xl font-bold text-slate-900 dark:text-white">
            {documents.length}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Pending Requests
            </p>
            <FaEye className="text-xl text-amber-500" />
          </div>

          <p className="mt-3 text-3xl font-bold text-slate-900 dark:text-white">
            {requests.filter((item) => item.status === "pending").length}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Approved Requests
            </p>
            <FaLock className="text-xl text-green-600" />
          </div>

          <p className="mt-3 text-3xl font-bold text-slate-900 dark:text-white">
            {requests.filter((item) => item.status === "approved").length}
          </p>
        </div>
      </div>

      {/* Tabs */}

      <div className="flex flex-wrap gap-2 border-b border-slate-200 dark:border-slate-800">
        <button
          type="button"
          onClick={() => setActiveTab("documents")}
          className={`border-b-2 px-4 py-3 text-sm font-semibold transition ${
            activeTab === "documents"
              ? "border-blue-600 text-blue-600"
              : "border-transparent text-slate-500 hover:text-slate-900 dark:hover:text-white"
          }`}
        >
          <FaFileAlt className="mr-2 inline" />
          Documents
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("requests")}
          className={`border-b-2 px-4 py-3 text-sm font-semibold transition ${
            activeTab === "requests"
              ? "border-blue-600 text-blue-600"
              : "border-transparent text-slate-500 hover:text-slate-900 dark:hover:text-white"
          }`}
        >
          <FaEye className="mr-2 inline" />
          Employer Requests

          {requests.filter((item) => item.status === "pending").length > 0 && (
            <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-xs text-amber-700 dark:bg-amber-950/50 dark:text-amber-400">
              {requests.filter((item) => item.status === "pending").length}
            </span>
          )}
        </button>
      </div>

      {/* Main Content */}

      {loading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-slate-500 dark:border-slate-800 dark:bg-slate-900">
          Loading professional profile information...
        </div>
      ) : activeTab === "documents" ? (
        <div className="space-y-6">
          {/* Upload Form */}

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950/40 dark:text-blue-400">
                <FaFileUpload />
              </div>

              <div>
                <h2 className="font-bold text-slate-900 dark:text-white">
                  Upload a Document
                </h2>

                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Add a private original document for employer requests.
                </p>
              </div>
            </div>

            <form onSubmit={handleUpload} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
                    Document Title
                  </label>

                  <input
                    type="text"
                    name="title"
                    value={uploadForm.title}
                    onChange={handleUploadChange}
                    required
                    maxLength={150}
                    placeholder="e.g. Bachelor of Computer Science Certificate"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-blue-500 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
                    Category
                  </label>

                  <select
                    name="category"
                    value={uploadForm.category}
                    onChange={handleUploadChange}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  >
                    {categories.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
                  Description
                </label>

                <textarea
                  name="description"
                  value={uploadForm.description}
                  onChange={handleUploadChange}
                  rows={3}
                  maxLength={1000}
                  placeholder="Briefly describe this document..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
                  Select Original File
                </label>

                <input
                  type="file"
                  name="document"
                  onChange={handleUploadChange}
                  required
                  accept=".pdf,.doc,.docx,.png,.jpg,.jpeg,.webp"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600 file:mr-4 file:rounded-lg file:border-0 file:bg-blue-600 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300"
                />

                {uploadForm.document && (
                  <p className="mt-2 break-all text-sm font-medium text-blue-600 dark:text-blue-400">
                    Selected: {uploadForm.document.name}
                  </p>
                )}

                <p className="mt-2 text-xs text-slate-500">
                  PDF, DOC, DOCX, PNG, JPG or WEBP. Maximum 10 MB.
                </p>
              </div>

              <label className="flex items-center gap-3 text-sm text-slate-700 dark:text-slate-300">
                <input
                  type="checkbox"
                  name="isRequestable"
                  checked={uploadForm.isRequestable}
                  onChange={handleUploadChange}
                  className="h-4 w-4 rounded accent-blue-600"
                />

                Allow employers to request this document
              </label>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <FaFileUpload />
                {submitting ? "Uploading..." : "Upload Document"}
              </button>
            </form>
          </section>

          {/* Document List */}

          <section className="space-y-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Your Documents
              </h2>

              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Manage original files and separate employer-facing previews.
              </p>
            </div>

            {documents.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center dark:border-slate-700 dark:bg-slate-900">
                <FaFileAlt className="mx-auto mb-3 text-3xl text-slate-400" />

                <p className="font-semibold text-slate-700 dark:text-slate-200">
                  No documents uploaded yet
                </p>

                <p className="mt-1 text-sm text-slate-500">
                  Upload your first professional document above.
                </p>
              </div>
            ) : (
              documents.map((document) => (
                <div
                  key={document._id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
                >
                  {editingId === document._id ? (
                    <div className="space-y-4">
                      <h3 className="font-bold text-slate-900 dark:text-white">
                        Edit Document
                      </h3>

                      <div className="grid gap-4 sm:grid-cols-2">
                        <input
                          name="title"
                          value={editForm.title}
                          onChange={handleEditChange}
                          placeholder="Document title"
                          className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                        />

                        <select
                          name="category"
                          value={editForm.category}
                          onChange={handleEditChange}
                          className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                        >
                          {categories.map((category) => (
                            <option key={category} value={category}>
                              {category}
                            </option>
                          ))}
                        </select>
                      </div>

                      <textarea
                        name="description"
                        value={editForm.description}
                        onChange={handleEditChange}
                        rows={3}
                        placeholder="Description"
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                      />

                      <div className="flex flex-wrap gap-5">
                        <label className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                          <input
                            type="checkbox"
                            name="isRequestable"
                            checked={editForm.isRequestable}
                            onChange={handleEditChange}
                            className="accent-blue-600"
                          />
                          Employer can request
                        </label>

                        <label className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                          <input
                            type="checkbox"
                            name="isActive"
                            checked={editForm.isActive}
                            onChange={handleEditChange}
                            className="accent-blue-600"
                          />
                          Active
                        </label>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => saveEdit(document._id)}
                          disabled={submitting}
                          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                        >
                          Save Changes
                        </button>

                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 dark:border-slate-700 dark:text-slate-300"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-5">
                      {/* Original document details */}

                      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                        <div className="flex min-w-0 items-start gap-3">
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950/40 dark:text-blue-400">
                            <FaFileAlt />
                          </div>

                          <div className="min-w-0">
                            <h3 className="break-words font-bold text-slate-900 dark:text-white">
                              {document.title}
                            </h3>

                            <p className="mt-1 break-all text-xs text-slate-500">
                              {document.category} · {document.originalName}
                            </p>

                            {document.description && (
                              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                                {document.description}
                              </p>
                            )}

                            <div className="mt-2 flex flex-wrap gap-2">
                              <span
                                className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                                  document.isActive
                                    ? "bg-green-100 text-green-700 dark:bg-green-950/40 dark:text-green-400"
                                    : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400"
                                }`}
                              >
                                {document.isActive ? "Active" : "Inactive"}
                              </span>

                              <span
                                className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                                  document.isRequestable
                                    ? "bg-blue-100 text-blue-700 dark:bg-blue-950/40 dark:text-blue-400"
                                    : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400"
                                }`}
                              >
                                {document.isRequestable
                                  ? "Requestable"
                                  : "Not requestable"}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => downloadDocument(document)}
                            title="Download original"
                            className="rounded-lg border border-slate-200 p-2.5 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                          >
                            <FaDownload />
                          </button>

                          <button
                            type="button"
                            onClick={() => startEditing(document)}
                            title="Edit details"
                            className="rounded-lg border border-slate-200 p-2.5 text-blue-600 hover:bg-blue-50 dark:border-slate-700 dark:hover:bg-blue-950/30"
                          >
                            <FaEdit />
                          </button>

                          <label
                            title="Replace original file"
                            className="cursor-pointer rounded-lg border border-slate-200 p-2.5 text-amber-600 hover:bg-amber-50 dark:border-slate-700 dark:hover:bg-amber-950/30"
                          >
                            <FaSync />

                            <input
                              type="file"
                              accept=".pdf,.doc,.docx,.png,.jpg,.jpeg,.webp"
                              className="hidden"
                              disabled={submitting}
                              onChange={(e) => {
                                const file = e.target.files?.[0];

                                if (file) {
                                  replaceDocument(document._id, file);
                                }

                                e.target.value = "";
                              }}
                            />
                          </label>

                          <button
                            type="button"
                            onClick={() => deleteDocument(document)}
                            title="Delete document"
                            disabled={submitting}
                            className="rounded-lg border border-red-200 p-2.5 text-red-600 hover:bg-red-50 disabled:opacity-50 dark:border-red-900 dark:hover:bg-red-950/30"
                          >
                            <FaTrash />
                          </button>
                        </div>
                      </div>

                      {/* Separate public preview management */}

                      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-950">
                        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                          <div className="flex items-start gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-purple-100 text-purple-600 dark:bg-purple-950/40 dark:text-purple-400">
                              <FaImage />
                            </div>

                            <div>
                              <h4 className="font-semibold text-slate-900 dark:text-white">
                                Employer Preview
                              </h4>

                              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                A separate redacted or limited version displayed on your public profile.
                              </p>

                              {document.previewFileId ? (
                                <p className="mt-2 break-all text-xs font-medium text-slate-700 dark:text-slate-300">
                                  {document.previewOriginalName || "Preview uploaded"}
                                </p>
                              ) : (
                                <p className="mt-2 text-xs text-amber-600 dark:text-amber-400">
                                  No preview uploaded.
                                </p>
                              )}
                            </div>
                          </div>

                          {document.previewFileId && (
                            <span
                              className={`w-fit rounded-full px-2.5 py-1 text-xs font-semibold ${
                                document.isPreviewPublic
                                  ? "bg-green-100 text-green-700 dark:bg-green-950/40 dark:text-green-400"
                                  : "bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                              }`}
                            >
                              {document.isPreviewPublic
                                ? "Public"
                                : "Private"}
                            </span>
                          )}
                        </div>

                        <div className="mt-4 flex flex-wrap gap-2">
                          <label
                            className={`inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 ${
                              submitting ? "pointer-events-none opacity-50" : ""
                            }`}
                          >
                            <FaFileUpload />
                            {document.previewFileId
                              ? "Replace Preview"
                              : "Upload Preview"}

                            <input
                              type="file"
                              accept=".pdf,.png,.jpg,.jpeg,.webp"
                              className="hidden"
                              disabled={submitting}
                              onChange={(e) => {
                                const file = e.target.files?.[0];

                                if (file) {
                                  uploadPreview(document._id, file);
                                }

                                e.target.value = "";
                              }}
                            />
                          </label>

                          {document.previewFileId && (
                            <>
                              <button
                                type="button"
                                onClick={() => viewPreview(document)}
                                disabled={submitting}
                                className="inline-flex items-center gap-2 rounded-lg border border-blue-200 bg-white px-3 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-50 disabled:opacity-50 dark:border-blue-900 dark:bg-slate-900 dark:text-blue-400 dark:hover:bg-blue-950/30"
                              >
                                <FaEye />
                                View Preview
                              </button>

                              <button
                                type="button"
                                onClick={() =>
                                  togglePreviewVisibility(document)
                                }
                                disabled={submitting || !document.isActive}
                                title={
                                  !document.isActive
                                    ? "Activate the document before publishing its preview"
                                    : ""
                                }
                                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                              >
                                {document.isPreviewPublic ? (
                                  <>
                                    <FaEyeSlash />
                                    Make Private
                                  </>
                                ) : (
                                  <>
                                    <FaGlobe />
                                    Make Public
                                  </>
                                )}
                              </button>

                              <button
                                type="button"
                                onClick={() => deletePreview(document)}
                                disabled={submitting}
                                className="inline-flex items-center gap-2 rounded-lg border border-red-200 bg-white px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50 dark:border-red-900 dark:bg-slate-900 dark:hover:bg-red-950/30"
                              >
                                <FaTrash />
                                Delete Preview
                              </button>
                            </>
                          )}
                        </div>

                        <p className="mt-3 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                          Only publish a preview version that you are comfortable making publicly accessible. Public previews can be saved or screenshotted. Your original document remains separately stored.
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              ))
            )}
          </section>
        </div>
      ) : (
        /* Employer Requests */

        <section className="space-y-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Employer Document Requests
            </h2>

            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Review requests before granting access to private documents.
            </p>
          </div>

          {requests.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center dark:border-slate-700 dark:bg-slate-900">
              <FaEye className="mx-auto mb-3 text-3xl text-slate-400" />

              <p className="font-semibold text-slate-700 dark:text-slate-200">
                No employer requests yet
              </p>

              <p className="mt-1 text-sm text-slate-500">
                New requests will appear here.
              </p>
            </div>
          ) : (
            requests.map((request) => (
              <div
                key={request._id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                  <div>
                    <h3 className="font-bold text-slate-900 dark:text-white">
                      {request.employerName}
                    </h3>

                    <p className="text-sm text-slate-500">
                      {request.organization}
                    </p>

                    <p className="mt-1 text-sm text-blue-600 dark:text-blue-400">
                      {request.email}
                    </p>

                    {request.phone && (
                      <p className="mt-1 text-sm text-slate-500">
                        {request.phone}
                      </p>
                    )}
                  </div>

                  <span
                    className={`w-fit rounded-full px-3 py-1 text-xs font-semibold capitalize ${statusStyle(
                      request.status
                    )}`}
                  >
                    {request.status}
                  </span>
                </div>

                <div className="mt-4 rounded-xl bg-slate-50 p-4 dark:bg-slate-950">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Purpose of request
                  </p>

                  <p className="mt-2 whitespace-pre-wrap text-sm text-slate-700 dark:text-slate-300">
                    {request.purpose}
                  </p>
                </div>

                <div className="mt-4">
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Requested documents
                  </p>

                  <div className="flex flex-wrap gap-2">
                    {(request.requestedDocuments || []).map(
                      (document, index) => (
                        <span
                          key={document._id || index}
                          className="rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-600 dark:border-slate-700 dark:text-slate-300"
                        >
                          {document.title || "Requested document"}
                        </span>
                      )
                    )}
                  </div>
                </div>

                <p className="mt-4 text-xs text-slate-500">
                  Submitted: {formatDate(request.createdAt)}
                </p>

                {request.adminNotes && (
                  <p className="mt-2 text-sm text-slate-500">
                    Admin note: {request.adminNotes}
                  </p>
                )}

                <div className="mt-4 flex flex-wrap gap-2">
                  {request.status === "pending" && (
                    <>
                      <button
                        type="button"
                        disabled={submitting}
                        onClick={() =>
                          reviewRequest(request, "approved")
                        }
                        className="inline-flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-50"
                      >
                        <FaCheck />
                        Approve Request
                      </button>

                      <button
                        type="button"
                        disabled={submitting}
                        onClick={() =>
                          reviewRequest(request, "declined")
                        }
                        className="inline-flex items-center gap-2 rounded-lg border border-red-200 px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50 dark:border-red-900 dark:hover:bg-red-950/30"
                      >
                        <FaTimes />
                        Decline
                      </button>
                    </>
                  )}

                  {request.status === "approved" && (
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => revokeRequest(request)}
                      className="inline-flex items-center gap-2 rounded-lg border border-red-200 px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50 dark:border-red-900 dark:hover:bg-red-950/30"
                    >
                      <FaLock />
                      Revoke Access
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </section>
      )}
    </div>
  );
}

export default ProfessionalProfileManagement;
