import axios from "axios";
import { getAccessToken, removeTokens } from "../utils/token.service";

const baseURL =
  (import.meta.env.VITE_API_URL as string | undefined) ??
  "https://master-backend-6hbj.onrender.com/api/v1";

const axiosInstance = axios.create({
  baseURL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 60 * 1000,
});

// Attach the latest token to every request.
axiosInstance.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// The backend issues a single JWT with no refresh flow — on 401 we clear the
// session and bounce to login (except when the failing call IS the login).
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const isLoginRequest = error?.config?.url?.includes("/auth/login");

    if (status === 401 && !isLoginRequest) {
      removeTokens();
      if (window.location.pathname !== "/login") {
        window.location.href = "/login";
      }
    }

    return Promise.reject(error);
  },
);

export default axiosInstance;
