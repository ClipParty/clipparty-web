'use client';

/**
 * Instagram doesn't offer what YouTube and TikTok do here: no autoplay,
 * no play/pause/mute control, and oEmbed needs a Meta developer app
 * token we don't have configured. Rather than a broken-looking fake
 * embed, this is upfront about opening in Instagram — the host taps
 * through, plays it there, and comes back to advance the room.
 */
export function InstagramFallback({ url, submitterNickname }: { url: string; submitterNickname: string }) {
  return (
    <div className="w-full h-full flex flex-col items-center justify-center gap-3 px-6 text-center">
      <span className="font-mono text-xs uppercase tracking-widest text-violet">Instagram Reels</span>
      <p className="text-ink-dim text-sm max-w-xs">
        Instagram doesn't support inline playback here — open {submitterNickname}'s clip on Instagram, then come back to advance the room.
      </p>
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="rounded-full bg-violet text-ink font-display font-bold px-5 py-2.5 text-sm hover:brightness-110 transition"
      >
        Open on Instagram ↗
      </a>
    </div>
  );
}
