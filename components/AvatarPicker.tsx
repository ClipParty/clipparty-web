'use client';

import { AVATARS } from '@/lib/types';

export function AvatarPicker({ value, onChange }: { value: string; onChange: (avatar: string) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {AVATARS.map((a) => (
        <button
          key={a}
          type="button"
          onClick={() => onChange(a)}
          className={`w-11 h-11 rounded-full flex items-center justify-center text-xl border-2 transition-colors ${
            value === a ? 'border-pink bg-pink/10' : 'border-line bg-panel2 hover:border-violet/60'
          }`}
          aria-pressed={value === a}
          aria-label={`Choose avatar ${a}`}
        >
          {a}
        </button>
      ))}
    </div>
  );
}
