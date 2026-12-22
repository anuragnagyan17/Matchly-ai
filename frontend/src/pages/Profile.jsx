import { useEffect, useState } from "react";
import Header from "../components/Header";
import { useAuth } from "../context/AuthContext";
import { getStats } from "../api";

export default function Profile() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);

  useEffect(() => {
    getStats()
      .then(setStats)
      .catch(() => {});
  }, []);

  return (
    <div className="min-h-screen px-4 sm:px-8">
      <div className="max-w-5xl mx-auto">
        <Header />

        <div className="max-w-lg mt-10 space-y-6 pb-16">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-8">
            <h1 className="font-display font-semibold text-2xl tracking-tight">
              Profile
            </h1>
            <p className="text-sm text-muted mt-1">
              Your account details.
            </p>

            <dl className="mt-6 space-y-3 text-sm">
              <div>
                <dt className="text-muted">Name</dt>
                <dd className="font-medium text-slate-900">{user?.name}</dd>
              </div>
              <div>
                <dt className="text-muted">Email</dt>
                <dd className="font-medium text-slate-900">{user?.email}</dd>
              </div>
            </dl>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-2xl border border-slate-200/80 bg-white p-6">
              <p className="text-xs font-medium uppercase tracking-wider text-muted">
                Total matches
              </p>
              <p className="mt-1 font-display font-semibold text-2xl text-slate-900">
                {stats ? stats.total_matches : "—"}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200/80 bg-white p-6">
              <p className="text-xs font-medium uppercase tracking-wider text-muted">
                Average score
              </p>
              <p className="mt-1 font-display font-semibold text-2xl text-slate-900">
                {stats ? `${stats.average_match_score}%` : "—"}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
