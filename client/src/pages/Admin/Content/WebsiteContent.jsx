
import { useEffect, useState } from "react";
import {
  FaPlus,
  FaEdit,
  FaTrash,
  FaSync,
  FaTimes,
  FaSave,
  FaGlobe,
} from "react-icons/fa";

import api from "../../../services/api";

const emptyForm = {
  section: "",
  title: "",
  subtitle: "",
  description: "",
  image: "",
  buttonText: "",
  buttonLink: "",
};

function WebsiteContent() {
  const [content, setContent] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showModal, setShowModal] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Fetch website content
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

  // Open create modal
  const openCreateModal = () => {
    setEditingId(null);
    setForm(emptyForm);
    setError("");
    setShowModal(true);
  };

  // Open edit modal
  const openEditModal = (item) => {
    setEditingId(item._id);

    setForm({
      section: item.section || "",
      title: item.title || "",
      subtitle: item.subtitle || "",
      description: item.description || "",
      image: item.image || "",
      buttonText: item.buttonText || "",
      buttonLink: item.buttonLink || "",
    });

    setError("");
    setShowModal(true);
  };

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Save content
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      if (editingId) {
        await api.put(`/content/${editingId}`, form);
        setSuccess("Website content updated successfully.");
      } else {
        await api.post("/content", form);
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

  // Delete content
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
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/60 p-4">
          <div className="my-8 w-full max-w-2xl rounded-xl bg-white shadow-xl dark:bg-gray-900">
            <div className="flex items-center justify-between border-b border-gray-200 p-5 dark:border-gray-800">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                {editingId ? "Edit Website Content" : "Add Website Content"}
              </h2>

              <button
                onClick={closeModal}
                disabled={saving}
                className="text-gray-500 hover:text-red-500 disabled:opacity-50"
              >
                <FaTimes size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 p-5">
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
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
                  className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                />

                <p className="mt-1 text-xs text-gray-500">
                  Use a unique identifier for each section.
                </p>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Title
                </label>

                <input
                  type="text"
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  disabled={saving}
                  placeholder="Enter section title"
                  className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Subtitle
                </label>

                <input
                  type="text"
                  name="subtitle"
                  value={form.subtitle}
                  onChange={handleChange}
                  disabled={saving}
                  placeholder="Enter subtitle"
                  className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Description
                </label>

                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  disabled={saving}
                  rows={4}
                  placeholder="Enter section description"
                  className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Image URL
                </label>

                <input
                  type="url"
                  name="image"
                  value={form.image}
                  onChange={handleChange}
                  disabled={saving}
                  placeholder="https://example.com/image.jpg"
                  className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Button Text
                  </label>

                  <input
                    type="text"
                    name="buttonText"
                    value={form.buttonText}
                    onChange={handleChange}
                    disabled={saving}
                    placeholder="Learn More"
                    className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Button Link
                  </label>

                  <input
                    type="text"
                    name="buttonLink"
                    value={form.buttonLink}
                    onChange={handleChange}
                    disabled={saving}
                    placeholder="/about"
                    className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 border-t border-gray-200 pt-4 dark:border-gray-800">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 disabled:opacity-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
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
