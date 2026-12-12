
import { createContext, useContext, useEffect, useState } from "react";

import api, {
  refreshAccessToken,
  clearAuthTokens,
} from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initializeAuth = async () => {
      const accessToken = localStorage.getItem("access_token");
      const refreshToken = localStorage.getItem("refresh_token");

      if (!accessToken && !refreshToken) {
        setLoading(false);
        return;
      }

      try {
        // Restore an access token if only the refresh token exists.
        if (!accessToken && refreshToken) {
          await refreshAccessToken();
        }

        const response = await api.get("/auth/me/");
        setUser(response.data);
      } catch (error) {
        setUser(null);

        // Clear credentials only when the refresh token is invalid.
        // Temporary network/server errors should not destroy the session.
        if (error.response?.data?.code === "token_not_valid") {
          clearAuthTokens();
        }
      } finally {
        setLoading(false);
      }
    };

    initializeAuth();
  }, []);

  const logout = () => {
    setUser(null);
    clearAuthTokens();
  };

  const value = {
    user,
    setUser,
    loading,
    isAuthenticated: !!user,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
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
