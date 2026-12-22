import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getDashboard } from "../api";
import { useAuth } from "../context/AuthContext";
import { useDemo } from "../context/DemoContext";
import { mockDashboardStats, mockUser } from "../demoData";

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:8000";

export default function Settings() {
  const { user, token, setUser, logout } = useAuth();
  const { isDemoMode, showDemoToast } = useDemo();
  const activeUser = isDemoMode ? mockUser : user;
  const navigate = useNavigate();

  // Profile state
  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [profileMsg, setProfileMsg] = useState(null);
  const [profileErr, setProfileErr] = useState(null);
  const [profileLoading, setProfileLoading] = useState(false);

  // Password state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [pwMsg, setPwMsg] = useState(null);
  const [pwErr, setPwErr] = useState(null);
  const [pwLoading, setPwLoading] = useState(false);

  // Account stats
  const [totalAnalyzed, setTotalAnalyzed] = useState(null);

  // Delete account modal
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deletePassword, setDeletePassword] = useState("");
  const [deleteErr, setDeleteErr] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  useEffect(() => {
    if (activeUser) {
      setName(activeUser.name || "");
      setEmail(activeUser.email || "");
    }
  }, [activeUser]);

  useEffect(() => {
    if (isDemoMode) {
      setTotalAnalyzed(mockDashboardStats.total_resumes_analyzed);
      return;
    }
    getDashboard()
      .then((d) => setTotalAnalyzed(d.total_resumes_analyzed))
      .catch(() => {});
  }, [isDemoMode]);

  async function handleProfileSubmit(e) {
    e.preventDefault();
    if (isDemoMode) {
      showDemoToast();
      return;
    }
    setProfileMsg(null);
    setProfileErr(null);
    setProfileLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/auth/me`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ name, email }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Could not update profile");
      setUser(data);
      setProfileMsg("Profile updated.");
    } catch (err) {
      setProfileErr(err.message);
    } finally {
      setProfileLoading(false);
    }
  }

  async function handlePasswordSubmit(e) {
    e.preventDefault();
    if (isDemoMode) {
      showDemoToast();
      return;
    }
    setPwMsg(null);
    setPwErr(null);

    if (newPassword !== confirmPassword) {
      setPwErr("New password and confirmation do not match.");
      return;
    }

    setPwLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/auth/me/password`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          current_password: currentPassword,
          new_password: newPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Could not update password");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setPwMsg("Password updated.");
    } catch (err) {
      setPwErr(err.message);
    } finally {
      setPwLoading(false);
    }
  }

  async function handleDeleteAccount(e) {
    e.preventDefault();
    if (isDemoMode) {
      showDemoToast();
      setShowDeleteModal(false);
      return;
    }
    setDeleteErr(null);
    setDeleteLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/auth/me`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ password: deletePassword }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Could not delete account");
      logout();
      navigate("/");
    } catch (err) {
      setDeleteErr(err.message);
    } finally {
      setDeleteLoading(false);
    }
  }

  const memberSince = activeUser?.created_at
    ? new Date(activeUser.created_at).toLocaleDateString(undefined, {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : "—";

  return (
    <div>
      <div>
        <div className="max-w-2xl space-y-6">
          <div>
            <h1 className="font-display font-semibold text-2xl sm:text-3xl tracking-tight">
              Settings
            </h1>
            <p className="text-sm text-muted mt-1">
              Manage your profile, password, and account preferences.
            </p>
          </div>

          {/* Profile Section */}
          <section className="rounded-xl2 border border-border bg-surface p-6 sm:p-8">
            <h2 className="font-display font-semibold text-lg">Profile</h2>
            <p className="text-sm text-muted mt-1">
              Update your display name and email address.
            </p>

            {profileMsg && (
              <div className="mt-4 rounded-lg border border-matched/30 bg-matched/5 px-4 py-2.5 text-sm text-matched">
                {profileMsg}
              </div>
            )}
            {profileErr && (
              <div className="mt-4 rounded-lg border border-missing/30 bg-missing/5 px-4 py-2.5 text-sm text-missing">
                {profileErr}
              </div>
            )}

            <form onSubmit={handleProfileSubmit} className="mt-5 space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1.5" htmlFor="settings-name">
                  Name
                </label>
                <input
                  id="settings-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-lg border border-border px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5" htmlFor="settings-email">
                  Email
                </label>
                <input
                  id="settings-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-lg border border-border px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand"
                />
              </div>
              <button
                type="submit"
                disabled={profileLoading}
                className="rounded-lg bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand/90 disabled:opacity-50 transition-colors"
              >
                {profileLoading ? "Saving..." : "Save changes"}
              </button>
            </form>
          </section>

          {/* Password Section */}
          <section className="rounded-xl2 border border-border bg-surface p-6 sm:p-8">
            <h2 className="font-display font-semibold text-lg">Password</h2>
            <p className="text-sm text-muted mt-1">
              Change your account password.
            </p>

            {pwMsg && (
              <div className="mt-4 rounded-lg border border-matched/30 bg-matched/5 px-4 py-2.5 text-sm text-matched">
                {pwMsg}
              </div>
            )}
            {pwErr && (
              <div className="mt-4 rounded-lg border border-missing/30 bg-missing/5 px-4 py-2.5 text-sm text-missing">
                {pwErr}
              </div>
            )}

            <form onSubmit={handlePasswordSubmit} className="mt-5 space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1.5" htmlFor="current-pw">
                  Current password
                </label>
                <input
                  id="current-pw"
                  type="password"
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="w-full rounded-lg border border-border px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5" htmlFor="new-pw">
                  New password
                </label>
                <input
                  id="new-pw"
                  type="password"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full rounded-lg border border-border px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5" htmlFor="confirm-pw">
                  Confirm new password
                </label>
                <input
                  id="confirm-pw"
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full rounded-lg border border-border px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand"
                />
              </div>
              <button
                type="submit"
                disabled={pwLoading}
                className="rounded-lg bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand/90 disabled:opacity-50 transition-colors"
              >
                {pwLoading ? "Updating..." : "Update password"}
              </button>
            </form>
          </section>

          {/* Account Section */}
          <section className="rounded-xl2 border border-border bg-surface p-6 sm:p-8">
            <h2 className="font-display font-semibold text-lg">Account</h2>
            <dl className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div>
                <dt className="text-muted">Member since</dt>
                <dd className="font-medium mt-0.5">{memberSince}</dd>
              </div>
              <div>
                <dt className="text-muted">Total resumes analyzed</dt>
                <dd className="font-medium mt-0.5">
                  {totalAnalyzed !== null ? totalAnalyzed : "—"}
                </dd>
              </div>
            </dl>
          </section>

          {/* Danger Zone */}
          <section className="rounded-xl2 border border-missing/30 bg-surface p-6 sm:p-8">
            <h2 className="font-display font-semibold text-lg text-missing">
              Danger zone
            </h2>
            <p className="text-sm text-muted mt-1">
              Permanently delete your account and all of your match history.
            </p>
            <button
              type="button"
              onClick={() => {
                setDeleteErr(null);
                setDeletePassword("");
                setShowDeleteModal(true);
              }}
              className="mt-4 rounded-lg border border-missing/40 bg-missing/5 px-4 py-2 text-sm font-medium text-missing hover:bg-missing/10 transition-colors"
            >
              Delete account
            </button>
          </section>
        </div>
      </div>

      {/* Delete confirmation dialog */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 px-4">
          <div className="w-full max-w-md rounded-xl2 border border-border bg-surface p-6 shadow-xl">
            <h3 className="font-display font-semibold text-lg text-ink">
              Delete your account?
            </h3>
            <p className="text-sm text-muted mt-2">
              This action is permanent and cannot be undone. All your match
              history will be deleted. Enter your password to confirm.
            </p>

            {deleteErr && (
              <div className="mt-3 rounded-lg border border-missing/30 bg-missing/5 px-3 py-2 text-sm text-missing">
                {deleteErr}
              </div>
            )}

            <form onSubmit={handleDeleteAccount} className="mt-4 space-y-4">
              <input
                type="password"
                required
                placeholder="Enter your password"
                value={deletePassword}
                onChange={(e) => setDeletePassword(e.target.value)}
                className="w-full rounded-lg border border-border px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-missing/30 focus:border-missing"
              />
              <div className="flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowDeleteModal(false)}
                  className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-muted hover:text-ink transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={deleteLoading}
                  className="rounded-lg bg-missing px-4 py-2 text-sm font-medium text-white hover:bg-missing/90 disabled:opacity-50 transition-colors"
                >
                  {deleteLoading ? "Deleting..." : "Permanently delete"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
