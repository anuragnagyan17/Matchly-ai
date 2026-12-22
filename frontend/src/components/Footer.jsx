import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import logoWordmark from "../assets/logo-wordmark.png";

export default function Footer() {
  const { user } = useAuth();

  return (
    <footer className="mt-auto border-t border-border">
      <div className="max-w-5xl mx-auto px-4 sm:px-8 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
          {/* Column 1: Logo & Tagline */}
          <div>
            <Link to="/" className="inline-block">
              <img
                src={logoWordmark}
                alt="Matchly.ai"
                className="h-9 w-auto object-contain"
              />
            </Link>
            <p className="mt-3 text-sm text-muted max-w-xs">
              Know your real match score before you apply
            </p>
            <p className="hidden sm:block mt-4 text-xs text-muted">
              © 2026 Matchly.ai
            </p>
          </div>

          {/* Column 2: Product */}
          <div>
            <h3 className="text-sm font-semibold text-ink">Product</h3>
            <ul className="mt-3 space-y-2.5 text-sm text-muted">
              <li>
                <a
                  href="/#how-it-works"
                  className="hover:text-ink transition-colors"
                >
                  Features
                </a>
              </li>
              <li>
                <a
                  href="/#how-it-works"
                  className="hover:text-ink transition-colors"
                >
                  How it works
                </a>
              </li>
              <li>
                <Link
                  to={user ? "/dashboard" : "/login"}
                  className="hover:text-ink transition-colors"
                >
                  Dashboard
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Account */}
          <div>
            <h3 className="text-sm font-semibold text-ink">Account</h3>
            <ul className="mt-3 space-y-2.5 text-sm text-muted">
              <li>
                <Link to="/login" className="hover:text-ink transition-colors">
                  Log in
                </Link>
              </li>
              <li>
                <Link
                  to="/register"
                  className="hover:text-ink transition-colors"
                >
                  Get started
                </Link>
              </li>
              <li>
                <Link
                  to="/contact"
                  className="hover:text-ink transition-colors"
                >
                  Contact
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Mobile copyright at the very bottom */}
        <p className="sm:hidden mt-8 pt-6 border-t border-border text-xs text-muted">
          © 2026 Matchly.ai
        </p>
      </div>
    </footer>
  );
}
