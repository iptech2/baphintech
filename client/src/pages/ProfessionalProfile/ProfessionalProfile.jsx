
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  FaBriefcase,
  FaGraduationCap,
  FaCode,
  FaEnvelope,
  FaFileAlt,
  FaWhatsapp,
  FaCopy,
  FaCheck,
  FaLock,
  FaEye,
  FaFilePdf,
  FaImage,
  FaSync,
  FaTimes,
} from "react-icons/fa";

import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";

const ProfessionalProfile = () => {
  const [copied, setCopied] = useState(false);

  const profile = {
    name: "Baphin Kipkorir Koskey",
    title: "Computer Science Graduate | Software Developer | ICT Support",
    location: "Kenya",
    summary:
      "Computer Science graduate with practical experience in software development, web technologies, ICT support, networking and technical troubleshooting. Interested in building reliable digital solutions and supporting technology-driven organizations.",
    email: "koskeybaphin1@gmail.com",
    phone: "+254715596712",
    education: {
      qualification: "Bachelor of Science in Computer Science",
      institution: "University of Eldoret",
      year: "November 2024",
      classification: "Second Class Lower",
    },
    experience: [
      {
        role: "Surveyor",
        organization: "Padaa Enterprise",
        period: "April 2026 – Present",
      },
      {
        role: "CCTV Control Assistant",
        organization: "Pavilion Resort, Bomet",
        period: "January 2025 – February 2026",
      },
      {
        role: "ICT Industrial Attachment",
        organization: "County Government of Bomet",
        period: "Industrial Attachment",
      },
      {
        role: "ICT Attachment",
        organization: "EldoHub",
        period: "Industrial Attachment",
      },
      {
        role: "Freelance Software Developer",
        organization: "Independent",
        period: "January 2023 – Present",
      },
    ],
    skills: [
      "Java",
      "Spring Boot",
      "JavaScript",
      "React",
      "Next.js",
      "Node.js",
      "Python",
      "PHP",
      "Laravel",
      "MongoDB",
      "PostgreSQL",
      "MySQL",
      "ICT Support",
      "Networking",
      "Troubleshooting",
      "Website Maintenance",
    ],
    certificates: [
      "Safaricom WIT Web Development Bootcamp Certificate",
      "Ignite Program Cohort 2 – Data Protection Certification",
    ],
  };

  const shareUrl = window.location.href;

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("Copy your professional profile link:", shareUrl);
    }
  };

  const shareMessage = encodeURIComponent(
    "View my professional profile and experience:"
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 dark:bg-slate-950 dark:text-slate-100">
      {/* Hero */}
      <section className="relative overflow-hidden bg-slate-950 px-6 py-24 text-white">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(37,99,235,0.25),transparent_45%)]" />

        <div className="relative mx-auto max-w-7xl">
          <motion.div
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-4xl"
          >
            <span className="mb-5 inline-block rounded-full border border-blue-400/30 bg-blue-500/10 px-4 py-2 text-sm font-semibold text-blue-300">
              Professional Profile
            </span>

            <h1 className="text-4xl font-extrabold leading-tight md:text-6xl">
              {profile.name}
            </h1>

            <h2 className="mt-5 text-xl font-semibold text-blue-400 md:text-2xl">
              {profile.title}
            </h2>

            <p className="mt-3 text-slate-400">{profile.location}</p>

            <p className="mt-7 max-w-3xl text-lg leading-8 text-slate-300">
              {profile.summary}
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              <a
                href={`mailto:${profile.email}`}
                className="rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white transition hover:bg-blue-700"
              >
                <FaEnvelope className="mr-2 inline" />
                Contact Me
              </a>

              <a
                href={`https://wa.me/${profile.phone.replace("+", "")}?text=${shareMessage}%20${encodeURIComponent(shareUrl)}`}
                target="_blank"
                rel="noreferrer"
                className="rounded-xl border border-slate-600 px-6 py-3 font-semibold transition hover:bg-slate-800"
              >
                <FaWhatsapp className="mr-2 inline" />
                WhatsApp
              </a>

              <button
                onClick={copyLink}
                className="rounded-xl border border-slate-600 px-6 py-3 font-semibold transition hover:bg-slate-800"
              >
                {copied ? (
                  <>
                    <FaCheck className="mr-2 inline" />
                    Copied
                  </>
                ) : (
                  <>
                    <FaCopy className="mr-2 inline" />
                    Copy Profile Link
                  </>
                )}
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      <main className="mx-auto max-w-7xl space-y-20 px-6 py-20">
        {/* Professional Summary */}
        <section>
          <SectionHeading
            icon={<FaBriefcase />}
            title="Professional Summary"
          />

          <div className="rounded-3xl border border-slate-200 bg-white p-8 leading-8 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            {profile.summary}
          </div>
        </section>

        {/* Education */}
        <section>
          <SectionHeading icon={<FaGraduationCap />} title="Education" />

          <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <h3 className="text-xl font-bold">
              {profile.education.qualification}
            </h3>

            <p className="mt-2 text-blue-600 dark:text-blue-400">
              {profile.education.institution}
            </p>

            <p className="mt-2 text-slate-500">
              {profile.education.year} · {profile.education.classification}
            </p>
          </div>
        </section>

        {/* Experience */}
        <section>
          <SectionHeading icon={<FaBriefcase />} title="Experience" />

          <div className="grid gap-5 md:grid-cols-2">
            {profile.experience.map((item, index) => (
              <div
                key={index}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900"
              >
                <h3 className="text-lg font-bold">{item.role}</h3>

                <p className="mt-2 text-blue-600 dark:text-blue-400">
                  {item.organization}
                </p>

                <p className="mt-2 text-sm text-slate-500">
                  {item.period}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Skills */}
        <section>
          <SectionHeading icon={<FaCode />} title="Technical Skills" />

          <div className="flex flex-wrap gap-3">
            {profile.skills.map((skill) => (
              <span
                key={skill}
                className="rounded-xl border border-blue-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
              >
                {skill}
              </span>
            ))}
          </div>
        </section>

        {/* Certificates */}
        <section>
          <SectionHeading
            icon={<FaGraduationCap />}
            title="Certifications and Training"
          />

          <div className="grid gap-4 md:grid-cols-2">
            {profile.certificates.map((certificate) => (
              <div
                key={certificate}
                className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
              >
                <FaFileAlt className="mb-4 text-2xl text-blue-600" />
                <p className="font-semibold">{certificate}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Employer Resources */}
        <section>
          <div className="rounded-3xl bg-slate-950 p-8 text-white md:p-12">
            <div className="max-w-3xl">
              <span className="text-sm font-semibold uppercase tracking-wider text-blue-400">
                Employer Resources
              </span>

              <h2 className="mt-4 text-3xl font-bold">
                Professional Documents
              </h2>

              <p className="mt-4 leading-7 text-slate-300">
                Employers and recruiters can view published document
                previews before requesting access to the original files.
                Original documents remain private and requests are reviewed
                before access is granted.
              </p>

              <button
                onClick={() =>
                  document
                    .getElementById("available-documents")
                    ?.scrollIntoView({ behavior: "smooth" })
                }
                className="mt-7 rounded-xl bg-blue-600 px-7 py-3 font-semibold transition hover:bg-blue-700"
              >
                <FaEye className="mr-2 inline" />
                Explore Available Documents
              </button>
            </div>
          </div>
        </section>

        <DocumentRequestSection />
      </main>

      <footer className="border-t border-slate-200 bg-white px-6 py-8 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900">
        © {new Date().getFullYear()} BONETECH. All rights reserved.
      </footer>
    </div>
  );
};

const SectionHeading = ({ icon, title }) => (
  <div className="mb-7 flex items-center gap-3">
    <span className="text-2xl text-blue-600 dark:text-blue-400">
      {icon}
    </span>

    <h2 className="text-2xl font-bold md:text-3xl">{title}</h2>
  </div>
);

const DocumentRequestSection = () => {
  const { user, isAuthenticated, loading: authLoading } = useAuth();

  const [documents, setDocuments] = useState([]);
  const [selected, setSelected] = useState([]);

  const [form, setForm] = useState({
    employerName: "",
    organization: "",
    email: "",
    phone: "",
    purpose: "",
  });

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState(null);
  const [accountPrefilled, setAccountPrefilled] = useState(false);

  // Employer's own requests
  const [myRequests, setMyRequests] = useState([]);
  const [myRequestsLoading, setMyRequestsLoading] = useState(false);
  const [myRequestsError, setMyRequestsError] = useState("");
  const [refreshingRequests, setRefreshingRequests] = useState(false);

  // Preview viewer state
  const [preview, setPreview] = useState(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewError, setPreviewError] = useState("");

  const requestableDocuments = documents.filter(
    (item) => item.isRequestable !== false
  );

  // Automatically fill contact details after authentication is restored.
  useEffect(() => {
    if (authLoading) return;

    if (!isAuthenticated || !user) {
      setForm((previous) => ({
        ...previous,
        employerName: "",
        email: "",
        phone: "",
      }));

      setAccountPrefilled(false);
      return;
    }

    const fullName =
      user.name ||
      user.fullName ||
      [user.firstName, user.lastName].filter(Boolean).join(" ");

    const email = user.email || "";
    const phone = user.phone || user.phoneNumber || "";

    setForm((previous) => ({
      ...previous,
      employerName: fullName || previous.employerName,
      email: email || previous.email,
      phone: phone || previous.phone,
    }));

    setAccountPrefilled(Boolean(fullName || email || phone));
  }, [user, isAuthenticated, authLoading]);

  // Load public document catalogue.
  useEffect(() => {
    let active = true;

    const loadDocuments = async () => {
      setLoading(true);
      setLoadError("");

      try {
        const response = await api.get("/professional-documents");

        if (active) {
          setDocuments(response.data?.documents || []);
        }
      } catch (error) {
        console.error(
          "Unable to load professional documents:",
          error.response?.data || error.message
        );

        if (active) {
          setLoadError(
            error.response?.data?.message ||
              "Unable to load available documents. Please try again later."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadDocuments();

    return () => {
      active = false;
    };
  }, []);

  // Load requests belonging only to the authenticated employer.
  const loadMyRequests = async (showLoading = true) => {
    if (!isAuthenticated || !user) {
      setMyRequests([]);
      return;
    }

    if (showLoading) {
      setMyRequestsLoading(true);
    }

    setMyRequestsError("");

    try {
      const response = await api.get("/document-requests/my-requests");

      setMyRequests(response.data?.requests || []);
    } catch (error) {
      console.error(
        "Unable to load your document requests:",
        error.response?.data || error.message
      );

      setMyRequestsError(
        error.response?.data?.message ||
          "Unable to load your document requests. Please try again."
      );
    } finally {
      setMyRequestsLoading(false);
      setRefreshingRequests(false);
    }
  };

  useEffect(() => {
    if (authLoading) return;

    if (isAuthenticated && user) {
      loadMyRequests();
    } else {
      setMyRequests([]);
      setMyRequestsError("");
      setMyRequestsLoading(false);
    }
    // Authentication identity determines which requests are loaded.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated, authLoading, user?._id]);

  const refreshMyRequests = () => {
    setRefreshingRequests(true);
    loadMyRequests(false);
  };

  // Release the temporary preview URL when the viewer closes or changes.
  useEffect(() => {
    return () => {
      if (preview?.url) {
        URL.revokeObjectURL(preview.url);
      }
    };
  }, [preview]);

  const updateField = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const toggleDocument = (id) => {
    setSelected((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id]
    );
  };

  const closePreview = () => {
    setPreview(null);
    setPreviewError("");
  };

  const viewPreview = async (item) => {
    if (!item.isPreviewPublic) {
      setPreviewError("This preview is not publicly available.");
      return;
    }

    setPreviewLoading(true);
    setPreviewError("");
    setPreview(null);

    try {
      const response = await api.get(
        `/professional-documents/${item._id}/preview`,
        { responseType: "blob" }
      );

      const contentType =
        response.data.type || item.previewMimeType || "";

      const url = URL.createObjectURL(
        new Blob([response.data], { type: contentType })
      );

      setPreview({
        url,
        title: item.title,
        mimeType: contentType,
      });
    } catch (error) {
      console.error(
        "Unable to load document preview:",
        error.response?.data || error.message
      );

      setPreviewError(
        "Unable to open this preview. It may have been removed or made private."
      );
    } finally {
      setPreviewLoading(false);
    }
  };

  const submitRequest = async (event) => {
    event.preventDefault();

    if (selected.length === 0) {
      setMessage({
        type: "error",
        text: "Please select at least one requestable document.",
      });
      return;
    }

    setSubmitting(true);
    setMessage(null);

    try {
      const response = await api.post("/document-requests", {
        ...form,
        requestedDocuments: selected,
      });

      setMessage({
        type: "success",
        text:
          response.data?.message ||
          "Your document request has been submitted successfully.",
      });

      setForm((previous) => ({
        ...previous,
        organization: "",
        purpose: "",
        employerName: isAuthenticated ? previous.employerName : "",
        email: isAuthenticated ? previous.email : "",
        phone: isAuthenticated ? previous.phone : "",
      }));

      setSelected([]);

      // Refresh the employer's request list after submission.
      if (isAuthenticated) {
        await loadMyRequests(false);
      }
    } catch (error) {
      setMessage({
        type: "error",
        text:
          error.response?.data?.message ||
          "Unable to submit your request. Please try again.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const getRequestStatus = (request) => {
    const status = request.effectiveStatus || request.status || "pending";

    const styles = {
      pending:
        "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300",
      approved:
        "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
      declined:
        "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
      expired:
        "bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200",
    };

    return {
      value: status,
      className: styles[status] || styles.pending,
    };
  };

  const formatDate = (date) => {
    if (!date) return "Not available";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Not available";
    }

    return parsedDate.toLocaleString();
  };

  return (
    <>
      {/* My Document Requests - authenticated employers only */}
      {isAuthenticated && (
        <section id="my-document-requests" className="scroll-mt-24">
          <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
            <SectionHeading
              icon={<FaFileAlt />}
              title="My Document Requests"
            />

            <button
              type="button"
              onClick={refreshMyRequests}
              disabled={myRequestsLoading || refreshingRequests}
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold transition hover:bg-slate-100 disabled:opacity-50 dark:border-slate-700 dark:hover:bg-slate-800"
            >
              <FaSync
                className={`mr-2 inline ${
                  myRequestsLoading || refreshingRequests
                    ? "animate-spin"
                    : ""
                }`}
              />
              Refresh
            </button>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 md:p-8">
            <p className="mb-6 text-sm leading-6 text-slate-500 dark:text-slate-400">
              View the status of document requests submitted using your
              account. Approved requests include a private access link.
            </p>

            {myRequestsLoading ? (
              <div className="py-8 text-center">
                <FaSync className="mx-auto mb-3 animate-spin text-2xl text-blue-600" />
                <p className="text-sm text-slate-500">
                  Loading your document requests...
                </p>
              </div>
            ) : myRequestsError ? (
              <div className="rounded-xl bg-red-50 p-4 text-sm text-red-700 dark:bg-red-950/20 dark:text-red-300">
                {myRequestsError}
                <button
                  type="button"
                  onClick={() => loadMyRequests()}
                  className="ml-2 font-bold underline"
                >
                  Try again
                </button>
              </div>
            ) : myRequests.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center dark:border-slate-700">
                <FaFileAlt className="mx-auto mb-3 text-3xl text-slate-400" />
                <h3 className="font-bold">
                  You have no document requests yet
                </h3>
                <p className="mt-2 text-sm text-slate-500">
                  Requests you submit while logged in will appear here.
                </p>
              </div>
            ) : (
              <div className="space-y-5">
                {myRequests.map((request) => {
                  const status = getRequestStatus(request);
                  const requestedDocuments =
                    request.requestedDocuments || [];

                  return (
                    <div
                      key={request._id}
                      className="rounded-2xl border border-slate-200 p-5 dark:border-slate-700"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <h3 className="text-lg font-bold">
                            {request.organization || "Document request"}
                          </h3>

                          <p className="mt-1 text-sm text-slate-500">
                            Submitted {formatDate(request.createdAt)}
                          </p>
                        </div>

                        <span
                          className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${status.className}`}
                        >
                          {status.value}
                        </span>
                      </div>

                      <div className="mt-5">
                        <p className="text-sm font-semibold">
                          Requested documents
                        </p>

                        {requestedDocuments.length > 0 ? (
                          <ul className="mt-2 space-y-1 text-sm text-slate-600 dark:text-slate-400">
                            {requestedDocuments.map((item, index) => (
                              <li key={item._id || index}>
                                <FaFileAlt className="mr-2 inline text-blue-500" />
                                {item.title || "Document"}
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <p className="mt-2 text-sm text-slate-500">
                            Document details unavailable.
                          </p>
                        )}
                      </div>

                      {status.value === "approved" && (
                        <div className="mt-5 rounded-xl border border-green-200 bg-green-50 p-4 dark:border-green-900/50 dark:bg-green-950/20">
                          <p className="font-semibold text-green-800 dark:text-green-300">
                            <FaCheck className="mr-2 inline" />
                            Your request has been approved.
                          </p>

                          {request.accessLink ? (
                            <>
                              <p className="mt-2 text-sm text-green-700 dark:text-green-400">
                                Your private document access link is available
                                below.
                              </p>

                              <p className="mt-2 text-xs text-slate-600 dark:text-slate-400">
                                Access expires:{" "}
                                {formatDate(request.accessExpiresAt)}
                              </p>

                              <a
                                href={request.accessLink}
                                target="_blank"
                                rel="noreferrer"
                                className="mt-4 inline-flex items-center rounded-lg bg-green-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-700"
                              >
                                <FaLock className="mr-2" />
                                Access Documents
                              </a>
                            </>
                          ) : (
                            <p className="mt-2 text-sm text-amber-700 dark:text-amber-300">
                              An access link is not available for this
                              approval. Please contact the administrator
                              to have access renewed.
                            </p>
                          )}
                        </div>
                      )}

                      {status.value === "pending" && (
                        <p className="mt-5 rounded-xl bg-amber-50 p-4 text-sm text-amber-800 dark:bg-amber-950/20 dark:text-amber-300">
                          Your request is awaiting administrator review.
                        </p>
                      )}

                      {status.value === "declined" && (
                        <p className="mt-5 rounded-xl bg-red-50 p-4 text-sm text-red-700 dark:bg-red-950/20 dark:text-red-300">
                          Your document request was declined.
                        </p>
                      )}

                      {status.value === "expired" && (
                        <p className="mt-5 rounded-xl bg-slate-100 p-4 text-sm text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                          Your document access has expired. Please submit
                          a new request if you still need these documents.
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Available Documents */}
      <section id="available-documents" className="scroll-mt-24">
        <SectionHeading
          icon={<FaFileAlt />}
          title="Available Professional Documents"
        />

        <div className="mb-7 rounded-2xl border border-blue-200 bg-blue-50 p-5 dark:border-blue-900/50 dark:bg-blue-950/30">
          <div className="flex items-start gap-3">
            <FaLock className="mt-1 text-xl text-blue-600 dark:text-blue-400" />

            <div>
              <h3 className="font-bold text-slate-800 dark:text-slate-100">
                Original documents remain private
              </h3>

              <p className="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-400">
                You can view previews that have been made public. To
                receive an original document, select a requestable
                document and submit it for approval.
              </p>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-slate-900">
            <FaSync className="mx-auto mb-4 animate-spin text-2xl text-blue-600" />
            <p className="text-slate-500">
              Loading available documents...
            </p>
          </div>
        ) : loadError ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-6 dark:border-red-900/50 dark:bg-red-950/20">
            <p className="text-red-700 dark:text-red-300">
              {loadError}
            </p>

            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-4 rounded-lg bg-red-600 px-5 py-2 text-sm font-semibold text-white hover:bg-red-700"
            >
              <FaSync className="mr-2 inline" />
              Refresh Page
            </button>
          </div>
        ) : documents.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
            <FaFileAlt className="mx-auto mb-4 text-4xl text-slate-400" />

            <h3 className="text-lg font-bold">
              No documents currently available
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              Professional documents have not yet been made available
              for employer viewing or requests. You can contact me
              directly for further information.
            </p>
          </div>
        ) : (
          <>
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-slate-500">
                {documents.length} document
                {documents.length === 1 ? "" : "s"} available
              </p>

              <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700 dark:bg-green-900/30 dark:text-green-300">
                Public catalogue
              </span>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              {documents.map((item) => {
                const isSelected = selected.includes(item._id);
                const hasPreview =
                  item.isPreviewPublic && Boolean(item.previewMimeType);
                const canRequest = item.isRequestable !== false;

                return (
                  <div
                    key={item._id}
                    className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900"
                  >
                    <div className="flex items-start gap-4">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-xl text-blue-600 dark:bg-blue-950/50 dark:text-blue-400">
                        {item.previewMimeType?.startsWith("image/") ? (
                          <FaImage />
                        ) : (
                          <FaFilePdf />
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <h3 className="font-bold text-slate-800 dark:text-slate-100">
                          {item.title}
                        </h3>

                        <p className="mt-1 text-xs font-semibold text-blue-600 dark:text-blue-400">
                          {item.category}
                        </p>

                        <p className="mt-3 text-sm leading-6 text-slate-500 dark:text-slate-400">
                          {item.description ||
                            "Professional document available for employer review."}
                        </p>
                      </div>
                    </div>

                    <div className="mt-5 flex flex-wrap gap-3">
                      {hasPreview && (
                        <button
                          type="button"
                          onClick={() => viewPreview(item)}
                          disabled={previewLoading}
                          className="rounded-lg border border-blue-200 px-4 py-2 text-sm font-semibold text-blue-700 transition hover:bg-blue-50 disabled:opacity-50 dark:border-blue-800 dark:text-blue-300 dark:hover:bg-blue-950/40"
                        >
                          <FaEye className="mr-2 inline" />
                          View Preview
                        </button>
                      )}

                      {canRequest && (
                        <label
                          className={`flex cursor-pointer items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition ${
                            isSelected
                              ? "bg-blue-600 text-white"
                              : "border border-slate-200 text-slate-700 hover:border-blue-400 dark:border-slate-700 dark:text-slate-200"
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => toggleDocument(item._id)}
                            className="h-4 w-4 accent-blue-600"
                          />
                          Request Full Document
                        </label>
                      )}

                      {!hasPreview && !canRequest && (
                        <p className="text-sm text-slate-500">
                          No public preview or request option currently
                          available.
                        </p>
                      )}
                    </div>

                    <div className="mt-5 border-t border-slate-100 pt-4 dark:border-slate-800">
                      {canRequest ? (
                        <p className="flex items-center gap-2 text-xs font-semibold text-green-600 dark:text-green-400">
                          <FaLock />
                          Original available by approval only
                        </p>
                      ) : (
                        <p className="text-xs text-slate-500">
                          Preview only
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {previewError && (
          <div className="mt-5 rounded-xl bg-red-50 p-4 text-sm text-red-700 dark:bg-red-950/20 dark:text-red-300">
            {previewError}
          </div>
        )}

        {previewLoading && (
          <div className="mt-5 flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 text-sm dark:border-slate-800 dark:bg-slate-900">
            <FaSync className="animate-spin text-blue-600" />
            Loading document preview...
          </div>
        )}

        {/* Preview viewer */}
        {preview && (
          <div className="mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lg dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 p-4 dark:border-slate-800">
              <div>
                <h3 className="font-bold">{preview.title}</h3>
                <p className="text-xs text-slate-500">
                  Public document preview
                </p>
              </div>

              <button
                type="button"
                onClick={closePreview}
                className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
              >
                <FaTimes className="mr-2 inline" />
                Close Preview
              </button>
            </div>

            <div className="bg-slate-100 p-2 dark:bg-slate-950">
              {preview.mimeType.startsWith("image/") ? (
                <img
                  src={preview.url}
                  alt={`${preview.title} preview`}
                  className="mx-auto max-h-[800px] max-w-full object-contain"
                />
              ) : preview.mimeType === "application/pdf" ? (
                <iframe
                  src={preview.url}
                  title={`${preview.title} preview`}
                  className="h-[750px] w-full rounded-lg bg-white"
                />
              ) : (
                <div className="p-8 text-center text-slate-600 dark:text-slate-300">
                  This preview format cannot be displayed in the browser.
                </div>
              )}
            </div>

            <p className="border-t border-slate-200 p-3 text-xs text-slate-500 dark:border-slate-800">
              This is a public preview. It may be saved or captured by
              someone viewing it. The original document remains protected.
            </p>
          </div>
        )}
      </section>

      {/* Employer Request Form */}
      <section id="document-request" className="scroll-mt-24">
        <SectionHeading
          icon={<FaFileAlt />}
          title="Employer Document Request"
        />

        <form
          onSubmit={submitRequest}
          className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 md:p-10"
        >
          <p className="mb-8 text-slate-500 dark:text-slate-400">
            Complete this form to request access to the original
            documents you selected. Requests are reviewed privately.
          </p>

          {message && (
            <div
              role="status"
              className={`mb-6 rounded-xl p-4 ${
                message.type === "success"
                  ? "bg-green-50 text-green-700 dark:bg-green-900/20 dark:text-green-300"
                  : "bg-red-50 text-red-700 dark:bg-red-900/20 dark:text-red-300"
              }`}
            >
              {message.text}
            </div>
          )}

          {accountPrefilled && isAuthenticated && (
            <div className="mb-6 rounded-xl border border-blue-200 bg-blue-50 p-4 dark:border-blue-900/50 dark:bg-blue-950/30">
              <p className="text-sm font-semibold text-blue-800 dark:text-blue-300">
                <FaCheck className="mr-2 inline" />
                Your account details have been filled automatically.
              </p>
              <p className="mt-1 text-xs text-blue-700 dark:text-blue-400">
                You can still edit these details before submitting.
              </p>
            </div>
          )}

          {selected.length > 0 && (
            <div className="mb-7 rounded-xl border border-blue-200 bg-blue-50 p-4 dark:border-blue-900/50 dark:bg-blue-950/30">
              <p className="font-semibold text-blue-800 dark:text-blue-300">
                {selected.length} document
                {selected.length === 1 ? "" : "s"} selected
              </p>

              <p className="mt-1 text-sm text-blue-700 dark:text-blue-400">
                Your request will include the selected documents above.
              </p>
            </div>
          )}

          {requestableDocuments.length === 0 && !loading && !loadError && (
            <div className="mb-6 rounded-xl bg-slate-100 p-4 text-sm text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              There are currently no documents available for full-document
              requests. You can still view any published previews above.
            </div>
          )}

          <fieldset disabled={authLoading || submitting}>
            <div className="grid gap-5 md:grid-cols-2">
              {[
                ["employerName", "Your full name", "text"],
                ["organization", "Organization / Company", "text"],
                ["email", "Work email address", "email"],
                ["phone", "Phone number (optional)", "tel"],
              ].map(([name, label, type]) => (
                <div key={name}>
                  <label
                    htmlFor={name}
                    className="mb-2 block text-sm font-semibold"
                  >
                    {label}
                  </label>

                  <input
                    id={name}
                    type={type}
                    name={name}
                    value={form[name]}
                    onChange={updateField}
                    required={name !== "phone"}
                    maxLength={name === "email" ? 254 : 150}
                    autoComplete={
                      name === "employerName"
                        ? "name"
                        : name === "email"
                          ? "email"
                          : name === "phone"
                            ? "tel"
                            : "organization"
                    }
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-blue-500 dark:border-slate-700 dark:bg-slate-950"
                  />
                </div>
              ))}
            </div>

            <div className="mt-8">
              <label
                htmlFor="purpose"
                className="mb-2 block text-sm font-semibold"
              >
                Purpose of request (optional)
              </label>

              <textarea
                id="purpose"
                name="purpose"
                value={form.purpose}
                onChange={updateField}
                maxLength={1500}
                rows={5}
                placeholder="Briefly explain the recruitment, verification or professional purpose for requesting these documents..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-blue-500 dark:border-slate-700 dark:bg-slate-950"
              />
            </div>
          </fieldset>

          <button
            type="submit"
            disabled={
              submitting ||
              authLoading ||
              loading ||
              Boolean(loadError) ||
              requestableDocuments.length === 0 ||
              selected.length === 0
            }
            className="mt-7 rounded-xl bg-blue-600 px-8 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {authLoading
              ? "Loading Account..."
              : submitting
                ? "Submitting Request..."
                : "Submit Document Request"}
          </button>

          <p className="mt-4 text-xs leading-6 text-slate-500">
            Your information will be used to review this request.
            Original documents are not publicly downloadable. Access is
            granted only after approval and may be revoked.
          </p>
        </form>
      </section>
    </>
  );
};

export default ProfessionalProfile;
