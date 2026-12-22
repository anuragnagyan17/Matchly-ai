import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import JobMatchCard from "../components/JobMatchCard";
import ResultsPanel from "../components/ResultsPanel";
import { getHistory, toggleSaveMatch, updateMatchStatus } from "../api";
import { useDemo } from "../context/DemoContext";
import { mockHistory } from "../demoData";

export default function JobMatches() {
  const { isDemoMode, showDemoToast } = useDemo();
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedMatch, setSelectedMatch] = useState(null);

  useEffect(() => {
    if (isDemoMode) {
      setMatches(mockHistory);
      setLoading(false);
      return;
    }
    getHistory()
      .then(setMatches)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [isDemoMode]);

  async function handleToggleSave(e, match) {
    e.stopPropagation();
    if (isDemoMode) {
      showDemoToast();
      return;
    }
    const prevSaved = match.saved;
    setMatches((curr) =>
      curr.map((m) =>
        m.match_id === match.match_id ? { ...m, saved: !prevSaved } : m
      )
    );
    try {
      const updated = await toggleSaveMatch(match.match_id);
      setMatches((curr) =>
        curr.map((m) => (m.match_id === match.match_id ? updated : m))
      );
    } catch {
      setMatches((curr) =>
        curr.map((m) =>
          m.match_id === match.match_id ? { ...m, saved: prevSaved } : m
        )
      );
    }
  }

  async function handleStatusChange(e, match) {
    e.stopPropagation();
    if (isDemoMode) {
      showDemoToast();
      return;
    }
    const newStatus = e.target.value;
    const prevStatus = match.status;
    setMatches((curr) =>
      curr.map((m) =>
        m.match_id === match.match_id ? { ...m, status: newStatus } : m
      )
    );
    try {
      const updated = await updateMatchStatus(match.match_id, newStatus);
      setMatches((curr) =>
        curr.map((m) => (m.match_id === match.match_id ? updated : m))
      );
    } catch {
      setMatches((curr) =>
        curr.map((m) =>
          m.match_id === match.match_id ? { ...m, status: prevStatus } : m
        )
      );
    }
  }

  return (
    <div>
      <div>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="font-display font-semibold text-2xl sm:text-3xl tracking-tight">
              Job Matches
            </h1>
            <p className="text-sm text-muted mt-1">
              Track your analyzed roles, save favorites, and update application
              status.
            </p>
          </div>
          <Link
            to="/dashboard"
            className="self-start sm:self-auto rounded-lg bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand/90 transition-colors"
          >
            Back to Dashboard
          </Link>
        </div>

        {loading ? (
          <div className="rounded-xl2 border border-border bg-surface p-8 text-center text-sm text-muted">
            Loading job matches...
          </div>
        ) : matches.length === 0 ? (
          <div className="rounded-xl2 border border-border bg-surface p-10 text-center">
            <h2 className="font-display font-semibold text-xl">
              No job matches yet
            </h2>
            <p className="text-sm text-muted mt-2 max-w-md mx-auto">
              Analyze a resume against a job description to start tracking your
              matches here.
            </p>
            <Link
              to="/dashboard"
              className="mt-5 inline-block rounded-lg bg-brand px-5 py-2.5 text-sm font-medium text-white hover:bg-brand/90 transition-colors"
            >
              Analyze a resume
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {matches.map((match) => (
              <JobMatchCard
                key={match.match_id}
                match={match}
                onSelect={setSelectedMatch}
                onToggleSave={handleToggleSave}
                onStatusChange={handleStatusChange}
              />
            ))}
          </div>
        )}
      </div>

      {selectedMatch && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 px-4 py-8 overflow-y-auto"
          onClick={() => setSelectedMatch(null)}
        >
          <div
            className="w-full max-w-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-end mb-2">
              <button
                type="button"
                onClick={() => setSelectedMatch(null)}
                className="rounded-lg bg-surface px-3 py-1 text-xs font-medium text-muted hover:text-ink shadow-sm"
              >
                Close
              </button>
            </div>
            <ResultsPanel
              result={{
                match_score: selectedMatch.match_score,
                matched_skills: selectedMatch.matched_skills || [],
                missing_skills: selectedMatch.missing_skills || [],
                suggestions: selectedMatch.suggestions || [],
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
