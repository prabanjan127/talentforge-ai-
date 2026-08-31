import { createContext, useContext, useEffect, useState } from "react";
import { onAuthStateChanged, signInWithPopup, signOut } from "firebase/auth";
import { auth, googleProvider, isDemoMode } from "../firebase";

const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx);

const DEMO_USER = {
  uid: "demo-user-123",
  email: "demo@talentforge.ai",
  displayName: "Demo User",
  photoURL: null,
  getIdToken: async () => "demo-token",
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(isDemoMode ? DEMO_USER : null);
  const [loading, setLoading] = useState(!isDemoMode);
  const [token, setToken] = useState(isDemoMode ? "demo-token" : null);

  useEffect(() => {
    if (isDemoMode) {
      setLoading(false);
      return;
    }
    return onAuthStateChanged(auth, async (u) => {
      setUser(u);
      if (u) setToken(await u.getIdToken());
      else setToken(null);
      setLoading(false);
    });
  }, []);

  const login = async () => {
    if (isDemoMode) {
      setUser(DEMO_USER);
      setToken("demo-token");
      return;
    }
    const res = await signInWithPopup(auth, googleProvider);
    setToken(await res.user.getIdToken());
  };
  const logout = async () => {
    if (isDemoMode) {
      setUser(null);
      setToken(null);
      // auto re-login demo for ease? keep logged out state
      return;
    }
    return signOut(auth);
  };

  return <Ctx.Provider value={{ user, token, loading, login, logout, isDemoMode }}>{children}</Ctx.Provider>;
}
