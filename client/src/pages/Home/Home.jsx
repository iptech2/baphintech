
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  FaArrowRight,
  FaCode,
  FaMobileAlt,
  FaCloud,
  FaLightbulb,
  FaCheckCircle,
} from "react-icons/fa";

import api from "../../services/api";

// Default homepage code window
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

// Syntax highlighting while preserving the original editor colours
const highlightCode = (code) => {
  const tokenPattern =
    /(\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|\b(?:const|let|var|return|function|async|await|new|class|if|else|import|from|export|default|true|false|null|undefined|try|catch|throw|this)\b|\b[A-Za-z_$][\w$]*(?=\s*\()|\b\d+(?:\.\d+)?\b)/g;

  return code.split(tokenPattern).filter((part) => part !== "").map((part, index) => {
    let className = "text-slate-200";

    if (/^(\/\/|\/\*)/.test(part)) {
      className = "text-slate-500";
    } else if (/^("|'|`)/.test(part)) {
      className = "text-green-400";
    } else if (
      /^(const|let|var|return|function|async|await|new|class|if|else|import|from|export|default|true|false|null|undefined|try|catch|throw|this)$/.test(part)
    ) {
      className = "text-purple-400";
    } else if (/^\d/.test(part)) {
      className = "text-orange-400";
    } else if (/^[A-Za-z_$][\w$]*$/.test(part)) {
      className = "text-blue-400";
    }

    return (
      <span key={index} className={className}>
        {part}
      </span>
    );
  });
};

function Home() {
  const [websiteContent, setWebsiteContent] = useState([]);

  // Fetch publicly available website content
  useEffect(() => {
    const fetchWebsiteContent = async () => {
      try {
        const response = await api.get("/content");

        if (response.data?.success) {
          setWebsiteContent(response.data.content || []);
        } else {
          setWebsiteContent(response.data?.content || []);
        }
      } catch (error) {
        console.error("Failed to load website content:", error);
      }
    };

    fetchWebsiteContent();
  }, []);

  // Get content by section identifier
  const getSection = (section) =>
    websiteContent.find(
      (item) =>
        item.section?.toLowerCase() === section.toLowerCase()
    );

  const hero = getSection("hero");
  const servicesContent = getSection("services");
  const technologiesContent = getSection("technologies");
  const cta = getSection("cta");

  // Use saved Hero code window content, with default fallbacks
  const savedCodeWindow = hero?.content?.codeWindow || {};

  const codeWindow = {
    ...defaultCodeWindow,
    ...savedCodeWindow,
    filename:
      savedCodeWindow.filename || defaultCodeWindow.filename,
    language:
      savedCodeWindow.language || defaultCodeWindow.language,
    code:
      typeof savedCodeWindow.code === "string" &&
      savedCodeWindow.code.trim()
        ? savedCodeWindow.code
        : defaultCodeWindow.code,
    status:
      savedCodeWindow.status || defaultCodeWindow.status,
  };

  const services = [
    {
      icon: FaCode,
      title: "Web Development",
      description:
        "Modern, responsive and scalable websites and web applications built around your goals.",
    },
    {
      icon: FaMobileAlt,
      title: "Mobile Development",
      description:
        "Cross-platform mobile applications designed to provide smooth experiences on different devices.",
    },
    {
      icon: FaCloud,
      title: "Cloud Solutions",
      description:
        "Cloud deployment, infrastructure and application solutions using modern cloud technologies.",
    },
    {
      icon: FaLightbulb,
      title: "ICT Consultation",
      description:
        "Practical technology advice to help businesses and organizations choose and implement the right solutions.",
    },
  ];

  const technologies = [
    "React",
    "Node.js",
    "MongoDB",
    "MySQL",
    "Python",
    "Django",
    "Java",
    "Spring Boot",
    "AWS",
    "Docker",
  ];

  return (
    <div className="w-full overflow-hidden">
      {/* ================= HERO ================= */}
      <section className="relative overflow-hidden bg-slate-950 text-white">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(37,99,235,0.20),transparent_35%)]" />

        <div className="relative mx-auto grid min-h-[calc(100vh-73px)] w-full max-w-7xl items-center gap-10 px-4 py-14 sm:gap-16 sm:px-6 sm:py-20 lg:grid-cols-2 lg:py-24">

          {/* Hero Text */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="min-w-0"
          >
            <div className="mb-6 inline-flex max-w-full items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-4 py-2 text-xs text-blue-300 sm:text-sm">
              <span className="h-2 w-2 shrink-0 rounded-full bg-blue-400" />
              Innovate • Develop • Transform
            </div>

            <h1 className="max-w-3xl break-words text-4xl font-bold leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl">
              {hero?.title ? (
                hero.title
              ) : (
                <>
                  Building Digital
                  <span className="block text-blue-500">
                    Solutions
                  </span>
                  That Make an Impact.
                </>
              )}
            </h1>

            {hero?.subtitle && (
              <p className="mt-5 text-lg font-semibold text-blue-400 sm:text-xl">
                {hero.subtitle}
              </p>
            )}

            <p className="mt-7 max-w-2xl text-base leading-7 text-slate-300 sm:text-lg sm:leading-8">
              {hero?.description ||
                "BONETECH (Baphin Open Network Entrepreneur) is a technology brand focused on building practical, scalable and user-friendly digital solutions for businesses and individuals."}
            </p>

            <div className="mt-9 flex flex-wrap gap-3 sm:gap-4">
              <Link
                to={hero?.buttonLink || "/projects"}
                className="group inline-flex items-center gap-3 rounded-xl bg-blue-600 px-5 py-3.5 text-sm font-semibold text-white shadow-xl shadow-blue-600/20 transition hover:-translate-y-1 hover:bg-blue-700 sm:px-6 sm:text-base"
              >
                {hero?.buttonText || "Explore Our Work"}
                <FaArrowRight className="transition group-hover:translate-x-1" />
              </Link>

              <Link
                to="/contact"
                className="rounded-xl border border-slate-700 px-5 py-3.5 text-sm font-semibold text-white transition hover:border-blue-500 hover:bg-slate-900 sm:px-6 sm:text-base"
              >
                Let's Work Together
              </Link>
            </div>

            <div className="mt-12 flex flex-wrap gap-x-6 gap-y-3 text-xs text-slate-400 sm:gap-x-8 sm:text-sm">
              <span className="flex items-center gap-2">
                <FaCheckCircle className="shrink-0 text-blue-500" />
                Responsive Solutions
              </span>

              <span className="flex items-center gap-2">
                <FaCheckCircle className="shrink-0 text-blue-500" />
                Modern Technologies
              </span>

              <span className="flex items-center gap-2">
                <FaCheckCircle className="shrink-0 text-blue-500" />
                Client Focused
              </span>
            </div>
          </motion.div>

          {/* Hero Image or Code Window */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="block w-full min-w-0"
          >
            {hero?.image ? (
              <div className="overflow-hidden rounded-2xl border border-slate-800 shadow-2xl shadow-blue-950/30">
                <img
                  src={hero.image}
                  alt="BONETECH digital solutions"
                  className="h-64 w-full object-cover sm:h-[430px]"
                />
              </div>
            ) : (
              <div className="w-full min-w-0 rounded-2xl border border-slate-800 bg-slate-900 p-2 shadow-2xl shadow-blue-950/30 sm:p-3">
                <div className="min-w-0 rounded-xl border border-slate-800 bg-slate-950">
                  <div className="flex items-center gap-2 border-b border-slate-800 px-3 py-4 sm:px-5">
                    <span className="h-3 w-3 shrink-0 rounded-full bg-red-500" />
                    <span className="h-3 w-3 shrink-0 rounded-full bg-yellow-500" />
                    <span className="h-3 w-3 shrink-0 rounded-full bg-green-500" />

                    <span className="ml-2 min-w-0 truncate text-xs text-slate-500 sm:ml-4">
                      {codeWindow.filename}
                    </span>
                  </div>

                  <div className="min-w-0 overflow-x-auto p-3 font-mono text-xs leading-7 sm:p-7 sm:text-sm sm:leading-8">
                    <pre className="whitespace-pre">
                      <code>{highlightCode(codeWindow.code)}</code>
                    </pre>

                    <div className="mt-6 rounded-lg bg-blue-500/10 p-3 text-blue-400 sm:p-4">
                      ✓ {codeWindow.status}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      </section>

      {/* ================= SERVICES ================= */}
      <section className="bg-white py-16 dark:bg-slate-900 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="max-w-2xl">
            <p className="text-sm font-bold uppercase tracking-[0.25em] text-blue-600">
              What We Do
            </p>

            <h2 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl md:text-5xl">
              {servicesContent?.title ||
                "Technology solutions built for real needs."}
            </h2>

            <p className="mt-5 leading-7 text-slate-600 dark:text-slate-400">
              {servicesContent?.description ||
                "From websites and mobile applications to cloud infrastructure and ICT consulting, we help turn ideas into working digital solutions."}
            </p>
          </div>

          <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {services.map((service, index) => {
              const Icon = service.icon;

              return (
                <motion.div
                  key={service.title}
                  initial={{ opacity: 0, y: 25 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{
                    duration: 0.5,
                    delay: index * 0.1,
                  }}
                  className="group rounded-2xl border border-slate-200 bg-slate-50 p-6 transition duration-300 hover:-translate-y-2 hover:border-blue-200 hover:shadow-xl hover:shadow-slate-200/50 dark:border-slate-800 dark:bg-slate-950 dark:hover:border-blue-900 dark:hover:shadow-none sm:p-7"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-600/10 text-blue-600">
                    <Icon size={21} />
                  </div>

                  <h3 className="mt-6 text-xl font-bold text-slate-900 dark:text-white">
                    {service.title}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-400">
                    {service.description}
                  </p>

                  <Link
                    to="/services"
                    className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-blue-600"
                  >
                    Learn more
                    <FaArrowRight className="text-xs transition group-hover:translate-x-1" />
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================= TECHNOLOGIES ================= */}
      <section className="bg-slate-50 py-16 dark:bg-slate-950 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 text-center sm:px-6">
          <p className="text-sm font-bold uppercase tracking-[0.25em] text-blue-600">
            Technology Stack
          </p>

          <h2 className="mt-4 text-3xl font-bold text-slate-900 dark:text-white sm:text-4xl">
            {technologiesContent?.title ||
              "Tools We Use to Build Solutions"}
          </h2>

          {technologiesContent?.description && (
            <p className="mx-auto mt-4 max-w-2xl leading-7 text-slate-600 dark:text-slate-400">
              {technologiesContent.description}
            </p>
          )}

          <div className="mt-10 flex flex-wrap justify-center gap-3">
            {technologies.map((technology) => (
              <span
                key={technology}
                className="rounded-full border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 sm:px-5"
              >
                {technology}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ================= CTA ================= */}
      <section className="bg-blue-600 py-16 text-white sm:py-20">
        <div className="mx-auto max-w-5xl px-4 text-center sm:px-6">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl md:text-5xl">
            {cta?.title || "Have a technology idea?"}
          </h2>

          <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-blue-100 sm:text-lg sm:leading-8">
            {cta?.description ||
              "Whether you need a website, application, cloud solution or ICT consultation, let's discuss how technology can help you achieve your goals."}
          </p>

          <Link
            to={cta?.buttonLink || "/contact"}
            className="mt-8 inline-flex items-center gap-3 rounded-xl bg-white px-7 py-3.5 font-semibold text-blue-600 shadow-xl transition hover:-translate-y-1"
          >
            {cta?.buttonText || "Start a Conversation"}
            <FaArrowRight />
          </Link>
        </div>
      </section>
    </div>
  );
}

export default Home;
