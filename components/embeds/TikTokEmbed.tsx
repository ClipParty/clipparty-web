'use client';

import { useEffect, useRef, useState } from 'react';

interface TikTokPlayerMessage {
  'x-tiktok-player'?: boolean;
  type?: string;
  value?: unknown;
}

/**
 * Same approach as the YouTube embed, driven by TikTok's postMessage
 * protocol rather than a JS SDK — TikTok's embed player is just an
 * iframe, no script to load.
 *
 * Starts muted so autoplay is guaranteed to begin, then unmutes on the
 * back of the host's click (see `soundEnabled`). TikTok doesn't report
 * mute state back reliably, so the tap-for-sound button stays available
 * as a manual fallback rather than being hidden optimistically.
 */
export function TikTokEmbed({ postId, soundEnabled = false }: { postId: string; soundEnabled?: boolean }) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [muted, setMuted] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const onMessage = (event: MessageEvent<TikTokPlayerMessage>) => {
      if (!event.data || !event.data['x-tiktok-player']) return;
      if (event.data.type === 'onPlayerError') {
        setError("This video isn't available for embedding — try the link on the queue card instead.");
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, []);

  // Unmute once the player has had a moment to come up. The host's
  // click on "Next clip" is what makes this permissible.
  useEffect(() => {
    if (!soundEnabled) return;
    const send = () => {
      iframeRef.current?.contentWindow?.postMessage(
        { type: 'unMute', 'x-tiktok-player': true },
        '*',
      );
    };
    const timers = [600, 1400, 2400].map((ms) => setTimeout(() => { send(); setMuted(false); }, ms));
    return () => timers.forEach(clearTimeout);
  }, [postId, soundEnabled]);

  const handleUnmute = () => {
    iframeRef.current?.contentWindow?.postMessage({ type: 'unMute', 'x-tiktok-player': true }, '*');
    setMuted(false);
  };

  if (error) {
    return <div className="w-full h-full flex items-center justify-center text-ink-dim font-mono text-sm px-6 text-center">{error}</div>;
  }

  const src = `https://www.tiktok.com/player/v1/${postId}?autoplay=1&muted=${soundEnabled ? 0 : 1}&controls=1&progress_bar=1&play_button=1&volume_control=0&fullscreen_button=0&timestamp=0&music_info=0&description=0&rel=0&native_context_menu=0&closed_caption=0`;

  return (
    <div className="relative w-full h-full">
      <iframe
        ref={iframeRef}
        src={src}
        className="w-full h-full"
        allow="autoplay; fullscreen"
        title="TikTok clip"
      />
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
