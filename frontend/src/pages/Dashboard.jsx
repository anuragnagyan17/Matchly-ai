import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import ScoreRing from "../components/ScoreRing";
import UploadForm from "../components/UploadForm";
import ResultsPanel from "../components/ResultsPanel";
import { getDashboard, matchResumeToJD } from "../api";
import { useAuth } from "../context/AuthContext";

const NAV_ITEMS = [
  "Overview",
  "Resume Analysis",
  "Job Matches",
  "Saved Jobs",
  "Resume Builder",
  "History",
  "Settings",
];

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

function getInitials(name = "") {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("") || "U";
}

export default function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("Overview");
  const [dashboard, setDashboard] = useState(null);
  const [dashLoading, setDashLoading] = useState(true);

  const [result, setResult] = useState(null);
  const [matchLoading, setMatchLoading] = useState(false);
  const [error, setError] = useState(null);

  async function fetchDashboard() {
    try {
      const data = await getDashboard();
      setDashboard(data);
    } catch {
      // non-fatal
    } finally {
      setDashLoading(false);
    }
  }

  useEffect(() => {
    fetchDashboard();
  }, []);

  async function handleSubmit({ resumeFile, jdText }) {
    setMatchLoading(true);
    setError(null);
    try {
      const data = await matchResumeToJD({ resumeFile, jdText });
      setResult(data);
      fetchDashboard();
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setMatchLoading(false);
    }
  }

  function handleLogout() {
    logout();
    navigate("/");
  }

  const firstName = user?.name?.split(" ")[0] || "there";
  const isEmpty = !dashLoading && dashboard?.total_resumes_analyzed === 0;

  return (
    <div className="min-h-screen bg-canvas text-ink">
      {/* Desktop fixed left sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:fixed lg:inset-y-0 lg:left-0 lg:w-60 bg-surface border-r border-border px-4 py-6">
        <Link to="/" className="flex items-center gap-2.5 px-2 mb-8">
          <div className="h-8 w-8 rounded-lg bg-brand flex items-center justify-center">
            <span className="text-white font-display font-semibold text-sm">
              M
            </span>
          </div>
          <span className="font-display font-semibold text-lg tracking-tight">
            Matchly<span className="text-brand">.ai</span>
          </span>
        </Link>

        <nav className="flex-1 space-y-1">
          {NAV_ITEMS.map((item) => {
            const active = activeTab === item;
            return (
              <button
                key={item}
                type="button"
                onClick={() => {
                  if (item === "Settings") {
                    navigate("/settings");
                  } else {
                    setActiveTab(item);
                  }
                }}
                className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  active
                    ? "bg-dash-active text-dash-blue"
                    : "text-muted hover:text-ink hover:bg-slate-50"
                }`}
              >
                {item}
              </button>
            );
          })}
        </nav>
      </aside>

      {/* Main area */}
      <div className="lg:pl-60 flex flex-col min-h-screen">
        {/* Top bar */}
        <header className="sticky top-0 z-20 bg-surface/95 backdrop-blur border-b border-border px-4 sm:px-8 py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 flex-1 max-w-md">
            <Link to="/" className="lg:hidden flex items-center gap-2 shrink-0">
              <div className="h-7 w-7 rounded-lg bg-brand flex items-center justify-center">
                <span className="text-white font-display font-semibold text-xs">
                  M
                </span>
              </div>
            </Link>
            <input
              type="search"
              placeholder="Search analyses, skills..."
              aria-label="Search"
              className="w-full rounded-lg border border-border bg-canvas px-3.5 py-1.5 text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-dash-blue/20"
            />
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <Link
              to="/profile"
              className="flex items-center gap-2.5 hover:opacity-80 transition-opacity"
            >
              <div className="h-8 w-8 rounded-full bg-dash-active text-dash-blue flex items-center justify-center text-xs font-semibold">
                {getInitials(user?.name)}
              </div>
              <div className="hidden sm:block text-left">
                <p className="text-sm font-medium leading-none">{user?.name}</p>
                <p className="text-xs text-muted mt-0.5">Member</p>
              </div>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-medium text-muted hover:text-ink transition-colors"
            >
              Logout
            </button>
          </div>
        </header>

        {/* Tablet & Mobile horizontal tab bar */}
        <div className="lg:hidden border-b border-border bg-surface px-4 overflow-x-auto">
          <div className="flex items-center gap-2 py-2 whitespace-nowrap">
            {NAV_ITEMS.map((item) => {
              const active = activeTab === item;
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => {
                  if (item === "Settings") {
                    navigate("/settings");
                  } else {
                    setActiveTab(item);
                  }
                }}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                    active
                      ? "bg-dash-active text-dash-blue"
                      : "text-muted hover:text-ink"
                  }`}
                >
                  {item}
                </button>
              );
            })}
          </div>
        </div>

        {/* Page Content */}
        <main className="flex-1 px-4 sm:px-8 py-8 max-w-6xl w-full mx-auto">
          {activeTab === "Overview" && (
            <>
              {/* Greeting */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
                <div>
                  <h1 className="font-display font-semibold text-2xl sm:text-3xl tracking-tight">
                    {getGreeting()}, {firstName}!
                  </h1>
                  <p className="text-sm text-muted mt-1">
                    Here&apos;s how your resume matches are tracking.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab("Resume Analysis")}
                  className="self-start sm:self-auto rounded-lg bg-dash-blue px-4 py-2.5 text-sm font-medium text-white hover:bg-dash-blue/90 transition-colors"
                >
                  Analyze new resume
                </button>
              </div>

              {isEmpty ? (
                <div className="space-y-6">
                  <div className="rounded-xl2 border border-border bg-surface p-8 text-center">
                    <h2 className="font-display font-semibold text-xl">
                      You haven&apos;t analyzed a resume yet
                    </h2>
                    <p className="text-sm text-muted mt-2 max-w-md mx-auto">
                      Upload your resume and paste a job description to see your
                      ATS match score, missing skills, and tailored suggestions.
                    </p>
                    <button
                      type="button"
                      onClick={() => setActiveTab("Resume Analysis")}
                      className="mt-5 rounded-lg bg-dash-blue px-5 py-2.5 text-sm font-medium text-white hover:bg-dash-blue/90 transition-colors"
                    >
                      Analyze new resume
                    </button>
                  </div>

                  <div className="rounded-xl2 border border-border bg-dash-card p-8 text-center text-sm text-muted">
                    Your charts will appear here after your first match.
                  </div>
                </div>
              ) : (
                <>
                  {/* 4 Stat Cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
                    <div className="rounded-xl2 border border-border bg-dash-card p-5">
                      <p className="text-xs font-medium text-muted">
                        Total Resumes Analyzed
                      </p>
                      <p className="mt-2 font-display font-semibold text-2xl">
                        {dashboard ? dashboard.total_resumes_analyzed : "—"}
                      </p>
                      <p className="mt-1 text-xs text-dash-blue font-medium">
                        {dashboard
                          ? `+${dashboard.resumes_analyzed_this_month} this month`
                          : ""}
                      </p>
                    </div>

                    <div className="rounded-xl2 border border-border bg-dash-card p-5">
                      <p className="text-xs font-medium text-muted">
                        Average ATS Score
                      </p>
                      <p className="mt-2 font-display font-semibold text-2xl text-dash-blue">
                        {dashboard ? `${dashboard.average_ats_score}%` : "—"}
                      </p>
                      <p className="mt-1 text-xs text-dash-purple font-medium">
                        {dashboard
                          ? `${dashboard.ats_score_change_this_month >= 0 ? "+" : ""}${dashboard.ats_score_change_this_month}% this month`
                          : ""}
                      </p>
                    </div>

                    <div className="rounded-xl2 border border-border bg-dash-card p-5">
                      <p className="text-xs font-medium text-muted">
                        Jobs Matched
                      </p>
                      <p className="mt-2 font-display font-semibold text-2xl">
                        {dashboard ? dashboard.jobs_matched : "—"}
                      </p>
                      <p className="mt-1 text-xs text-muted">
                        Across your history
                      </p>
                    </div>

                    <div className="rounded-xl2 border border-border bg-dash-card p-5">
                      <p className="text-xs font-medium text-muted">
                        Skills Identified
                      </p>
                      <p className="mt-2 font-display font-semibold text-2xl">
                        {dashboard ? dashboard.skills_identified : "—"}
                      </p>
                      <p className="mt-1 text-xs text-muted">
                        Distinct matched skills
                      </p>
                    </div>
                  </div>

                  {/* 3-Panel Analytics Row */}
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
                    {/* Monthly Trend Bar Chart */}
                    <div className="rounded-xl2 border border-border bg-surface p-6">
                      <h2 className="font-display font-semibold text-base mb-4">
                        Monthly analyses
                      </h2>
                      <div className="h-48">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={dashboard?.monthly_trend || []}>
                            <XAxis
                              dataKey="month"
                              tick={{ fontSize: 12, fill: "#5B5F79" }}
                              axisLine={false}
                              tickLine={false}
                            />
                            <YAxis
                              allowDecimals={false}
                              tick={{ fontSize: 12, fill: "#5B5F79" }}
                              axisLine={false}
                              tickLine={false}
                              width={24}
                            />
                            <Tooltip />
                            <Bar
                              dataKey="count"
                              fill="#2563EB"
                              radius={[6, 6, 0, 0]}
                            />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                    {/* Average ATS Score Donut */}
                    <div className="rounded-xl2 border border-border bg-surface p-6 flex flex-col items-center justify-center">
                      <h2 className="font-display font-semibold text-base mb-2 self-start">
                        Average ATS score
                      </h2>
                      <ScoreRing score={dashboard?.average_ats_score ?? 0} />
                    </div>

                    {/* Skill Gap Overview Horizontal Bars */}
                    <div className="rounded-xl2 border border-border bg-surface p-6">
                      <h2 className="font-display font-semibold text-base mb-4">
                        Top skill gaps
                      </h2>
                      {dashboard?.skill_gap_overview?.length ? (
                        <div className="space-y-3.5">
                          {dashboard.skill_gap_overview.map((item) => (
                            <div key={item.skill}>
                              <div className="flex items-center justify-between text-xs mb-1">
                                <span className="font-medium capitalize">
                                  {item.skill}
                                </span>
                                <span className="text-muted">
                                  {item.gap_percent}%
                                </span>
                              </div>
                              <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                                <div
                                  className="h-full rounded-full bg-dash-purple"
                                  style={{ width: `${item.gap_percent}%` }}
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-sm text-muted">
                          No missing skills recorded yet.
                        </p>
                      )}
                    </div>
                  </div>

                  {/* 2-Column List Row */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Recent Analyses */}
                    <div className="rounded-xl2 border border-border bg-surface p-6">
                      <h2 className="font-display font-semibold text-base mb-4">
                        Recent analyses
                      </h2>
                      <div className="divide-y divide-border">
                        {(dashboard?.recent_analyses || []).map((item) => (
                          <div
                            key={item.match_id}
                            className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-4"
                          >
                            <div>
                              <p className="text-sm font-medium">{item.label}</p>
                              <p className="text-xs text-muted">
                                {item.relative_time}
                              </p>
                            </div>
                            <span className="text-sm font-display font-semibold text-dash-blue">
                              {Math.round(item.score)}%
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Recommended Actions */}
                    <div className="rounded-xl2 border border-border bg-surface p-6">
                      <h2 className="font-display font-semibold text-base mb-4">
                        Recommended actions
                      </h2>
                      {dashboard?.recommended_actions?.length ? (
                        <ul className="space-y-3 text-sm text-muted">
                          {dashboard.recommended_actions.map((action, idx) => (
                            <li key={idx} className="flex items-start gap-2.5">
                              <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-dash-purple shrink-0" />
                              <span>{action}</span>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="text-sm text-muted">
                          Recommendations will appear after your first match.
                        </p>
                      )}
                    </div>
                  </div>
                </>
              )}
            </>
          )}

          {activeTab === "Resume Analysis" && (
            <div>
              <div className="mb-6">
                <h1 className="font-display font-semibold text-2xl sm:text-3xl tracking-tight">
                  Analyze a resume
                </h1>
                <p className="text-sm text-muted mt-1">
                  Upload your resume and paste a job description to get your
                  match score and tailored suggestions.
                </p>
              </div>

              {error && (
                <div className="mb-6 rounded-lg border border-missing/30 bg-missing/5 px-4 py-3 text-sm text-missing">
                  {error}
                </div>
              )}

              <div className="grid md:grid-cols-2 gap-6">
                <UploadForm onSubmit={handleSubmit} loading={matchLoading} />
                <ResultsPanel result={result} />
              </div>
            </div>
          )}

          {activeTab !== "Overview" && activeTab !== "Resume Analysis" && (
            <div className="rounded-xl2 border border-border bg-surface p-8 text-center">
              <h2 className="font-display font-semibold text-lg">{activeTab}</h2>
              <p className="text-sm text-muted mt-1">
                This section is coming soon.
              </p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
