const STATUS_OPTIONS = [
  { value: "not_applied", label: "Not applied" },
  { value: "applied", label: "Applied" },
  { value: "interviewing", label: "Interviewing" },
  { value: "rejected", label: "Rejected" },
  { value: "offer", label: "Offer" },
];

function getScoreBadgeClasses(score) {
  if (score >= 75) return "bg-matched/10 text-matched border-matched/20";
  if (score >= 50) return "bg-brand/10 text-brand border-brand/20";
  return "bg-missing/10 text-missing border-missing/20";
}

export default function JobMatchCard({
  match,
  onSelect,
  onToggleSave,
  onStatusChange,
}) {
  const title = match.job_title || "Untitled match";
  const subtitle = match.company
    ? `${match.company} · ${new Date(match.created_at).toLocaleDateString()}`
    : new Date(match.created_at).toLocaleDateString();

  return (
    <div
      onClick={() => onSelect(match)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          onSelect(match);
        }
      }}
      className="rounded-xl2 border border-border bg-surface p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer hover:border-brand/40 transition-colors"
    >
      <div className="min-w-0">
        <h2 className="font-display font-semibold text-base truncate">
          {title}
        </h2>
        <p className="text-xs text-muted mt-0.5">{subtitle}</p>
      </div>

      <div className="flex items-center gap-3 shrink-0">
        <span
          className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${getScoreBadgeClasses(
            match.match_score
          )}`}
        >
          {Math.round(match.match_score)}%
        </span>

        <select
          value={match.status}
          onChange={(e) => onStatusChange(e, match)}
          onClick={(e) => e.stopPropagation()}
          aria-label="Application status"
          className="rounded-lg border border-border bg-canvas px-2.5 py-1.5 text-xs font-medium text-ink focus:outline-none focus:ring-2 focus:ring-brand/30"
        >
          {STATUS_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={(e) => onToggleSave(e, match)}
          aria-label={match.saved ? "Unsave match" : "Save match"}
          className={`p-1.5 rounded-lg border transition-colors ${
            match.saved
              ? "border-brand/30 bg-brand/10 text-brand"
              : "border-border text-muted hover:text-ink"
          }`}
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill={match.saved ? "currentColor" : "none"}
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
          </svg>
        </button>
      </div>
    </div>
  );
}
