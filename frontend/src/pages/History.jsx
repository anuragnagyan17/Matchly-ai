import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import ResultsPanel from "../components/ResultsPanel";
import { getHistory } from "../api";
import { useDemo } from "../context/DemoContext";
import { mockHistory } from "../demoData";

function getScoreBadgeClasses(score) {
  if (score >= 75) return "bg-matched/10 text-matched border-matched/20";
  if (score >= 50) return "bg-brand/10 text-brand border-brand/20";
  return "bg-missing/10 text-missing border-missing/20";
}

export default function History() {
  const { isDemoMode } = useDemo();
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedMatch, setSelectedMatch] = useState(null);

  // Filters
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [minScore, setMinScore] = useState(0);

  // Sorting
  const [sortBy, setSortBy] = useState("created_at");
  const [sortDir, setSortDir] = useState("desc");

  useEffect(() => {
    if (isDemoMode) {
      setMatches(mockHistory);
      setLoading(false);
      return;
    }
    getHistory({ limit: 200 })
      .then(setMatches)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [isDemoMode]);

  function handleSort(column) {
    if (sortBy === column) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortBy(column);
      setSortDir("desc");
    }
  }

  const chartData = useMemo(() => {
    return [...matches]
      .sort((a, b) => new Date(a.created_at) - new Date(b.created_at))
      .map((m) => ({
        date: new Date(m.created_at).toLocaleDateString(undefined, {
          month: "short",
          day: "numeric",
        }),
        score: m.match_score,
      }));
  }, [matches]);

  const filteredAndSorted = useMemo(() => {
    const filtered = matches.filter((m) => {
      if (m.match_score < minScore) return false;
      const d = new Date(m.created_at);
      if (startDate && d < new Date(`${startDate}T00:00:00`)) return false;
      if (endDate && d > new Date(`${endDate}T23:59:59`)) return false;
      return true;
    });

    return [...filtered].sort((a, b) => {
      let cmp = 0;
      if (sortBy === "created_at") {
        cmp = new Date(a.created_at) - new Date(b.created_at);
      } else if (sortBy === "title") {
        const ta = (a.job_title || "Untitled").toLowerCase();
        const tb = (b.job_title || "Untitled").toLowerCase();
        cmp = ta.localeCompare(tb);
      } else if (sortBy === "match_score") {
        cmp = a.match_score - b.match_score;
      } else if (sortBy === "status") {
        cmp = (a.status || "").localeCompare(b.status || "");
      }
      return sortDir === "asc" ? cmp : -cmp;
    });
  }, [matches, minScore, startDate, endDate, sortBy, sortDir]);

  const sortIndicator = (col) =>
    sortBy === col ? (sortDir === "asc" ? " ↑" : " ↓") : "";

  return (
    <div>
      <div>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="font-display font-semibold text-2xl sm:text-3xl tracking-tight">
              Match History
            </h1>
            <p className="text-sm text-muted mt-1">
              Full chronological record of every resume-to-JD analysis.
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
            Loading history...
          </div>
        ) : matches.length === 0 ? (
          <div className="rounded-xl2 border border-border bg-surface p-10 text-center">
            <h2 className="font-display font-semibold text-xl">
              No history yet
            </h2>
            <p className="text-sm text-muted mt-2 max-w-md mx-auto">
              Run your first resume match to see your score trend and full
              history table here.
            </p>
            <Link
              to="/dashboard"
              className="mt-5 inline-block rounded-lg bg-brand px-5 py-2.5 text-sm font-medium text-white hover:bg-brand/90 transition-colors"
            >
              Analyze a resume
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {matches.length >= 200 && (
              <div className="rounded-lg border border-brand/20 bg-brand/5 px-4 py-2.5 text-xs text-brand">
                Showing the most recent 200 records. Pagination is recommended
                for larger histories.
              </div>
            )}

            {/* Score Over Time Line Chart */}
            <div className="rounded-xl2 border border-border bg-surface p-6">
              <h2 className="font-display font-semibold text-base mb-4">
                Match score over time
              </h2>
              <div className="h-52">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData}>
                    <XAxis
                      dataKey="date"
                      tick={{ fontSize: 12, fill: "#5B5F79" }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      domain={[0, 100]}
                      tick={{ fontSize: 12, fill: "#5B5F79" }}
                      axisLine={false}
                      tickLine={false}
                      width={32}
                    />
                    <Tooltip />
                    <Line
                      type="monotone"
                      dataKey="score"
                      stroke="#3F2DD9"
                      strokeWidth={2}
                      dot={{ r: 3, fill: "#3F2DD9" }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Filter Controls */}
            <div className="rounded-xl2 border border-border bg-surface p-5 flex flex-col sm:flex-row sm:items-end gap-4">
              <label className="block text-xs font-medium text-muted">
                From date
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="mt-1 block rounded-lg border border-border bg-canvas px-3 py-1.5 text-sm text-ink"
                />
              </label>

              <label className="block text-xs font-medium text-muted">
                To date
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="mt-1 block rounded-lg border border-border bg-canvas px-3 py-1.5 text-sm text-ink"
                />
              </label>

              <label className="block text-xs font-medium text-muted flex-1">
                Minimum score: <span className="text-ink font-semibold">{minScore}%</span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={minScore}
                  onChange={(e) => setMinScore(Number(e.target.value))}
                  className="mt-2 block w-full accent-brand"
                />
              </label>
            </div>

            {/* Sortable History Table */}
            <div className="rounded-xl2 border border-border bg-surface overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-border bg-canvas/60 text-xs font-medium text-muted">
                  <tr>
                    <th
                      onClick={() => handleSort("created_at")}
                      className="px-5 py-3.5 cursor-pointer select-none hover:text-ink"
                    >
                      Date{sortIndicator("created_at")}
                    </th>
                    <th
                      onClick={() => handleSort("title")}
                      className="px-5 py-3.5 cursor-pointer select-none hover:text-ink"
                    >
                      Job title / Company{sortIndicator("title")}
                    </th>
                    <th
                      onClick={() => handleSort("match_score")}
                      className="px-5 py-3.5 cursor-pointer select-none hover:text-ink"
                    >
                      Score{sortIndicator("match_score")}
                    </th>
                    <th
                      onClick={() => handleSort("status")}
                      className="px-5 py-3.5 cursor-pointer select-none hover:text-ink"
                    >
                      Status{sortIndicator("status")}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filteredAndSorted.map((m) => (
                    <tr
                      key={m.match_id}
                      onClick={() => setSelectedMatch(m)}
                      className="cursor-pointer hover:bg-canvas/50 transition-colors"
                    >
                      <td className="px-5 py-3.5 text-muted whitespace-nowrap">
                        {new Date(m.created_at).toLocaleDateString()}
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="font-medium text-ink">
                          {m.job_title || "Untitled"}
                        </span>
                        {m.company && (
                          <span className="text-muted"> · {m.company}</span>
                        )}
                      </td>
                      <td className="px-5 py-3.5">
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${getScoreBadgeClasses(
                            m.match_score
                          )}`}
                        >
                          {Math.round(m.match_score)}%
                        </span>
                      </td>
                      <td className="px-5 py-3.5 capitalize text-muted">
                        {(m.status || "not_applied").replace("_", " ")}
                      </td>
                    </tr>
                  ))}
                  {filteredAndSorted.length === 0 && (
                    <tr>
                      <td
                        colSpan={4}
                        className="px-5 py-8 text-center text-sm text-muted"
                      >
                        No matches match your current filters.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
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
