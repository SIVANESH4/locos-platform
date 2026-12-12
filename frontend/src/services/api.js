
import axios from "axios";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000/api";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

const refreshApi = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

let refreshPromise = null;

export const clearAuthTokens = () => {
  localStorage.removeItem("access_token");
  localStorage.removeItem("refresh_token");
};

export const refreshAccessToken = async () => {
  const refreshToken = localStorage.getItem("refresh_token");

  if (!refreshToken) {
    clearAuthTokens();
    throw new Error("No refresh token available.");
  }

  if (!refreshPromise) {
    refreshPromise = refreshApi
      .post("/auth/token/refresh/", {
        refresh: refreshToken,
      })
      .then((response) => {
        const newAccessToken = response.data.access;

        if (!newAccessToken) {
          throw new Error(
            "Refresh response did not contain an access token."
          );
        }

        localStorage.setItem("access_token", newAccessToken);

        if (response.data.refresh) {
          localStorage.setItem(
            "refresh_token",
            response.data.refresh
          );
        }

        return newAccessToken;
      })
      .catch((error) => {
        const isInvalidRefreshToken =
          error.response?.data?.code === "token_not_valid";

        if (isInvalidRefreshToken) {
          clearAuthTokens();
        }

        throw error;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }

  return refreshPromise;
};

api.interceptors.request.use(
  (config) => {
    // Let the browser/Axios generate the multipart boundary.
    if (
      typeof FormData !== "undefined" &&
      config.data instanceof FormData
    ) {
      config.headers.delete("Content-Type");
    }

    const accessToken = localStorage.getItem("access_token");

    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (!originalRequest) {
      return Promise.reject(error);
    }

    const isTokenInvalid =
      error.response?.data?.code === "token_not_valid";

    const excludedUrls = [
      "/auth/login/",
      "/auth/register/",
      "/auth/token/refresh/",
    ];

    const isExcludedRequest = excludedUrls.some((url) =>
      originalRequest.url?.includes(url)
    );

    if (
      !isTokenInvalid ||
      originalRequest._retry ||
      isExcludedRequest
    ) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    try {
      const newAccessToken = await refreshAccessToken();

      originalRequest.headers = originalRequest.headers || {};
      originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;

      return api(originalRequest);
    } catch (refreshError) {
      return Promise.reject(refreshError);
    }
  }
);

export default api;
