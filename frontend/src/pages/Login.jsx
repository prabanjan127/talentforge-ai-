import { useAuth } from "../contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { useEffect } from "react";

export default function Login() {
  const { user, login, isDemoMode } = useAuth();
  const nav = useNavigate();
  useEffect(() => { if (user) nav("/"); }, [user, nav]);

  return (
    <div className="min-h-[80vh] flex items-center justify-center p-6">
      <div className="max-w-md w-full border rounded-xl p-8 text-center shadow">
        <h1 className="text-3xl font-bold mb-2">Welcome to TalentForge AI</h1>
        <p className="text-gray-600 mb-6">Your authenticated AI career coach — powered by Gemini, secured by Firebase.</p>
        {isDemoMode && <p className="text-xs bg-amber-50 border border-amber-200 rounded p-2 mb-4">Demo mode: Click below to continue as demo user. Configure Firebase for real Google SSO.</p>}
        <button onClick={login} className="w-full py-3 bg-black text-white rounded-lg font-medium">{isDemoMode ? "Continue as Demo User" : "Sign in with Google"}</button>
        <p className="text-xs text-gray-400 mt-4">Single sign-on via Firebase Authentication. No passwords stored.</p>
      </div>
    </div>
  );
}
