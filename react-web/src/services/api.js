// import axios from "axios";

// const api = axios.create({
//   baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
//   headers: { "Content-Type": "application/json" },
//   timeout: 15000
// });

// api.interceptors.request.use((config) => {
//   const token = localStorage.getItem("stockpilot_token");
//   if (token) config.headers.Authorization = `Bearer ${token}`;
//   return config;
// });

// api.interceptors.response.use(
//   (response) => response,
//   (error) => {
//     if (error.response?.status === 401) {
//       localStorage.removeItem("stockpilot_token");
//       localStorage.removeItem("stockpilot_user");
//     }
//     return Promise.reject(error);
//   }
// );

// export const getErrorMessage = (error) =>
//   error.response?.data?.message || error.message || "Something went wrong";
// export default api;


import axios from "axios";

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://127.0.0.1:5000/api";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
  timeout: 15000,
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("stockpilot_token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("stockpilot_token");
      localStorage.removeItem("stockpilot_user");
    }

    return Promise.reject(error);
  }
);

export const getErrorMessage = (error) =>
  error.response?.data?.message ||
  error.message ||
  "Something went wrong";

export default api;
