// import axios from 'axios';
// import { Platform } from 'react-native';
// import AsyncStorage from '@react-native-async-storage/async-storage';

// const configuredBaseUrl = process.env.EXPO_PUBLIC_API_URL?.replace(/\/$/, '');
// const host =
//   Platform.OS === 'android'
//     ? '10.0.2.2'
//     : 'localhost';

// const api = axios.create({
//   baseURL: configuredBaseUrl || `http://${host}:5000/api`,
//   timeout: 10000,
//   headers: {
//     'Content-Type': 'application/json',
//   },
// });

// api.interceptors.request.use(async (config) => {
//   const token = await AsyncStorage.getItem('stockpilot_token');
//   if (token) config.headers.Authorization = `Bearer ${token}`;
//   return config;
// });

// api.interceptors.response.use(
//   (response) => response,
//   (error) => {
//     const message =
//       error.response?.data?.message ||
//       error.message ||
//       'Unable to connect to the API';
//     return Promise.reject(new Error(message));
//   },
// );

// export default api;

import axios from "axios";
import { Platform } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

const configuredBaseUrl = process.env.EXPO_PUBLIC_API_URL?.replace(/\/$/, "");

// API URL configuration
const API_BASE_URL =
  configuredBaseUrl ||
  (Platform.OS === "android"
    ? "http://10.0.2.2:5000/api"
    : "http://127.0.0.1:5000/api");

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

// Request interceptor
api.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem("stockpilot_token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      await AsyncStorage.removeItem("stockpilot_token");
      await AsyncStorage.removeItem("stockpilot_user");
    }

    const message =
      error.response?.data?.message ||
      error.message ||
      "Unable to connect to the API";

    return Promise.reject(new Error(message));
  }
);

export default api;
