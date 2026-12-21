import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("ims_access_token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

let refreshPromise = null;

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (
      error.response?.status !== 401 ||
      originalRequest?._retry ||
      originalRequest?.url?.includes("/auth/login") ||
      originalRequest?.url?.includes("/auth/refresh")
    ) {
      return Promise.reject(error);
    }

    const refreshToken = localStorage.getItem("ims_refresh_token");

    if (!refreshToken) {
      clearSession();
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    try {
      if (!refreshPromise) {
        refreshPromise = axios.post(`${api.defaults.baseURL}/auth/refresh`, {
          refreshToken,
        });
      }

      const response = await refreshPromise;
      const data = response.data.data;

      localStorage.setItem("ims_access_token", data.accessToken);
      localStorage.setItem("ims_refresh_token", data.refreshToken);

      originalRequest.headers.Authorization = `Bearer ${data.accessToken}`;

      return api(originalRequest);
    } catch (refreshError) {
      clearSession();
      window.location.assign("/login");
      return Promise.reject(refreshError);
    } finally {
      refreshPromise = null;
    }
  },
);

export function clearSession() {
  localStorage.removeItem("ims_access_token");
  localStorage.removeItem("ims_refresh_token");
}

export async function updateProfile(data) {
  const response = await api.patch("/auth/me", data);
  return response.data.data.user;
}

export default api;
