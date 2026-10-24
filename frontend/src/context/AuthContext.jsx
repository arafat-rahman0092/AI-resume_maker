import React, { createContext, useContext, useState, useEffect } from "react";
import api from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem("resume_ai_token"));
  const [loading, setLoading] = useState(true);

  // Validate token and fetch user on load
  useEffect(() => {
    async function checkAuth() {
      const storedToken = localStorage.getItem("resume_ai_token");
      if (!storedToken) {
        setLoading(false);
        return;
      }

      try {
        const res = await api.get("/api/auth/me");
        if (res.data?.success && res.data.user) {
          setUser(res.data.user);
          setToken(storedToken);
        } else {
          logout();
        }
      } catch (err) {
        console.error("Auth check failed:", err);
        logout();
      } finally {
        setLoading(false);
      }
    }

    checkAuth();
  }, []);

  const login = async (email, password) => {
    const res = await api.post("/api/auth/login", { email, password });
    if (res.data?.success && res.data.token) {
      const newToken = res.data.token;
      const newUser = res.data.user;
      localStorage.setItem("resume_ai_token", newToken);
      setToken(newToken);
      setUser(newUser);
      return newUser;
    }
    throw new Error("Login failed. No token received.");
  };

  const signup = async (name, email, password) => {
    const res = await api.post("/api/auth/signup", { name, email, password });
    if (res.data?.success && res.data.token) {
      const newToken = res.data.token;
      const newUser = res.data.user;
      localStorage.setItem("resume_ai_token", newToken);
      setToken(newToken);
      setUser(newUser);
      return newUser;
    }
    throw new Error("Signup failed. No token received.");
  };

  const logout = () => {
    localStorage.removeItem("resume_ai_token");
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: !!user,
        login,
        signup,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
