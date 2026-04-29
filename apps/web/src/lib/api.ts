import axios from "axios";

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";

/** Instance Axios configurée avec le token JWT stocké en localStorage */
export const api = axios.create({ baseURL: BASE_URL });

// Injecte automatiquement le token Bearer à chaque requête
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("tapx_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Redirige vers /login si le token est expiré
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem("tapx_token");
      window.location.href = "/login";
    }
    return Promise.reject(err);
  }
);
