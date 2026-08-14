import { ClipEntry } from '@/lib/types';

const STATUS_STYLE: Record<ClipEntry['status'], string> = {
  'now-playing': 'text-cyan border-cyan',
  queued: 'text-ink-dim border-line',
  played: 'text-ink-dim/50 border-line/50 line-through',
  failed: 'text-pink/70 border-pink/40 line-through',
};

const PROVIDER_LABEL: Record<ClipEntry['provider'], string> = {
  tiktok: 'TikTok',
  instagram: 'Reels',
  'youtube-shorts': 'Shorts',
};

export function QueuePanel({ queue }: { queue: ClipEntry[] }) {
  if (queue.length === 0) {
    return <p className="text-ink-dim text-sm font-mono">Queue's empty — send a link to get things rolling.</p>;
  }

  return (
    <ul className="flex flex-col gap-2">
      {queue.map((clip, i) => (
        <li
          key={clip.clipId}
          className={`flex items-center justify-between gap-3 rounded-lg border px-3 py-2 bg-panel2/60 ${STATUS_STYLE[clip.status]}`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <span className="font-mono text-xs text-ink-dim w-5">{String(i + 1).padStart(2, '0')}</span>
            <div className="min-w-0">
              <p className="text-sm font-medium truncate">{clip.submittedByNickname}'s clip</p>
              <p className="text-xs text-ink-dim font-mono">{PROVIDER_LABEL[clip.provider]}</p>
            </div>
          </div>
          <span className="text-[10px] font-mono uppercase tracking-wide shrink-0">{clip.status.replace('-', ' ')}</span>
        </li>
      ))}
    </ul>
  );
}
