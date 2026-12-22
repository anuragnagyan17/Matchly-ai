export default function SuggestionsList({ suggestions }) {
  return (
    <div>
      <h3 className="text-sm font-medium text-muted mb-3">
        How to improve your match
      </h3>
      <ul className="space-y-3">
        {suggestions.map((tip, i) => (
          <li key={i} className="flex gap-3 text-sm">
            <span className="mt-0.5 h-5 w-5 shrink-0 rounded-full bg-brand/10 text-brand flex items-center justify-center text-xs font-semibold">
              ✓
            </span>
            <span className="text-ink/90">{tip}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
