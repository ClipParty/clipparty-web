'use client';

import { useEffect, useRef, useState } from 'react';
import { loadYouTubeApi } from '@/lib/youtube-loader';

/**
 * Plays with sound whenever the browser will allow it.
 *
 * Browsers only permit unmuted autoplay after the page has received a
 * real user interaction. On the TV screen the host clicks "Start
 * playback" / "Next clip" for every single clip, so by the time a clip
 * mounts we're inside that gesture's activation window — `soundEnabled`
 * carries that fact down from the host controls.
 *
 * It still starts muted for a beat and unmutes immediately on ready:
 * muted autoplay is the one path guaranteed to *start*, so this way a
 * clip never fails to play just because audio was blocked. We then
 * verify with isMuted() and only surface the tap-for-sound button if the
 * unmute was actually refused.
 */
export function YouTubeEmbed({ videoId, soundEnabled = false }: { videoId: string; soundEnabled?: boolean }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<any>(null);
  const elementId = useRef(`yt-player-${videoId}-${Math.random().toString(36).slice(2, 8)}`);
  const [muted, setMuted] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;

    loadYouTubeApi().then((YT) => {
      if (cancelled || !containerRef.current) return;
      playerRef.current = new YT.Player(elementId.current, {
        videoId,
        playerVars: {
          autoplay: 1,
          mute: 1,
          playsinline: 1,
          controls: 1,
          rel: 0,
          modestbranding: 1,
          enablejsapi: 1,
        },
        events: {
          onReady: (e: any) => {
            e.target.playVideo();
            if (!soundEnabled) return;
            // Unmute on the back of the host's click. Retry once on a
            // short delay — some browsers ignore an unMute() issued in
            // the same tick the player becomes ready.
            const tryUnmute = () => {
              e.target.unMute();
              e.target.setVolume(100);
              setMuted(e.target.isMuted?.() ?? false);
            };
            tryUnmute();
            setTimeout(tryUnmute, 350);
          },
          onError: () => setError(true),
        },
      });
    });

    return () => {
      cancelled = true;
      playerRef.current?.destroy?.();
      playerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [videoId, soundEnabled]);

  const handleUnmute = () => {
    playerRef.current?.unMute();
    playerRef.current?.setVolume(100);
    setMuted(false);
  };

  if (error) {
    return (
      <div className="w-full h-full flex items-center justify-center text-ink-dim font-mono text-sm px-6 text-center">
        This video isn't available for embedding — try the link on the queue card instead.
      </div>
    );
  }

  return (
    <div className="relative w-full h-full">
      <div id={elementId.current} ref={containerRef} className="w-full h-full" />
      {muted && (
        <button
          onClick={handleUnmute}
          className="absolute bottom-3 right-3 rounded-full bg-panel/90 border border-line px-3 py-1.5 text-xs font-mono text-ink flex items-center gap-1.5 hover:border-cyan transition"
        >
          🔇 Tap for sound
        </button>
      )}
    </div>
  );
}
