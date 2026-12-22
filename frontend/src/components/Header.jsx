import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import logoWordmark from "../assets/logo-wordmark.png";

export default function Header() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/");
  }

  return (
    <header className="flex items-center justify-between py-6">
      <Link to="/" className="flex items-center">
        <img src={logoWordmark} alt="Matchly.ai" className="h-24 w-auto object-contain" />
      </Link>

      {user ? (
        <div className="flex items-center gap-4">
          <Link
            to="/dashboard"
            className="text-sm font-medium text-slate-600 hover:text-brand transition"
          >
            Dashboard
          </Link>
          <Link
            to="/profile"
            className="text-sm font-medium text-slate-700 hover:text-brand transition"
          >
            {user.name}
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition"
          >
            Logout
          </button>
        </div>
      ) : (
        <p className="hidden sm:block text-sm text-muted">
          See exactly how your resume reads against a real job description
        </p>
      )}
    </header>
  );
}
