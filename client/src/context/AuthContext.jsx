
import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from "react";

import api from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Synchronize authenticated user with local storage.
  const updateUser = useCallback((userData) => {
    setUser(userData);

    if (userData) {
      localStorage.setItem("baphin-user", JSON.stringify(userData));
    } else {
      localStorage.removeItem("baphin-user");
    }
  }, []);

  // Verify and restore session when application loads.
  useEffect(() => {
    let active = true;

    const verifySession = async () => {
      const token = localStorage.getItem("baphin-token");

      if (!token) {
        localStorage.removeItem("baphin-user");

        if (active) {
          setUser(null);
          setLoading(false);
        }

        return;
      }

      try {
        const response = await api.get("/auth/me");

        if (!active) return;

        if (!response.data?.user) {
          throw new Error("Unable to retrieve authenticated user.");
        }

        updateUser(response.data.user);
      } catch (error) {
        console.error(
          "Session verification failed:",
          error.response?.data?.message || error.message
        );

        if (active) {
          setUser(null);
          localStorage.removeItem("baphin-user");
          localStorage.removeItem("baphin-token");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    verifySession();

    return () => {
      active = false;
    };
  }, [updateUser]);

  // Login.
  const login = (userData, token) => {
    if (!userData || !token) {
      console.error("Login requires both user data and a token.");
      return false;
    }

    localStorage.setItem("baphin-token", token);
    updateUser(userData);

    return true;
  };

  // Refresh current user details from backend.
  const refreshUser = useCallback(async () => {
    const token = localStorage.getItem("baphin-token");

    if (!token) {
      logout();
      return null;
    }

    try {
      const response = await api.get("/auth/me");
      const authenticatedUser = response.data?.user;

      if (!authenticatedUser) {
        throw new Error("User information was not returned.");
      }

      updateUser(authenticatedUser);

      return authenticatedUser;
    } catch (error) {
      console.error("Unable to refresh user:", error);
      throw error;
    }
  }, [updateUser]);

  // Logout.
  const logout = useCallback(() => {
    localStorage.removeItem("baphin-token");
    localStorage.removeItem("baphin-user");
    setUser(null);
  }, []);

  const isAuthenticated = Boolean(user);

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser: updateUser,
        login,
        logout,
        refreshUser,
        isAuthenticated,
        loading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}

