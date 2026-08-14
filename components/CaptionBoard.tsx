'use client';

import { AnonymizedCaption } from '@/lib/types';

export function CaptionBoard({
  captions,
  selectable = false,
  onSelect,
  selectedId,
  disabled,
}: {
  captions: AnonymizedCaption[];
  selectable?: boolean;
  onSelect?: (captionId: string) => void;
  selectedId?: string | null;
  disabled?: boolean;
}) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {captions.map((c, i) => {
        const isSelected = selectedId === c.captionId;
        const letter = String.fromCharCode(65 + i);
        const Wrapper = selectable ? 'button' : 'div';
        return (
          <Wrapper
            key={c.captionId}
            {...(selectable
              ? { onClick: () => onSelect?.(c.captionId), disabled, type: 'button' as const }
              : {})}
            className={`text-left rounded-xl border p-4 transition-colors ${
              isSelected
                ? 'border-pink bg-pink/10 shadow-glow'
                : 'border-line bg-panel2 hover:border-violet/60'
            } ${selectable ? 'cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed' : ''}`}
          >
            <span className="font-mono text-xs text-violet font-semibold">{letter}</span>
            <p className="mt-1.5 text-ink leading-snug">{c.text}</p>
          </Wrapper>
        );
      })}
    </div>
  );
}
