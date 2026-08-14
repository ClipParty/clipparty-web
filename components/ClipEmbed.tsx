'use client';

import { ClipEntry } from '@/lib/types';
import { YouTubeEmbed } from './embeds/YouTubeEmbed';
import { TikTokEmbed } from './embeds/TikTokEmbed';
import { InstagramFallback } from './embeds/InstagramFallback';

export function ClipEmbed({ clip, soundEnabled = false }: { clip: ClipEntry; soundEnabled?: boolean }) {
  if (clip.provider === 'youtube-shorts' && clip.embedId) {
    return <YouTubeEmbed key={clip.clipId} videoId={clip.embedId} soundEnabled={soundEnabled} />;
  }

  if (clip.provider === 'tiktok' && clip.embedId) {
    return <TikTokEmbed key={clip.clipId} postId={clip.embedId} soundEnabled={soundEnabled} />;
  }

  if (clip.provider === 'instagram') {
    return <InstagramFallback url={clip.url} submitterNickname={clip.submittedByNickname} />;
  }

  // TikTok short links (vm.tiktok.com) resolve to a post ID only via a
  // redirect we don't follow server-side — same "open externally" pattern
  // as Instagram rather than a broken embed.
  return (
    <div className="w-full h-full flex flex-col items-center justify-center gap-3 px-6 text-center">
      <span className="font-mono text-xs uppercase tracking-widest text-ink-dim">Can't embed this link</span>
      <p className="text-ink-dim text-sm max-w-xs">
        {clip.submittedByNickname}'s clip uses a short link we can't embed directly.
      </p>
      <a
        href={clip.url}
        target="_blank"
        rel="noopener noreferrer"
        className="rounded-full border border-line text-ink px-5 py-2.5 text-sm hover:border-cyan transition"
      >
        Open link ↗
      </a>
    </div>
  );
}
