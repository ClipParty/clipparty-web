export function Scoreboard({ scoreboard }: { scoreboard: Array<{ playerId: string; nickname: string; score: number }> }) {
  if (scoreboard.length === 0) return null;
  const max = Math.max(1, ...scoreboard.map((s) => s.score));

  return (
    <ol className="flex flex-col gap-2">
      {scoreboard.map((s, i) => (
        <li key={s.playerId} className="flex items-center gap-3">
          <span className="font-mono text-xs text-ink-dim w-5">{i + 1}</span>
          <span className="text-sm flex-1 truncate">{s.nickname}</span>
          <div className="h-2 w-24 bg-panel2 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-violet to-cyan"
              style={{ width: `${(s.score / max) * 100}%` }}
            />
          </div>
          <span className="font-mono text-sm text-cyan w-6 text-right">{s.score}</span>
        </li>
      ))}
    </ol>
  );
}
