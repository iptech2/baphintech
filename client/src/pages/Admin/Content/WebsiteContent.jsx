
import { useEffect, useState } from "react";
import {
  FaPlus,
  FaEdit,
  FaTrash,
  FaSync,
  FaTimes,
  FaSave,
  FaGlobe,
  FaCode,
} from "react-icons/fa";

import api from "../../../services/api";

const defaultCodeWindow = {
  filename: "bonetech.jsx",
  language: "jsx",
  code: `// Building the future with technology

const company = {
  name: "BONETECH",
  fullName: "Baphin Open Network Entrepreneur",
  focus: "Digital Solutions",
  mission: "Innovate • Develop • Transform"
};

return buildSolutions();`,
  status: "Ready to build something great.",
};

const emptyForm = {
  section: "",
  title: "",
  subtitle: "",
  description: "",
  image: "",
  buttonText: "",
  buttonLink: "",
  content: {
    codeWindow: { ...defaultCodeWindow },
  },
};

const inputClass =
  "w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-gray-700 dark:bg-gray-800 dark:text-white";

const labelClass =
  "mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300";

function WebsiteContent() {
  const [content, setContent] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showModal, setShowModal] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchContent = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/content/admin/all");
      setContent(response.data.content || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to load website content."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContent();
  }, []);

  const openCreateModal = () => {
    setEditingId(null);
    setForm({
      ...emptyForm,
      content: {
        codeWindow: { ...defaultCodeWindow },
      },
    });
    setError("");
    setShowModal(true);
  };

  const openEditModal = (item) => {
    const existingContent =
      item.content && typeof item.content === "object"
        ? item.content
        : {};

    setEditingId(item._id);

    setForm({
      section: item.section || "",
      title: item.title || "",
      subtitle: item.subtitle || "",
      description: item.description || "",
      image: item.image || "",
      buttonText: item.buttonText || "",
      buttonLink: item.buttonLink || "",
      content: {
        ...existingContent,
        codeWindow: {
          ...defaultCodeWindow,
          ...(existingContent.codeWindow || {}),
        },
      },
    });

    setError("");
    setShowModal(true);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleCodeWindowChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      content: {
        ...(previous.content || {}),
        codeWindow: {
          ...(previous.content?.codeWindow || defaultCodeWindow),
          [name]: value,
        },
      },
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const payload = {
        ...form,
        content: form.content || {},
      };

      if (editingId) {
        await api.put(`/content/${editingId}`, payload);
        setSuccess("Website content updated successfully.");
      } else {
        await api.post("/content", payload);
        setSuccess("Website content created successfully.");
      }

      setShowModal(false);
      setForm(emptyForm);
      setEditingId(null);

      await fetchContent();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to save website content."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this content section?"
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      await api.delete(`/content/${id}`);

      setSuccess("Website content deleted successfully.");
      await fetchContent();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to delete website content."
      );
    }
  };

  const closeModal = () => {
    if (saving) return;

    setShowModal(false);
    setEditingId(null);
    setForm(emptyForm);
  };

  const isHeroSection =
    form.section.trim().toLowerCase() === "hero";

  const codeWindow =
    form.content?.codeWindow || defaultCodeWindow;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Website Content
          </h1>

          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Manage the content displayed across your BONETECH website.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={fetchContent}
            disabled={loading}
            className="flex items-center gap-2 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 disabled:opacity-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800"
          >
            <FaSync className={loading ? "animate-spin" : ""} />
            Refresh
          </button>

          <button
            onClick={openCreateModal}
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            <FaPlus />
            Add Content
          </button>
        </div>
      </div>

      {/* Notifications */}
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300">
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700 dark:border-green-900 dark:bg-green-950/30 dark:text-green-300">
          {success}
        </div>
      )}

      {/* Content count */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Total Content Sections
              </p>

              <h2 className="mt-2 text-3xl font-bold text-gray-900 dark:text-white">
                {content.length}
              </h2>
            </div>

            <div className="rounded-lg bg-blue-100 p-3 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400">
              <FaGlobe size={22} />
            </div>
          </div>
        </div>
      </div>

      {/* Content list */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
        <div className="border-b border-gray-200 p-5 dark:border-gray-800">
          <h2 className="font-semibold text-gray-900 dark:text-white">
            All Website Sections
          </h2>
        </div>

        {loading ? (
          <div className="p-10 text-center text-gray-500 dark:text-gray-400">
            Loading website content...
          </div>
        ) : content.length === 0 ? (
          <div className="p-10 text-center">
            <FaGlobe className="mx-auto mb-3 text-4xl text-gray-300" />

            <h3 className="font-semibold text-gray-800 dark:text-white">
              No content sections found
            </h3>

            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
              Add your first website content section to get started.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-gray-600 dark:bg-gray-800 dark:text-gray-300">
                <tr>
                  <th className="px-5 py-4">Section</th>
                  <th className="px-5 py-4">Title</th>
                  <th className="px-5 py-4">Subtitle</th>
                  <th className="px-5 py-4">Last Updated</th>
                  <th className="px-5 py-4 text-right">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {content.map((item) => (
                  <tr
                    key={item._id}
                    className="hover:bg-gray-50 dark:hover:bg-gray-800/50"
                  >
                    <td className="px-5 py-4 font-medium text-blue-600 dark:text-blue-400">
                      {item.section}
                    </td>

                    <td className="px-5 py-4 text-gray-800 dark:text-gray-200">
                      {item.title || "—"}
                    </td>

                    <td className="px-5 py-4 text-gray-600 dark:text-gray-400">
                      {item.subtitle || "—"}
                    </td>

                    <td className="px-5 py-4 text-gray-500 dark:text-gray-400">
                      {item.updatedAt
                        ? new Date(item.updatedAt).toLocaleDateString()
                        : "—"}
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => openEditModal(item)}
                          title="Edit content"
                          className="rounded-lg bg-blue-50 p-2 text-blue-600 hover:bg-blue-100 dark:bg-blue-900/30 dark:text-blue-400"
                        >
                          <FaEdit />
                        </button>

                        <button
                          onClick={() => handleDelete(item._id)}
                          title="Delete content"
                          className="rounded-lg bg-red-50 p-2 text-red-600 hover:bg-red-100 dark:bg-red-900/30 dark:text-red-400"
                        >
                          <FaTrash />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create / Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/60 p-3 sm:p-5">
          <div className="my-4 w-full max-w-4xl rounded-xl bg-white shadow-xl dark:bg-gray-900">
            {/* Modal header */}
            <div className="flex items-center justify-between border-b border-gray-200 p-5 dark:border-gray-800">
              <div>
                <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                  {editingId
                    ? "Edit Website Content"
                    : "Add Website Content"}
                </h2>

                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                  Update the content displayed on your website.
                </p>
              </div>

              <button
                onClick={closeModal}
                disabled={saving}
                className="text-gray-500 hover:text-red-500 disabled:opacity-50"
              >
                <FaTimes size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 p-5">
              {/* Standard fields */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className={labelClass}>
                    Section Identifier *
                  </label>

                  <input
                    type="text"
                    name="section"
                    value={form.section}
                    onChange={handleChange}
                    required
                    disabled={saving || Boolean(editingId)}
                    placeholder="Example: hero, about, contact"
                    className={inputClass}
                  />

                  <p className="mt-1 text-xs text-gray-500">
                    Use a unique identifier for each section. Enter
                    <strong> hero </strong>
                    to configure the homepage code window.
                  </p>
                </div>

                <div>
                  <label className={labelClass}>Title</label>

                  <input
                    type="text"
                    name="title"
                    value={form.title}
                    onChange={handleChange}
                    disabled={saving}
                    placeholder="Enter section title"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Subtitle</label>

                  <input
                    type="text"
                    name="subtitle"
                    value={form.subtitle}
                    onChange={handleChange}
                    disabled={saving}
                    placeholder="Enter subtitle"
                    className={inputClass}
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className={labelClass}>Description</label>

                  <textarea
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    disabled={saving}
                    rows={3}
                    placeholder="Enter section description"
                    className={inputClass}
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className={labelClass}>Image URL</label>

                  <input
                    type="url"
                    name="image"
                    value={form.image}
                    onChange={handleChange}
                    disabled={saving}
                    placeholder="https://example.com/image.jpg"
                    className={inputClass}
                  />

                  <p className="mt-1 text-xs text-gray-500">
                    If a hero image is provided, it will be displayed
                    instead of the homepage code window.
                  </p>
                </div>

                <div>
                  <label className={labelClass}>Button Text</label>

                  <input
                    type="text"
                    name="buttonText"
                    value={form.buttonText}
                    onChange={handleChange}
                    disabled={saving}
                    placeholder="Explore Our Work"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Button Link</label>

                  <input
                    type="text"
                    name="buttonLink"
                    value={form.buttonLink}
                    onChange={handleChange}
                    disabled={saving}
                    placeholder="/projects"
                    className={inputClass}
                  />
                </div>
              </div>

              {/* Homepage code window editor */}
              {isHeroSection && (
                <div className="overflow-hidden rounded-xl border border-blue-200 dark:border-blue-900">
                  <div className="flex items-center gap-3 border-b border-blue-200 bg-blue-50 p-4 dark:border-blue-900 dark:bg-blue-950/30">
                    <div className="rounded-lg bg-blue-600 p-2 text-white">
                      <FaCode />
                    </div>

                    <div>
                      <h3 className="font-semibold text-gray-900 dark:text-white">
                        Homepage Code Window
                      </h3>

                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        Customize the code editor displayed in your homepage
                        hero section.
                      </p>
                    </div>
                  </div>

                  <div className="space-y-4 p-4">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className={labelClass}>
                          Filename
                        </label>

                        <input
                          type="text"
                          name="filename"
                          value={codeWindow.filename}
                          onChange={handleCodeWindowChange}
                          disabled={saving}
                          placeholder="bonetech.jsx"
                          className={inputClass}
                        />
                      </div>

                      <div>
                        <label className={labelClass}>
                          Programming Language
                        </label>

                        <select
                          name="language"
                          value={codeWindow.language}
                          onChange={handleCodeWindowChange}
                          disabled={saving}
                          className={inputClass}
                        >
                          <option value="jsx">JSX</option>
                          <option value="javascript">JavaScript</option>
                          <option value="typescript">TypeScript</option>
                          <option value="python">Python</option>
                          <option value="java">Java</option>
                          <option value="php">PHP</option>
                          <option value="html">HTML</option>
                          <option value="css">CSS</option>
                          <option value="json">JSON</option>
                          <option value="bash">Bash</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className={labelClass}>
                        Code Content
                      </label>

                      <textarea
                        name="code"
                        value={codeWindow.code}
                        onChange={handleCodeWindowChange}
                        disabled={saving}
                        rows={13}
                        spellCheck="false"
                        placeholder="Write or paste your code here..."
                        className="w-full resize-y rounded-lg border border-slate-700 bg-slate-950 p-4 font-mono text-xs leading-6 text-green-300 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 sm:text-sm"
                      />

                      <p className="mt-1 text-xs text-gray-500">
                        Paste your code here. Line breaks and indentation
                        will be preserved in the homepage display.
                      </p>
                    </div>

                    <div>
                      <label className={labelClass}>
                        Editor Status Message
                      </label>

                      <input
                        type="text"
                        name="status"
                        value={codeWindow.status}
                        onChange={handleCodeWindowChange}
                        disabled={saving}
                        placeholder="Ready to build something great."
                        className={inputClass}
                      />
                    </div>

                    {/* Live preview */}
                    <div className="overflow-hidden rounded-xl border border-slate-700 bg-slate-950 shadow-lg">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-slate-900 px-4 py-3">
                        <div className="flex items-center gap-2">
                          <span className="h-3 w-3 rounded-full bg-red-500" />
                          <span className="h-3 w-3 rounded-full bg-yellow-500" />
                          <span className="h-3 w-3 rounded-full bg-green-500" />
                          <span className="ml-2 text-xs text-slate-400">
                            {codeWindow.filename || "untitled"}
                          </span>
                        </div>

                        <span className="rounded-md bg-blue-500/10 px-2 py-1 text-xs uppercase text-blue-400">
                          {codeWindow.language}
                        </span>
                      </div>

                      <pre className="max-h-72 overflow-auto p-4 font-mono text-xs leading-6 text-green-300 sm:text-sm">
                        <code>
                          {codeWindow.code || "// Your code preview will appear here"}
                        </code>
                      </pre>

                      <div className="border-t border-slate-800 bg-blue-500/10 px-4 py-3 text-xs text-blue-400">
                        ✓ {codeWindow.status || "Ready"}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Footer actions */}
              <div className="flex flex-col-reverse gap-3 border-t border-gray-200 pt-4 dark:border-gray-800 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-100 disabled:opacity-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  <FaSave />
                  {saving
                    ? "Saving..."
                    : editingId
                    ? "Update Content"
                    : "Save Content"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default WebsiteContent;
