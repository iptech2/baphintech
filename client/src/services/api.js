
import axios from "axios";

const api = axios.create({
  baseURL:
    import.meta.env.VITE_API_URL ||
    "http://localhost:5000/api",
  withCredentials: true,
});

// Attach JWT and configure request content type.
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("baphin-token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // Let the browser/Axios generate the multipart boundary.
    if (config.data instanceof FormData) {
      delete config.headers["Content-Type"];
      delete config.headers["content-type"];
    } else if (
      config.data &&
      typeof config.data === "object" &&
      !(config.data instanceof Blob)
    ) {
      config.headers["Content-Type"] = "application/json";
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Handle authentication failures.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const message = error.response?.data?.message;

    if (
      status === 401 &&
      (
        message === "Invalid or expired token" ||
        message === "Authentication required" ||
        message === "User no longer exists"
      )
    ) {
      localStorage.removeItem("baphin-user");
      localStorage.removeItem("baphin-token");

      if (
        window.location.pathname !== "/login" &&
        window.location.pathname !== "/register"
      ) {
        window.location.href = "/login";
      }
    }

    return Promise.reject(error);
  }
);

export default api;
