import { useState } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useDemo } from "../context/DemoContext";
import { mockUser } from "../demoData";
import logoIcon from "../assets/logo-icon.png";
import logoWordmark from "../assets/logo-wordmark.png";

const STORAGE_KEY = "sidebar-collapsed";

function NavIcon({ name }) {
  const props = {
    width: 18,
    height: 18,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    className: "shrink-0",
  };

  switch (name) {
    case "Overview":
      return (
        <svg {...props}>
          <rect x="3" y="3" width="7" height="7" rx="1" />
          <rect x="14" y="3" width="7" height="7" rx="1" />
          <rect x="3" y="14" width="7" height="7" rx="1" />
          <rect x="14" y="14" width="7" height="7" rx="1" />
        </svg>
      );
    case "Resume Analysis":
      return (
        <svg {...props}>
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
          <line x1="16" y1="13" x2="8" y2="13" />
          <line x1="16" y1="17" x2="8" y2="17" />
        </svg>
      );
    case "Job Matches":
      return (
        <svg {...props}>
          <rect x="2" y="7" width="20" height="14" rx="2" />
          <path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2" />
        </svg>
      );
    case "Saved Jobs":
      return (
        <svg {...props}>
          <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
        </svg>
      );
    case "Resume Builder":
      return (
        <svg {...props}>
          <path d="M12 20h9" />
          <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
        </svg>
      );
    case "History":
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="10" />
          <polyline points="12 6 12 12 16 14" />
        </svg>
      );
    case "Settings":
    default:
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="3" />
          <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
        </svg>
      );
  }
}

const NAV_ITEMS = [
  { label: "Overview", path: "/dashboard" },
  { label: "Resume Analysis", path: "/dashboard?tab=analyze" },
  { label: "Job Matches", path: "/job-matches" },
  { label: "Saved Jobs", path: "/saved-jobs" },
  { label: "Resume Builder", path: null },
  { label: "History", path: "/history" },
  { label: "Settings", path: "/settings" },
];

