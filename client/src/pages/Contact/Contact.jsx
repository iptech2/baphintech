
import { useState } from "react";
import api from "../../services/api";

function Contact() {
  const email = "koskeybaphin1@gmail.com";
  const phone = "+254715596712";
  const whatsapp = "254715596712";

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
  });

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const contacts = [
    {
      title: "Send an Email",
      description: email,
      action: `mailto:${email}`,
      label: "Email Me",
    },
    {
      title: "Call Me",
      description: "+254 715 596 712",
      action: `tel:${phone}`,
      label: "Make a Call",
    },
    {
      title: "WhatsApp",
      description: "+254 715 596 712",
      action: `https://wa.me/${whatsapp}`,
      label: "Chat on WhatsApp",
    },
  ];

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setSuccess("");
    setError("");

    try {
      await api.post("/messages", {
        ...formData,
        email: formData.email.trim().toLowerCase(),
      });

      setSuccess(
        "Your message has been sent successfully! Thank you for contacting BONETECH."
      );

      setFormData({
        name: "",
        email: "",
        phone: "",
        subject: "",
        message: "",
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to send your message. Please try again or contact us directly."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="relative min-h-screen overflow-hidden bg-slate-50 px-6 py-24 dark:bg-slate-950">
      <div className="absolute right-0 top-0 h-80 w-80 rounded-full bg-blue-600/10 blur-3xl" />

      <div className="relative mx-auto max-w-7xl">
        <p className="text-sm font-bold uppercase tracking-[0.25em] text-blue-600">
          Get in Touch
        </p>

        <h1 className="mt-4 text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl dark:text-white">
          Let's Work Together
        </h1>

        <p className="mt-5 text-sm font-semibold uppercase tracking-[0.2em] text-blue-600">
          BONETECH — Innovate • Develop • Transform
        </p>

        <p className="mt-6 max-w-3xl text-lg leading-8 text-slate-600 dark:text-slate-400">
          Have a project, business idea or technology challenge? Get in touch
          and let's discuss how BONETECH can help turn your ideas into
          practical digital solutions.
        </p>

        <div className="mt-12 grid gap-10 lg:grid-cols-2">
          {/* Website Message Form */}
          <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
              Send Me a Message
            </h2>

            <p className="mt-3 leading-7 text-slate-600 dark:text-slate-400">
              Send your enquiry directly through the BONETECH website.
              I'll get back to you as soon as possible.
            </p>

            {success && (
              <div className="mt-6 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700 dark:border-green-900 dark:bg-green-950 dark:text-green-300">
                {success}
              </div>
            )}

            {error && (
              <div className="mt-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-8 space-y-5">
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-300">
                  Full Name
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  minLength={2}
                  placeholder="Enter your full name"
                  className="w-full rounded-lg border border-slate-300 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-300">
                  Email Address
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  placeholder="you@example.com"
                  className="w-full rounded-lg border border-slate-300 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-300">
                  Phone Number (Optional)
                </label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="+254..."
                  className="w-full rounded-lg border border-slate-300 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-300">
                  Subject
                </label>
                <input
                  type="text"
                  name="subject"
                  value={formData.subject}
                  onChange={handleChange}
                  required
                  placeholder="What would you like to discuss?"
                  className="w-full rounded-lg border border-slate-300 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-300">
                  Your Message
                </label>
                <textarea
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  required
                  minLength={10}
                  rows={5}
                  placeholder="Tell me about your project, enquiry or idea..."
                  className="w-full resize-y rounded-lg border border-slate-300 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Sending Message..." : "Send Message"}
              </button>
            </form>
          </div>

          {/* Direct Contact Options */}
          <div>
            <div className="rounded-2xl border border-slate-200 bg-white p-8 dark:border-slate-800 dark:bg-slate-900">
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                Let's Create Something Meaningful
              </h2>

              <p className="mt-4 leading-8 text-slate-600 dark:text-slate-400">
                Whether you need software development, application
                development, cloud solutions or ICT consultation, I'm open
                to discussing opportunities and collaborations.
              </p>

              <p className="mt-8 text-sm font-semibold uppercase tracking-widest text-blue-600">
                Baphin Open Network Entrepreneur
              </p>
            </div>

            <div className="mt-8">
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                Contact Me Directly
              </h2>

              <p className="mt-3 text-slate-600 dark:text-slate-400">
                Prefer another communication method? Choose one below.
              </p>

              <div className="mt-6 space-y-4">
                {contacts.map((contact) => (
                  <div
                    key={contact.title}
                    className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
                  >
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                      {contact.title}
                    </h3>

                    <p className="mt-2 break-words text-sm text-slate-600 dark:text-slate-400">
                      {contact.description}
                    </p>

                    <a
                      href={contact.action}
                      target={
                        contact.title === "WhatsApp" ? "_blank" : undefined
                      }
                      rel={
                        contact.title === "WhatsApp"
                          ? "noopener noreferrer"
                          : undefined
                      }
                      className="mt-4 inline-flex rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
                    >
                      {contact.label}
                    </a>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Contact;
