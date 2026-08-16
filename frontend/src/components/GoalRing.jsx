// Signature element: a droplet-shaped progress indicator instead of a generic circular ring.
// The fill level rises/falls with progress toward the daily goal, echoing the subject (water)
// rather than an arbitrary shape.
export default function GoalRing({ usedLiters, goalLiters }) {
  const pct = goalLiters > 0 ? Math.min(usedLiters / goalLiters, 1) : 0;
  const overGoal = usedLiters > goalLiters;
  const fillY = 160 - pct * 130; // droplet interior spans roughly y=20..150

  const color = overGoal ? "#E0715B" : "#1FB8A6";

  return (
    <div className="relative w-44 h-44 flex items-center justify-center">
      <span className="ripple absolute w-28 h-28 rounded-full border border-teal/30" />
      <svg viewBox="0 0 120 150" className="w-32 h-40 relative z-10">
        <defs>
          <clipPath id="dropletClip">
            <path d="M60 4 C 95 55, 112 85, 112 108 A 52 52 0 1 1 8 108 C 8 85, 25 55, 60 4 Z" />
          </clipPath>
        </defs>

        <path
          d="M60 4 C 95 55, 112 85, 112 108 A 52 52 0 1 1 8 108 C 8 85, 25 55, 60 4 Z"
          fill="#152F3E"
          stroke="rgba(255,255,255,0.08)"
          strokeWidth="1.5"
        />

        <g clipPath="url(#dropletClip)">
          <rect x="0" y={fillY} width="120" height="150" fill={color} opacity="0.85">
            <animate attributeName="y" from="150" to={fillY} dur="1s" fill="freeze" />
          </rect>
        </g>

        <path
          d="M60 4 C 95 55, 112 85, 112 108 A 52 52 0 1 1 8 108 C 8 85, 25 55, 60 4 Z"
          fill="none"
          stroke="rgba(255,255,255,0.12)"
          strokeWidth="1.5"
        />
      </svg>

      <div className="absolute inset-0 flex flex-col items-center justify-center pt-4 z-20 pointer-events-none">
        <span className="data-num text-2xl font-semibold">{Math.round(usedLiters)}L</span>
        <span className="text-xs text-muted">of {Math.round(goalLiters)}L goal</span>
      </div>
    </div>
  );
}
