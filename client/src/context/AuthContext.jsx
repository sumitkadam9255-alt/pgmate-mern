import { createContext, useContext, useEffect, useState } from "react";
import api from "../api";

const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    if (!localStorage.getItem("pgmate_token")) { setLoading(false); return; }
    api.get("/auth/me").then(({data}) => setUser(data.user)).catch(() => localStorage.removeItem("pgmate_token")).finally(() => setLoading(false));
  }, []);
  async function login(credentials) {
    const {data} = await api.post("/auth/login", credentials);
    localStorage.setItem("pgmate_token", data.token); setUser(data.user); return data.user;
  }
  async function register(details) {
    const {data} = await api.post("/auth/register", details);
    localStorage.setItem("pgmate_token", data.token); setUser(data.user); return data.user;
  }
  function logout() { localStorage.removeItem("pgmate_token"); setUser(null); }
  return <AuthContext.Provider value={{user,loading,login,register,logout}}>{children}</AuthContext.Provider>;
}
export const useAuth = () => useContext(AuthContext);
