import { createContext, useContext, useEffect, useMemo, useState } from "react";
import api from "../services/api";

const AppContext = createContext(null);
export function AppProvider({ children }) {
  const [theme, setTheme] = useState(() => {
    const stored = localStorage.getItem("stockpilot_theme");
    if (stored === "light" || stored === "dark") return stored;
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  });
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem("stockpilot_user")); } catch { return null; }
  });
  const [notice, setNotice] = useState("");
  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    document.documentElement.style.colorScheme = theme;
    localStorage.setItem("stockpilot_theme", theme);
  }, [theme]);
  const login = async (email, password) => {
    const { data } = await api.post("/auth/login", { email, password });
    const token = data.token || data.accessToken;
    if (token) localStorage.setItem("stockpilot_token", token);
    const profile = data.user || { name: email.split("@")[0], email };
    localStorage.setItem("stockpilot_user", JSON.stringify(profile));
    setUser(profile);
    return profile;
  };
  const logout = () => {
    localStorage.removeItem("stockpilot_token");
    localStorage.removeItem("stockpilot_user");
    setUser(null);
  };
  const value = useMemo(
    () => ({ user, login, logout, notice, setNotice, theme, setTheme }),
    [user, notice, theme],
  );
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
export const useApp = () => useContext(AppContext);
