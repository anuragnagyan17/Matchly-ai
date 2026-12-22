import ScoreRing from "./ScoreRing";
import SkillChips from "./SkillChips";
import SuggestionsList from "./SuggestionsList";

export default function ResultsPanel({ result }) {
  if (!result) {
    return (
      <div className="bg-surface border border-border rounded-xl2 p-10 shadow-sm flex flex-col items-center justify-center text-center h-full min-h-[360px]">
        <div className="h-11 w-11 rounded-full bg-brand/10 flex items-center justify-center text-brand text-lg mb-3">
          →
        </div>
        <p className="font-display font-medium text-ink">
          Your results will show up here
        </p>
        <p className="text-sm text-muted mt-1 max-w-xs">
          Upload a resume and paste a job description to see your match score.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-surface border border-border rounded-xl2 p-7 shadow-sm space-y-7">
      <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
        <ScoreRing score={result.match_score} />
        <div className="flex-1 w-full">
          <SkillChips
            matched={result.matched_skills}
            missing={result.missing_skills}
          />
        </div>
      </div>
      <div className="border-t border-border pt-6">
        <SuggestionsList suggestions={result.suggestions} />
      </div>
    </div>
  );
}
