function Chip({ label, tone }) {
  const styles =
    tone === "matched"
      ? "bg-matched/10 text-matched border-matched/20"
      : "bg-missing/10 text-missing border-missing/20";
  return (
    <span
      className={`inline-block px-3 py-1 rounded-full text-xs font-medium border ${styles}`}
    >
      {label}
    </span>
  );
}

export default function SkillChips({ matched, missing }) {
  return (
    <div className="grid sm:grid-cols-2 gap-5">
      <div>
        <h3 className="text-sm font-medium text-muted mb-2.5">
          Skills the JD asked for, that you have ({matched.length})
        </h3>
        <div className="flex flex-wrap gap-2">
          {matched.length ? (
            matched.map((s) => <Chip key={s} label={s} tone="matched" />)
          ) : (
            <p className="text-sm text-muted">No direct overlaps found yet.</p>
          )}
        </div>
      </div>
      <div>
        <h3 className="text-sm font-medium text-muted mb-2.5">
          Skills the JD asked for, that are missing ({missing.length})
        </h3>
        <div className="flex flex-wrap gap-2">
          {missing.length ? (
            missing.map((s) => <Chip key={s} label={s} tone="missing" />)
          ) : (
            <p className="text-sm text-muted">Nothing missing — great coverage.</p>
          )}
        </div>
      </div>
    </div>
  );
}