function getInitials(name = "") {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() || "")
      .join("") || "U"
  );
}

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const { isDemoMode, exitDemoMode, demoToast } = useDemo();
  const navigate = useNavigate();
  const location = useLocation();
  const displayUser = isDemoMode ? mockUser : user;

  const [collapsed, setCollapsed] = useState(
    () => localStorage.getItem(STORAGE_KEY) !== "false"
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  function toggleCollapsed() {
    setCollapsed((prev) => {
      const next = !prev;
      localStorage.setItem(STORAGE_KEY, String(next));
      return next;
    });
  }

  function handleLogout() {
    if (isDemoMode) {
      exitDemoMode();
      navigate("/");
      return;
    }
    logout();
    navigate("/");
  }

  function isActive(item) {
    if (!item.path) return false;
    if (item.path === "/dashboard?tab=analyze") {
      return (
        location.pathname === "/dashboard" &&
        location.search.includes("tab=analyze")
      );
    }
    if (item.path === "/dashboard") {
      return (
        location.pathname === "/dashboard" &&
        !location.search.includes("tab=analyze")
      );
    }
    return location.pathname === item.path;
  }

  return (
    <div className="min-h-screen text-ink">
      {/* Floating vertical sidebar (tablet + desktop) */}
      <aside
        className={`hidden md:flex md:flex-col md:fixed md:top-4 md:bottom-4 md:left-4 z-30 bg-surface border border-border rounded-2xl shadow-sm py-4 transition-all duration-200 ${
          collapsed ? "md:w-16 px-2 items-center" : "md:w-60 px-3"
        }`}
      >
        <div
          className={`flex items-center ${
            collapsed ? "flex-col gap-3" : "justify-between gap-2 px-1"
          } mb-6 w-full`}
        >
          <Link to="/" className="flex items-center justify-center min-w-0">
            <img
              src={collapsed ? logoIcon : logoWordmark}
              alt="Matchly.ai"
              className={
                collapsed
                  ? "h-8 w-8 object-contain"
                  : "h-14 w-auto object-contain"
              }
            />
          </Link>

          <button
            type="button"
            onClick={toggleCollapsed}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="p-1.5 rounded-xl text-muted hover:text-ink hover:bg-slate-100 transition-colors shrink-0"
          >
            {collapsed ? "»" : "«"}
          </button>
        </div>

        <nav className="flex-1 space-y-1.5 w-full">
          {NAV_ITEMS.map((item) => {
            const active = isActive(item);
            if (!item.path) {
              return (
                <div
                  key={item.label}
                  className={`relative group flex items-center ${
                    collapsed ? "justify-center p-2.5" : "gap-3 px-3 py-2.5"
                  } rounded-xl text-sm font-medium text-muted/50 cursor-not-allowed`}
                >
                  <NavIcon name={item.label} />
                  {!collapsed && <span>{item.label}</span>}
                  {collapsed && (
                    <span className="pointer-events-none absolute left-full ml-3 whitespace-nowrap rounded-lg bg-ink px-2.5 py-1 text-xs font-medium text-white opacity-0 group-hover:opacity-100 transition-opacity shadow-sm">
                      {item.label} (soon)
                    </span>
                  )}
                </div>
              );
            }

            return (
              <Link
                key={item.label}
                to={item.path}
                className={`relative group flex items-center ${
                  collapsed ? "justify-center p-2.5" : "gap-3 px-3 py-2.5"
                } rounded-xl text-sm font-medium transition-colors ${
                  active
                    ? "bg-brand text-white shadow-sm"
                    : "text-muted hover:text-ink hover:bg-slate-100"
                }`}
              >
                <NavIcon name={item.label} />
                {!collapsed && <span>{item.label}</span>}
                {collapsed && (
                  <span className="pointer-events-none absolute left-full ml-3 whitespace-nowrap rounded-lg bg-ink px-2.5 py-1 text-xs font-medium text-white opacity-0 group-hover:opacity-100 transition-opacity shadow-sm z-40">
                    {item.label}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </aside>

      {/* Main area */}
      <div
        className={`flex flex-col min-h-screen transition-all duration-200 ${
          collapsed ? "md:pl-24" : "md:pl-[17rem]"
        }`}
      >
        {/* Floating pill top bar */}
        <div className="sticky top-4 z-20 px-4 sm:px-6 pt-4">
          <header className="max-w-6xl mx-auto rounded-full bg-surface/95 backdrop-blur border border-border shadow-sm px-4 sm:px-6 py-2.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 flex-1 max-w-md">
              {/* Mobile hamburger */}
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open navigation menu"
                className="md:hidden p-1.5 rounded-full text-muted hover:text-ink hover:bg-slate-100 transition-colors"
              >
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <line x1="3" y1="6" x2="21" y2="6" />
                  <line x1="3" y1="12" x2="21" y2="12" />
                  <line x1="3" y1="18" x2="21" y2="18" />
                </svg>
              </button>

              <input
                type="search"
                placeholder="Search analyses, skills..."
                aria-label="Search"
                className="w-full rounded-full border border-border bg-canvas px-4 py-1.5 text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-brand/20"
              />
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <Link
                to="/profile"
                className="flex items-center gap-2 rounded-full pr-2 py-0.5 hover:bg-slate-100 transition-colors"
              >
                <div className="h-8 w-8 rounded-full bg-brand/10 text-brand flex items-center justify-center text-xs font-semibold">
                  {getInitials(displayUser?.name)}
                </div>
                <span className="hidden sm:inline text-sm font-medium">
                  {displayUser?.name}
                </span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="rounded-full border border-border bg-canvas px-3.5 py-1.5 text-xs font-medium text-muted hover:text-ink transition-colors"
              >
                Logout
              </button>
            </div>
          </header>
        </div>

        {/* Mobile slide-over navigation drawer */}
        {mobileMenuOpen && (
          <div
            className="fixed inset-0 z-50 md:hidden bg-slate-900/40"
            onClick={() => setMobileMenuOpen(false)}
          >
            <div
              className="w-64 h-full bg-surface border-r border-border p-5 flex flex-col"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6">
                <Link to="/" onClick={() => setMobileMenuOpen(false)}>
                  <img
                    src={logoWordmark}
                    alt="Matchly.ai"
                    className="h-[50px] w-auto object-contain"
                  />
                </Link>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close navigation menu"
                  className="p-1.5 rounded-lg text-muted hover:text-ink"
                >
                  ✕
                </button>
              </div>

              <nav className="space-y-1.5">
                {NAV_ITEMS.map((item) => {
                  const active = isActive(item);
                  if (!item.path) {
                    return (
                      <div
                        key={item.label}
                        className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-muted/50 cursor-not-allowed"
                      >
                        <NavIcon name={item.label} />
                        <span>{item.label}</span>
                      </div>
                    );
                  }
                  return (
                    <Link
                      key={item.label}
                      to={item.path}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                        active
                          ? "bg-brand text-white"
                          : "text-muted hover:text-ink hover:bg-slate-100"
                      }`}
                    >
                      <NavIcon name={item.label} />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </nav>
            </div>
          </div>
        )}

        {/* Demo Mode Banner */}
        {isDemoMode && (
          <div className="px-4 sm:px-6 pt-3">
            <div className="max-w-6xl mx-auto rounded-xl border border-brand/25 bg-brand/5 px-4 py-2 text-xs sm:text-sm text-ink flex flex-wrap items-center justify-center gap-1.5">
              <span>You&apos;re viewing a read-only demo ·</span>
              <button
                type="button"
                onClick={() => {
                  exitDemoMode();
                  navigate("/register");
                }}
                className="font-medium text-brand hover:underline"
              >
                Register to create your own account
              </button>
            </div>
          </div>
        )}

        {/* Read-only demo toast */}
        {demoToast && (
          <div className="fixed bottom-6 right-6 z-50 rounded-xl bg-ink px-4 py-2.5 text-xs sm:text-sm font-medium text-white shadow-lg">
            {demoToast}
          </div>
        )}

        {/* Page Content */}
        <main className="flex-1 px-4 sm:px-6 py-8 max-w-6xl w-full mx-auto">
          <Outlet />
        </main>

        {/* Slim App Footer */}
        <footer className="px-4 sm:px-6 py-4 max-w-6xl w-full mx-auto text-xs text-muted text-center md:text-left">
          © 2026 Matchly.ai
        </footer>
      </div>
    </div>
  );
}
