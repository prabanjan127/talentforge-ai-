import { useAuth } from "../contexts/AuthContext";
import { Link } from "react-router-dom";

export default function Navbar() {
  const { user, logout } = useAuth();
  return (
    <nav className="flex items-center justify-between px-6 py-3 border-b bg-white sticky top-0 z-10">
      <Link to="/" className="font-bold text-xl">TalentForge AI</Link>
      <div className="flex gap-4 items-center">
        {user ? (
          <>
            <span className="text-sm text-gray-600">{user.email}</span>
            <button onClick={logout} className="px-3 py-1 bg-gray-900 text-white rounded text-sm">Logout</button>
          </>
        ) : (
          <Link to="/login" className="px-3 py-1 bg-black text-white rounded text-sm">Login</Link>
        )}
      </div>
    </nav>
  );
}
