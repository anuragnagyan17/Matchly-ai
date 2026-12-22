import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useDemo } from "../context/DemoContext";
import { getStats } from "../api";
import { mockDashboardStats, mockUser } from "../demoData";

export default function Profile() {
  const { user } = useAuth();
  const { isDemoMode } = useDemo();
  const activeUser = isDemoMode ? mockUser : user;
  const [stats, setStats] = useState(null);

  useEffect(() => {
    if (isDemoMode) {
      setStats({
        total_matches: mockDashboardStats.total_resumes_analyzed,
        average_match_score: mockDashboardStats.average_ats_score,
      });
      return;
    }
    getStats()
      .then(setStats)
      .catch(() => {});
  }, [isDemoMode]);

  return (
    <div className="max-w-lg space-y-6">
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
                <dd className="font-medium text-slate-900">{activeUser?.name}</dd>
              </div>
              <div>
                <dt className="text-muted">Email</dt>
                <dd className="font-medium text-slate-900">{activeUser?.email}</dd>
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
      );
    }
