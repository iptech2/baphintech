
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  FiCode,
  FiSmartphone,
  FiCloud,
  FiMonitor,
  FiArrowRight,
  FiCheckCircle,
  FiRefreshCw,
} from "react-icons/fi";

import api from "../../services/api";

const iconMap = {
  "web development": FiCode,
  "mobile development": FiSmartphone,
  "cloud solutions": FiCloud,
  "ict consultation": FiMonitor,
};

function Services() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch published services from the backend
  const fetchServices = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/services");

      setServices(response.data.services || []);
    } catch (err) {
      console.error("Services loading error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load services at the moment. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchServices();
  }, [fetchServices]);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      {/* ================= HERO ================= */}
      <section className="relative overflow-hidden bg-slate-950 px-6 py-24 text-center text-white">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(37,99,235,0.20),transparent_40%)]" />

        <div className="relative mx-auto max-w-4xl">
          <p className="mb-4 font-semibold uppercase tracking-[0.25em] text-blue-400">
            Innovate • Develop • Transform
          </p>

          <h1 className="text-4xl font-bold tracking-tight md:text-6xl">
            Our Services
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-slate-300">
            BONETECH provides innovative technology solutions that
            help individuals and businesses grow, connect and succeed
            in the digital world.
          </p>

          <Link
            to="/contact"
            className="mt-9 inline-flex items-center gap-3 rounded-xl bg-blue-600 px-7 py-3.5 font-semibold text-white transition hover:-translate-y-1 hover:bg-blue-700"
          >
            Discuss Your Project
            <FiArrowRight />
          </Link>
        </div>
      </section>

      {/* ================= SERVICES ================= */}
      <section className="mx-auto max-w-7xl px-6 py-20">
        <div className="mb-12 max-w-2xl">
          <p className="font-bold uppercase tracking-[0.2em] text-blue-600">
            What We Do
          </p>

          <h2 className="mt-3 text-3xl font-bold text-gray-900 dark:text-white md:text-4xl">
            Technology solutions for your next big idea.
          </h2>

          <p className="mt-4 leading-7 text-gray-600 dark:text-gray-400">
            Explore our services and discover how we can help
            turn your ideas into practical digital solutions.
          </p>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <FiRefreshCw className="animate-spin text-3xl text-blue-600" />

            <p className="mt-4 text-gray-500 dark:text-gray-400">
              Loading our services...
            </p>
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 px-6 py-12 text-center dark:border-red-900 dark:bg-red-950/20">
            <p className="text-red-600 dark:text-red-400">
              {error}
            </p>

            <button
              onClick={fetchServices}
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 font-semibold text-white transition hover:bg-blue-700"
            >
              <FiRefreshCw />
              Try Again
            </button>
          </div>
        ) : services.length === 0 ? (
          <div className="rounded-2xl border border-gray-200 bg-white px-6 py-16 text-center dark:border-gray-800 dark:bg-gray-900">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              Services Coming Soon
            </h2>

            <p className="mt-3 text-gray-500 dark:text-gray-400">
              We are preparing our services. Please check back soon.
            </p>

            <Link
              to="/contact"
              className="mt-6 inline-flex items-center gap-2 font-semibold text-blue-600 hover:text-blue-700"
            >
              Contact BONETECH
              <FiArrowRight />
            </Link>
          </div>
        ) : (
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {services.map((service) => {
              const Icon =
                iconMap[service.title?.toLowerCase()] || FiCode;

              return (
                <article
                  key={service._id}
                  className="group overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition duration-300 hover:-translate-y-2 hover:border-blue-200 hover:shadow-xl dark:border-gray-800 dark:bg-gray-900 dark:hover:border-blue-900"
                >
                  {service.image && (
                    <div className="overflow-hidden">
                      <img
                        src={service.image}
                        alt={service.title}
                        loading="lazy"
                        className="h-52 w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                    </div>
                  )}

                  <div className="p-7">
                    <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-blue-100 text-2xl text-blue-700 dark:bg-blue-900/40 dark:text-blue-400">
                      <Icon />
                    </div>

                    <h2 className="mt-6 text-xl font-bold text-gray-900 dark:text-white">
                      {service.title}
                    </h2>

                    <p className="mt-3 leading-relaxed text-gray-600 dark:text-gray-400">
                      {service.shortDescription}
                    </p>

                    {service.features?.length > 0 && (
                      <ul className="mt-6 space-y-3">
                        {service.features.map((feature, index) => (
                          <li
                            key={`${service._id}-feature-${index}`}
                            className="flex items-start gap-3 text-sm text-gray-600 dark:text-gray-300"
                          >
                            <FiCheckCircle className="mt-1 shrink-0 text-blue-600" />
                            <span>{feature}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                    {service.technologies?.length > 0 && (
                      <div className="mt-6">
                        <p className="mb-3 text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                          Technologies
                        </p>

                        <div className="flex flex-wrap gap-2">
                          {service.technologies.map((technology, index) => (
                            <span
                              key={`${service._id}-tech-${index}`}
                              className="rounded-full bg-gray-100 px-3 py-1.5 text-xs font-medium text-gray-700 dark:bg-gray-800 dark:text-gray-300"
                            >
                              {technology}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    <Link
                      to="/contact"
                      className="mt-8 inline-flex items-center gap-2 font-semibold text-blue-600 transition hover:gap-3 hover:text-blue-700 dark:text-blue-400"
                    >
                      Request This Service
                      <FiArrowRight />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* ================= CALL TO ACTION ================= */}
      <section className="relative overflow-hidden bg-blue-700 px-6 py-20 text-center text-white">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,rgba(255,255,255,0.12),transparent_40%)]" />

        <div className="relative mx-auto max-w-4xl">
          <p className="font-semibold uppercase tracking-[0.2em] text-blue-200">
            Let's Build Something Great
          </p>

          <h2 className="mt-4 text-3xl font-bold md:text-5xl">
            Have a Project in Mind?
          </h2>

          <p className="mx-auto mt-5 max-w-2xl leading-8 text-blue-100">
            Whether you need a website, application, cloud solution
            or ICT consultation, let's discuss how BONETECH can
            help bring your ideas to life.
          </p>

          <Link
            to="/contact"
            className="mt-8 inline-flex items-center gap-3 rounded-xl bg-white px-7 py-3.5 font-semibold text-blue-700 transition hover:-translate-y-1 hover:bg-gray-100"
          >
            Contact Us
            <FiArrowRight />
          </Link>
        </div>
      </section>
    </div>
  );
}

export default Services;
