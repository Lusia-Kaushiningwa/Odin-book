import { createContext, useContext, useEffect, useState } from "react";
import { api } from "./api";

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/auth/me").then((d) => setUser(d.user)).finally(() => setLoading(false));
  }, []);

  const login = async (username, password) => setUser((await api.post("/auth/login", { username, password })).user);
  const register = async (form) => setUser((await api.post("/auth/register", form)).user);
  const guest = async () => setUser((await api.post("/auth/guest")).user);
  const logout = async () => {
    await api.post("/auth/logout");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, setUser, loading, login, register, guest, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
