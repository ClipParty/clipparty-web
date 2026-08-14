export function RoomCodeBadge({ code, size = 'lg' }: { code: string; size?: 'lg' | 'md' }) {
  const digits = code.split('');
  const boxClass =
    size === 'lg'
      ? 'w-14 h-20 md:w-20 md:h-28 text-4xl md:text-6xl'
      : 'w-9 h-12 text-xl';

  return (
    <div className="inline-flex flex-col items-center gap-2">
      <span className="font-mono text-xs tracking-[0.3em] text-ink-dim uppercase">Room channel</span>
      <div className="flex gap-1.5 md:gap-2 bg-panel border border-line rounded-2xl p-2 md:p-3 shadow-glow bg-scanlines">
        {digits.map((d, i) => (
          <div
            key={i}
            className={`${boxClass} flex items-center justify-center rounded-lg bg-panel2 border border-line font-mono font-semibold text-cyan animate-pulseGlow`}
            style={{ animationDelay: `${i * 120}ms` }}
          >
            {d}
          </div>
        ))}
      </div>
    </div>
  );
}
