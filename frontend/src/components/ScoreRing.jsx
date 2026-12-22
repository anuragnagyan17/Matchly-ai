export default function ScoreRing({ score }) {
  const radius = 64;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  const tone =
    score >= 75 ? "#1A8F6B" : score >= 50 ? "#3F2DD9" : "#E2672A";
  const verdict =
    score >= 75
      ? "Strong match"
      : score >= 50
      ? "Partial match"
      : "Needs work";

  return (
    <div className="flex flex-col items-center">
      <svg width="160" height="160" viewBox="0 0 160 160">
        <circle
          cx="80"
          cy="80"
          r={radius}
          fill="none"
          stroke="#E4E7F2"
          strokeWidth="12"
        />
        <circle
          cx="80"
          cy="80"
          r={radius}
          fill="none"
          stroke={tone}
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          transform="rotate(-90 80 80)"
          style={{ transition: "stroke-dashoffset 0.8s ease" }}
        />
        <text
          x="80"
          y="76"
          textAnchor="middle"
          className="font-display font-semibold"
          fontSize="32"
          fill="#14152B"
        >
          {Math.round(score)}%
        </text>
        <text
          x="80"
          y="96"
          textAnchor="middle"
          fontSize="11"
          fill="#5B5F79"
        >
          match score
        </text>
      </svg>
      <span
        className="mt-1 text-sm font-medium"
        style={{ color: tone }}
      >
        {verdict}
      </span>
    </div>
  );
}
