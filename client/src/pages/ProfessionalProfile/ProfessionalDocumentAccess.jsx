
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import {
  FaFilePdf,
  FaFileAlt,
  FaDownload,
  FaShieldAlt,
  FaClock,
  FaExclamationCircle,
  FaCheckCircle,
} from "react-icons/fa";

import api from "../../services/api";

function ProfessionalDocumentAccess() {
  const { token } = useParams();

  const [documents, setDocuments] = useState([]);
  const [employerName, setEmployerName] = useState("");
  const [organization, setOrganization] = useState("");
  const [expiresAt, setExpiresAt] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [downloading, setDownloading] = useState("");

  useEffect(() => {
    const verifyAccess = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get(
          `/document-requests/access/${token}`
        );

        setDocuments(response.data.documents || []);
        setEmployerName(response.data.employerName || "");
        setOrganization(response.data.organization || "");
        setExpiresAt(response.data.expiresAt || null);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "This document access link is invalid or has expired."
        );
      } finally {
        setLoading(false);
      }
    };

    if (token) {
      verifyAccess();
    } else {
      setError("Invalid document access link.");
      setLoading(false);
    }
  }, [token]);

  const handleDownload = async (document) => {
    try {
      setDownloading(document._id);

      const response = await api.get(
        `/document-requests/access/${token}/download/${document._id}`,
        {
          responseType: "blob",
        }
      );

      const blob = new Blob([response.data], {
        type: document.mimeType || "application/octet-stream",
      });

      const downloadUrl = window.URL.createObjectURL(blob);
      const link = window.document.createElement("a");

      link.href = downloadUrl;
      link.download = document.originalName || document.title || "document";

      window.document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(downloadUrl);
    } catch (err) {
      setError(
        "Unable to download this document. The access link may have expired or been revoked."
      );
    } finally {
      setDownloading("");
    }
  };

  const formatDate = (date) => {
    if (!date) return "Not available";

    return new Date(date).toLocaleString("en-KE", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center px-4">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-600 dark:text-gray-300">
            Verifying your document access...
          </p>
        </div>
      </div>
    );
  }

  if (error && documents.length === 0) {
    return (
      <section className="min-h-[70vh] flex items-center justify-center px-4 py-16">
        <div className="max-w-lg w-full bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-2xl shadow-lg p-8 text-center">
          <FaExclamationCircle className="text-red-500 text-5xl mx-auto mb-5" />

          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">
            Document Access Unavailable
          </h1>

          <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
            {error}
          </p>

          <p className="text-sm text-gray-500 dark:text-gray-400 mt-5">
            Please contact the document owner if you believe this link should
            still be active.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="min-h-screen bg-gray-50 dark:bg-gray-950 px-4 py-12">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-2xl shadow-lg overflow-hidden">
          <div className="bg-gradient-to-r from-blue-700 to-indigo-700 p-6 sm:p-8 text-white">
            <div className="flex items-center gap-3 mb-4">
              <FaShieldAlt className="text-3xl" />
              <span className="text-sm font-semibold uppercase tracking-wider">
                BONETECH Secure Document Access
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold mb-2">
              Approved Professional Documents
            </h1>

            <p className="text-blue-100">
              You have been granted temporary access to the documents listed
              below.
            </p>
          </div>

          <div className="p-6 sm:p-8">
            <div className="grid sm:grid-cols-2 gap-4 mb-8">
              <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4">
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">
                  Access granted to
                </p>
                <p className="font-semibold text-gray-900 dark:text-white">
                  {employerName}
                </p>
                {organization && (
                  <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
                    {organization}
                  </p>
                )}
              </div>

              <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4">
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-1 flex items-center gap-2">
                  <FaClock />
                  Access expires
                </p>
                <p className="font-semibold text-gray-900 dark:text-white">
                  {formatDate(expiresAt)}
                </p>
              </div>
            </div>

            {error && (
              <div className="mb-6 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 p-4 text-sm text-red-700 dark:text-red-300">
                {error}
              </div>
            )}

            <div className="flex items-center justify-between gap-3 mb-5">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                Available Documents
              </h2>

              <span className="text-sm text-gray-500 dark:text-gray-400">
                {documents.length} document(s)
              </span>
            </div>

            <div className="space-y-4">
              {documents.map((document) => (
                <div
                  key={document._id}
                  className="border border-gray-200 dark:border-gray-700 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                      {document.mimeType === "application/pdf" ? (
                        <FaFilePdf className="text-2xl" />
                      ) : (
                        <FaFileAlt className="text-2xl" />
                      )}
                    </div>

                    <div>
                      <h3 className="font-semibold text-gray-900 dark:text-white">
                        {document.title}
                      </h3>

                      {document.category && (
                        <p className="text-sm text-blue-600 dark:text-blue-400 mt-1">
                          {document.category}
                        </p>
                      )}

                      {document.description && (
                        <p className="text-sm text-gray-600 dark:text-gray-300 mt-2">
                          {document.description}
                        </p>
                      )}

                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                        {document.originalName}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleDownload(document)}
                    disabled={downloading === document._id}
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold transition whitespace-nowrap"
                  >
                    <FaDownload />
                    {downloading === document._id
                      ? "Preparing..."
                      : "Download"}
                  </button>
                </div>
              ))}
            </div>

            <div className="mt-8 p-4 rounded-xl bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800">
              <div className="flex items-start gap-3">
                <FaCheckCircle className="text-green-600 dark:text-green-400 mt-1 shrink-0" />
                <div>
                  <p className="font-semibold text-green-800 dark:text-green-300">
                    Access verified successfully
                  </p>
                  <p className="text-sm text-green-700 dark:text-green-400 mt-1">
                    This private access link is temporary and may be revoked
                    by the document owner before its expiry date.
                  </p>
                </div>
              </div>
            </div>

            <p className="text-center text-xs text-gray-500 dark:text-gray-400 mt-8">
              BONETECH — Innovate • Develop • Transform
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

export default ProfessionalDocumentAccess;
