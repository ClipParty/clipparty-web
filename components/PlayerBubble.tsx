import { PlayerState } from '@/lib/types';

export function PlayerBubble({ player }: { player: PlayerState }) {
  return (
    <div className="flex flex-col items-center gap-1.5 animate-dockIn">
      <div
        className={`relative w-12 h-12 md:w-16 md:h-16 rounded-full flex items-center justify-center text-xl md:text-2xl border-2 transition-opacity ${
          player.connected ? 'border-violet bg-panel2' : 'border-line bg-panel2 opacity-40'
        }`}
      >
        {player.avatar}
        {player.isHost && (
          <span className="absolute -top-1.5 -right-1.5 text-[10px] bg-pink text-bg font-bold rounded-full w-5 h-5 flex items-center justify-center">
            H
          </span>
        )}
        {!player.connected && (
          <span className="absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full bg-amber border-2 border-bg" />
        )}
      </div>
      <span className="text-xs md:text-sm text-ink-dim font-medium truncate max-w-[72px]">{player.nickname}</span>
    </div>
  );
}
