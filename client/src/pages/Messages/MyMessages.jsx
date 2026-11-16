
import { useEffect, useState } from "react";
import {
  FaEnvelope,
  FaInbox,
  FaReply,
  FaClock,
  FaSyncAlt,
  FaExclamationCircle,
} from "react-icons/fa";

import api from "../../services/api";

function MyMessages() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchMessages = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/messages/my-messages");

      setMessages(response.data.messages || []);
    } catch (err) {
      console.error("Fetch my messages error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load your messages. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMessages();
  }, []);

  const formatDate = (date) => {
    if (!date) return "Date unavailable";

    return new Date(date).toLocaleString("en-KE", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  const getStatusStyle = (status) => {
    const styles = {
      new: "bg-blue-100 text-blue-700",
      read: "bg-gray-100 text-gray-700",
      replied: "bg-green-100 text-green-700",
      archived: "bg-yellow-100 text-yellow-700",
    };

    return styles[status] || "bg-gray-100 text-gray-700";
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">

        {/* Header */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white sm:text-3xl">
              My Messages
            </h1>

            <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
              View your enquiries and replies from BONETECH.
            </p>
          </div>

          <button
            onClick={fetchMessages}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
          >
            <FaSyncAlt className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>

        {/* Message count */}
        {!loading && !error && (
          <div className="mb-6 rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900">
            <div className="flex items-center gap-4">
              <div className="rounded-lg bg-blue-100 p-3 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400">
                <FaInbox size={22} />
              </div>

              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Total messages
                </p>

                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {messages.length}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="rounded-xl border border-gray-200 bg-white p-12 text-center dark:border-gray-800 dark:bg-gray-900">
            <FaSyncAlt className="mx-auto animate-spin text-3xl text-blue-600" />

            <p className="mt-4 text-gray-600 dark:text-gray-400">
              Loading your messages...
            </p>
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center dark:border-red-900 dark:bg-red-950/30">
            <FaExclamationCircle className="mx-auto text-3xl text-red-600" />

            <p className="mt-3 text-red-700 dark:text-red-400">
              {error}
            </p>

            <button
              onClick={fetchMessages}
              className="mt-4 rounded-lg bg-red-600 px-5 py-2 text-sm font-semibold text-white hover:bg-red-700"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Empty state */}
        {!loading && !error && messages.length === 0 && (
          <div className="rounded-xl border border-gray-200 bg-white px-6 py-16 text-center shadow-sm dark:border-gray-800 dark:bg-gray-900">
            <FaEnvelope className="mx-auto text-5xl text-gray-300 dark:text-gray-600" />

            <h2 className="mt-5 text-xl font-bold text-gray-900 dark:text-white">
              No messages yet
            </h2>

            <p className="mx-auto mt-2 max-w-md text-sm text-gray-500 dark:text-gray-400">
              Messages you submit while logged in will appear here.
              You can also read replies from the BONETECH team.
            </p>
          </div>
        )}

        {/* Messages */}
        {!loading && !error && messages.length > 0 && (
          <div className="space-y-6">
            {messages.map((item) => (
              <div
                key={item._id}
                className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900"
              >
                {/* Message header */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 p-5 dark:border-gray-800">
                  <div>
                    <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                      {item.subject}
                    </h2>

                    <p className="mt-1 flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
                      <FaClock />
                      {formatDate(item.createdAt)}
                    </p>
                  </div>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${getStatusStyle(
                      item.status
                    )}`}
                  >
                    {item.status}
                  </span>
                </div>

                {/* Original message */}
                <div className="p-5">
                  <p className="mb-3 text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                    Your message
                  </p>

                  <p className="whitespace-pre-wrap text-sm leading-7 text-gray-700 dark:text-gray-300">
                    {item.message}
                  </p>
                </div>

                {/* Replies */}
                {item.replies?.length > 0 && (
                  <div className="border-t border-gray-100 bg-gray-50 p-5 dark:border-gray-800 dark:bg-gray-950">
                    <div className="mb-4 flex items-center gap-2">
                      <FaReply className="text-green-600" />

                      <h3 className="font-bold text-gray-900 dark:text-white">
                        BONETECH Replies ({item.replies.length})
                      </h3>
                    </div>

                    <div className="space-y-4">
                      {item.replies.map((reply) => (
                        <div
                          key={reply._id}
                          className="rounded-lg border border-green-100 bg-white p-4 dark:border-green-900/40 dark:bg-gray-900"
                        >
                          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                            <span className="text-sm font-semibold text-green-700 dark:text-green-400">
                              BONETECH Support
                            </span>

                            <span className="text-xs text-gray-500 dark:text-gray-400">
                              {formatDate(reply.sentAt)}
                            </span>
                          </div>

                          <p className="whitespace-pre-wrap text-sm leading-7 text-gray-700 dark:text-gray-300">
                            {reply.message}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Waiting for reply */}
                {item.replies?.length === 0 && (
                  <div className="border-t border-gray-100 px-5 py-4 dark:border-gray-800">
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      <FaClock className="mr-2 inline" />
                      Awaiting a response from BONETECH.
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default MyMessages;
