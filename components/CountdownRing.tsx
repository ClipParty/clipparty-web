'use client';

export function CountdownRing({
  remainingMs,
  durationMs,
  size = 64,
}: {
  remainingMs: number;
  durationMs: number;
  size?: number;
}) {
  const radius = size / 2 - 4;
  const circumference = 2 * Math.PI * radius;
  const progress = durationMs > 0 ? Math.max(0, Math.min(1, remainingMs / durationMs)) : 0;
  const offset = circumference * (1 - progress);
  const seconds = Math.ceil(remainingMs / 1000);
  const urgent = seconds <= 5;

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={radius} stroke="#2A2A3D" strokeWidth={4} fill="none" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={urgent ? '#FF3D81' : '#35F0C8'}
          strokeWidth={4}
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 1s linear, stroke 0.3s' }}
        />
      </svg>
      <span className={`absolute font-mono font-semibold text-sm ${urgent ? 'text-pink' : 'text-ink'}`}>
        {seconds}
      </span>
    </div>
  );
}
