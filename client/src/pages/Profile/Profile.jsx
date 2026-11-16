
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  FaUser,
  FaEnvelope,
  FaPhone,
  FaSignOutAlt,
  FaTrash,
  FaShieldAlt,
  FaQuoteRight,
  FaWhatsapp,
  FaArrowRight,
  FaExternalLinkAlt,
} from "react-icons/fa";

import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";

function Profile() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [showDeleteForm, setShowDeleteForm] = useState(false);
  const [password, setPassword] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  const displayValue = (value) =>
    typeof value === "string" && value.trim()
      ? value
      : "Not provided";

  const isAdmin = user?.role === "admin";

  const contactEmail = "koskeybaphin1@gmail.com";
  const contactPhone = "0715596712";
  const whatsappNumber = "254715596712";

  const quotationMessage = encodeURIComponent(
    `Hello BONETECH,

I would like to make an enquiry.

Name: ${user?.name || ""}
Email: ${user?.email || ""}
Phone: ${user?.phone || ""}

Please contact me to discuss my requirements.

Thank you.`
  );

  const handleLogout = () => {
    const confirmed = window.confirm(
      "Are you sure you want to log out of BONETECH?"
    );

    if (!confirmed) return;

    logout();
    navigate("/login", { replace: true });
  };

  const handleDeleteAccount = async (event) => {
    event.preventDefault();
    setError("");

    if (!password) {
      setError("Enter your current password to continue.");
      return;
    }

    const confirmed = window.confirm(
      "This action is permanent. Are you sure you want to delete your BONETECH account?"
    );

    if (!confirmed) return;

    try {
      setDeleting(true);

      const response = await api.delete("/auth/delete-account", {
        data: { password },
      });

      if (response.data.success) {
        logout();
        navigate("/register", { replace: true });
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Account deletion failed. Please try again."
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <section className="min-h-screen bg-slate-50 px-6 py-12 dark:bg-slate-950">
      <div className="mx-auto max-w-4xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-blue-600">
            BONETECH Account
          </p>

          <h1 className="mt-3 text-3xl font-bold text-slate-900 dark:text-white">
            My Profile
          </h1>

          <p className="mt-3 text-slate-600 dark:text-slate-400">
            Manage your account information and connect with BONETECH.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mt-10 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900"
        >
          {/* User Information */}
          <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
            {user?.profileImage ? (
              <img
                src={user.profileImage}
                alt="Profile"
                className="h-20 w-20 rounded-full object-cover"
              />
            ) : (
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-blue-600 text-3xl text-white">
                <FaUser />
              </div>
            )}

            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                {displayValue(user?.name)}
              </h2>

              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                {isAdmin ? "BONETECH Administrator" : "BONETECH Member"}
              </p>

              <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-blue-600">
                Innovate • Develop • Transform
              </p>
            </div>
          </div>

          {/* Account Details */}
          <div className="mt-8 grid gap-5 md:grid-cols-2">
            <div className="rounded-xl bg-slate-50 p-5 dark:bg-slate-950">
              <div className="flex items-center gap-3 text-blue-600">
                <FaUser />
                <span className="text-sm font-semibold">Full Name</span>
              </div>
              <p className="mt-3 text-slate-700 dark:text-slate-300">
                {displayValue(user?.name)}
              </p>
            </div>

            <div className="rounded-xl bg-slate-50 p-5 dark:bg-slate-950">
              <div className="flex items-center gap-3 text-blue-600">
                <FaEnvelope />
                <span className="text-sm font-semibold">Email Address</span>
              </div>
              <p className="mt-3 break-all text-slate-700 dark:text-slate-300">
                {displayValue(user?.email)}
              </p>
            </div>

            <div className="rounded-xl bg-slate-50 p-5 dark:bg-slate-950">
              <div className="flex items-center gap-3 text-blue-600">
                <FaPhone />
                <span className="text-sm font-semibold">Phone Number</span>
              </div>
              <p className="mt-3 text-slate-700 dark:text-slate-300">
                {displayValue(user?.phone)}
              </p>
            </div>

            <div className="rounded-xl bg-slate-50 p-5 dark:bg-slate-950">
              <div className="flex items-center gap-3 text-blue-600">
                <FaShieldAlt />
                <span className="text-sm font-semibold">Account Role</span>
              </div>
              <p className="mt-3 capitalize text-slate-700 dark:text-slate-300">
                {displayValue(user?.role)}
              </p>
            </div>
          </div>

          {/* About */}
          <div className="mt-5 rounded-xl bg-slate-50 p-5 dark:bg-slate-950">
            <h3 className="text-sm font-semibold text-blue-600">
              About Me
            </h3>
            <p className="mt-3 leading-7 text-slate-700 dark:text-slate-300">
              {displayValue(user?.bio)}
            </p>
          </div>

          {/* Contact Admin - Regular Users */}
          {!isAdmin && (
            <div className="mt-10 rounded-2xl border border-blue-200 bg-blue-50 p-6 dark:border-blue-900 dark:bg-blue-950/30">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-600 text-xl text-white">
                  <FaQuoteRight />
                </div>

                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                    Project Quotations & Enquiries
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    Have a project idea? Let's discuss it.
                  </p>
                </div>
              </div>

              <p className="mt-5 leading-7 text-slate-700 dark:text-slate-300">
                Contact BONETECH for project quotations, custom software
                development, website development, partnerships,
                consultations or other enquiries.
              </p>

              <div className="mt-6 grid gap-3 sm:grid-cols-3">
                <a
                  href={`mailto:${contactEmail}?subject=${encodeURIComponent(
                    "BONETECH Project Quotation Request"
                  )}&body=${quotationMessage}`}
                  className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
                >
                  <FaEnvelope />
                  Email Admin
                  <FaExternalLinkAlt className="text-xs" />
                </a>

                <a
                  href={`tel:${contactPhone}`}
                  className="flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:hover:bg-slate-800"
                >
                  <FaPhone />
                  Call Admin
                </a>

                <a
                  href={`https://wa.me/${whatsappNumber}?text=${quotationMessage}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 rounded-xl bg-green-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-green-700"
                >
                  <FaWhatsapp className="text-lg" />
                  WhatsApp
                  <FaExternalLinkAlt className="text-xs" />
                </a>
              </div>

              <p className="mt-5 text-center text-sm text-slate-600 dark:text-slate-400">
                Email: {contactEmail} | Phone: {contactPhone}
              </p>
            </div>
          )}

          {/* Admin Notice */}
          {isAdmin && (
            <div className="mt-8 rounded-xl border border-blue-200 bg-blue-50 p-5 dark:border-blue-900 dark:bg-blue-950/30">
              <h3 className="font-bold text-slate-900 dark:text-white">
                Administrator Account
              </h3>

              <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-400">
                You manage the BONETECH portfolio through the
                administrator panel.
              </p>

              <Link
                to="/admin"
                className="mt-4 inline-flex items-center gap-2 font-semibold text-blue-600 hover:text-blue-700"
              >
                Open Admin Panel
                <FaArrowRight />
              </Link>
            </div>
          )}

          {/* Account Actions */}
          <div className="mt-8 border-t border-slate-200 pt-6 dark:border-slate-800">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              Account Actions
            </h3>

            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              Manage your BONETECH account and security.
            </p>

            <button
              type="button"
              onClick={handleLogout}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-700 sm:w-auto"
            >
              <FaSignOutAlt />
              Logout
            </button>
          </div>

          {/* Delete Account */}
          {!isAdmin && (
            <div className="mt-8 rounded-xl border border-red-200 bg-red-50 p-5 dark:border-red-900 dark:bg-red-950/20">
              <div className="flex items-center gap-3 text-red-600">
                <FaTrash />
                <h3 className="font-bold">Delete Account</h3>
              </div>

              <p className="mt-2 text-sm leading-6 text-red-700 dark:text-red-300">
                Permanently delete your BONETECH account. This action
                cannot be undone.
              </p>

              {!showDeleteForm ? (
                <button
                  type="button"
                  onClick={() => {
                    setError("");
                    setShowDeleteForm(true);
                  }}
                  className="mt-4 rounded-xl border border-red-300 px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-100 dark:border-red-800 dark:hover:bg-red-950"
                >
                  Delete My Account
                </button>
              ) : (
                <form
                  onSubmit={handleDeleteAccount}
                  className="mt-5 space-y-4"
                >
                  <label className="block text-sm font-semibold text-red-700 dark:text-red-300">
                    Confirm your current password
                  </label>

                  <input
                    type="password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="Enter your current password"
                    autoComplete="current-password"
                    required
                    className="w-full rounded-xl border border-red-300 bg-white px-4 py-3 text-slate-900 outline-none focus:border-red-500 focus:ring-2 focus:ring-red-200 dark:border-red-800 dark:bg-slate-900 dark:text-white"
                  />

                  {error && (
                    <p className="text-sm font-medium text-red-600">
                      {error}
                    </p>
                  )}

                  <div className="flex flex-col gap-3 sm:flex-row">
                    <button
                      type="submit"
                      disabled={deleting}
                      className="rounded-xl bg-red-600 px-5 py-3 font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {deleting ? "Deleting Account..." : "Confirm Deletion"}
                    </button>

                    <button
                      type="button"
                      disabled={deleting}
                      onClick={() => {
                        setShowDeleteForm(false);
                        setPassword("");
                        setError("");
                      }}
                      className="rounded-xl border border-slate-300 px-5 py-3 font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}
        </motion.div>
      </div>
    </section>
  );
}

export default Profile;
