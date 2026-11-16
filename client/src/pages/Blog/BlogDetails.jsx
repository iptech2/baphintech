
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../../services/api";

function BlogDetails() {
  const { slug } = useParams();

  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchBlog = async () => {
      try {
        setLoading(true);
        setError("");
        setBlog(null);

        const response = await api.get(
          `/blogs/${encodeURIComponent(slug)}`
        );

        const result = response.data;

        const article =
          result?.blog ||
          result?.data ||
          result?.article ||
          result;

        if (!article || !article.title) {
          throw new Error("Article not found");
        }

        setBlog(article);
      } catch (err) {
        console.error("Failed to load article:", err);
        setError("Article not found or unavailable.");
      } finally {
        setLoading(false);
      }
    };

    if (slug) fetchBlog();
  }, [slug]);

  // SEO and social sharing metadata
  useEffect(() => {
    if (!blog) return;

    const previousTitle = document.title;
    const previousMeta = [];

    const updateMeta = (attribute, key, content) => {
      let element = document.head.querySelector(
        `meta[${attribute}="${key}"]`
      );

      const existed = Boolean(element);

      if (!element) {
        element = document.createElement("meta");
        element.setAttribute(attribute, key);
        document.head.appendChild(element);
      }

      previousMeta.push({
        element,
        existed,
        previousContent: element.getAttribute("content"),
      });

      element.setAttribute("content", content);
    };

    const pageTitle = blog.seoTitle || blog.title;
    const pageDescription =
      blog.seoDescription || blog.excerpt || "";
    const socialImage =
      blog.socialImage || blog.featuredImage || "";

    document.title = `${pageTitle} | BONETECH`;

    // Standard SEO metadata
    updateMeta("name", "description", pageDescription);

    // Open Graph metadata
    updateMeta("property", "og:type", "article");
    updateMeta("property", "og:title", pageTitle);
    updateMeta("property", "og:description", pageDescription);
    updateMeta("property", "og:url", window.location.href);

    if (socialImage) {
      updateMeta("property", "og:image", socialImage);
    }

    updateMeta("property", "og:site_name", "BONETECH");

    // Twitter metadata
    updateMeta(
      "name",
      "twitter:card",
      socialImage ? "summary_large_image" : "summary"
    );
    updateMeta("name", "twitter:title", pageTitle);
    updateMeta("name", "twitter:description", pageDescription);

    if (socialImage) {
      updateMeta("name", "twitter:image", socialImage);
    }

    return () => {
      document.title = previousTitle;

      previousMeta.forEach(
        ({ element, existed, previousContent }) => {
          if (existed) {
            if (previousContent === null) {
              element.removeAttribute("content");
            } else {
              element.setAttribute("content", previousContent);
            }
          } else {
            element.remove();
          }
        }
      );
    };
  }, [blog]);

  // Share article
  const shareArticle = async () => {
    const shareData = {
      title: blog.title,
      text: blog.excerpt,
      url: window.location.href,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        await navigator.clipboard.writeText(window.location.href);
        alert("Article link copied!");
      }
    } catch (err) {
      if (err.name !== "AbortError") {
        console.error("Sharing failed:", err);
      }
    }
  };

  // Loading State
  if (loading) {
    return (
      <section className="flex min-h-screen flex-col items-center justify-center bg-white px-6 py-24 dark:bg-slate-900">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-blue-200 border-t-blue-600" />

        <p className="mt-5 text-slate-500 dark:text-slate-400">
          Loading BONETECH article...
        </p>
      </section>
    );
  }

  // Error State
  if (error || !blog) {
    return (
      <section className="min-h-screen bg-white px-6 py-24 dark:bg-slate-900">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-sm font-bold uppercase tracking-widest text-blue-600">
            BONETECH Insights
          </p>

          <h1 className="mt-4 text-3xl font-bold text-slate-900 dark:text-white">
            Article unavailable
          </h1>

          <p className="mt-4 text-slate-600 dark:text-slate-400">
            {error}
          </p>

          <Link
            to="/blog"
            className="mt-8 inline-block rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white transition hover:bg-blue-700"
          >
            Back to Blog
          </Link>
        </div>
      </section>
    );
  }

  return (
    <article className="min-h-screen bg-white px-6 py-16 dark:bg-slate-900">
      <div className="mx-auto max-w-4xl">
        {/* Back Navigation */}
        <Link
          to="/blog"
          className="inline-flex items-center font-semibold text-blue-600 transition hover:text-blue-700"
        >
          ← Back to Blog
        </Link>

        <div className="mt-10">
          {/* Brand */}
          <p className="text-sm font-bold uppercase tracking-[0.25em] text-blue-600">
            BONETECH Insights
          </p>

          {/* Category */}
          <p className="mt-5 text-sm font-bold uppercase tracking-widest text-blue-600">
            {blog.category || "Technology"}
          </p>

          {/* Article Title */}
          <h1 className="mt-4 text-3xl font-extrabold leading-tight text-slate-900 sm:text-5xl dark:text-white">
            {blog.title}
          </h1>

          {/* Article Information */}
          <div className="mt-6 flex flex-wrap items-center gap-4 text-sm text-slate-500 dark:text-slate-400">
            <span>By {blog.author || "BONETECH"}</span>

            {blog.publishedAt && (
              <span>
                {new Date(blog.publishedAt).toLocaleDateString()}
              </span>
            )}
          </div>

          {/* Featured Image */}
          {blog.featuredImage ? (
            <img
              src={blog.featuredImage}
              alt={blog.title}
              className="mt-10 max-h-[500px] w-full rounded-2xl object-cover"
            />
          ) : (
            <div className="mt-10 flex min-h-64 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-900">
              <div className="text-center">
                <h2 className="text-4xl font-extrabold text-white">
                  BONETECH
                </h2>

                <p className="mt-3 text-sm font-semibold uppercase tracking-widest text-blue-100">
                  Innovate • Develop • Transform
                </p>
              </div>
            </div>
          )}

          {/* Article Excerpt */}
          {blog.excerpt && (
            <p className="mt-10 text-lg leading-9 text-slate-600 dark:text-slate-300">
              {blog.excerpt}
            </p>
          )}

          {/* Article Content */}
          <div className="mt-8 whitespace-pre-line break-words text-base leading-9 text-slate-700 dark:text-slate-300">
            {blog.content}
          </div>

          {/* Article Tags */}
          {blog.tags?.length > 0 && (
            <div className="mt-10 flex flex-wrap gap-2">
              {blog.tags.map((tag, index) => (
                <span
                  key={index}
                  className="rounded-full bg-blue-50 px-4 py-2 text-sm text-blue-700 dark:bg-blue-950 dark:text-blue-300"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}

          {/* Share Article */}
          <div className="mt-12 border-t border-slate-200 pt-8 dark:border-slate-700">
            <div className="flex flex-wrap items-center justify-between gap-5">
              <div>
                <h3 className="font-bold text-slate-900 dark:text-white">
                  Enjoyed this article?
                </h3>

                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  Share these insights with others.
                </p>
              </div>

              <button
                onClick={shareArticle}
                className="rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white transition hover:bg-blue-700"
              >
                Share Article
              </button>
            </div>
          </div>

          {/* Brand Footer */}
          <div className="mt-12 rounded-2xl bg-slate-50 p-8 text-center dark:bg-slate-800">
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">
              BONETECH
            </h3>

            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              Baphin Open Network Entrepreneur
            </p>

            <p className="mt-2 text-xs font-semibold uppercase tracking-widest text-blue-600">
              Innovate • Develop • Transform
            </p>
          </div>
        </div>
      </div>
    </article>
  );
}

export default BlogDetails;
