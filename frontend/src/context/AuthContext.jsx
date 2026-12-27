import { createContext, useContext, useEffect, useState } from "react";
import { clearSession, getMe, getSession, saveSession } from "../api";

const AuthContext = createContext(null);

// Shares the logged-in user with every component in the app.
export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => getSession()?.user || null);

  const startSession = (session) => {
    saveSession(session);
    setUser(session.user);
  };

  const logout = () => {
    clearSession();
    setUser(null);
  };

  useEffect(() => {
    window.addEventListener("session-expired", logout);
    // Check that the saved login still works. A 401 reply logs the user out.
    if (getSession()) getMe().catch(() => {});
    return () => window.removeEventListener("session-expired", logout);
  }, []);

  return (
    <AuthContext.Provider value={{ user, startSession, logout }}>{children}</AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
