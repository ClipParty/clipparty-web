'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSocket } from '@/lib/socket';
import { saveSession } from '@/lib/session';
import { AvatarPicker } from '@/components/AvatarPicker';
import { RoomSnapshot } from '@/lib/types';

export default function HostPage() {
  const router = useRouter();
  const { socket, connected } = useSocket();
  const [nickname, setNickname] = useState('');
  const [avatar, setAvatar] = useState('🎬');
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCreate = () => {
    if (!nickname.trim()) {
      setError('Pick a name first.');
      return;
    }
    setCreating(true);
    setError(null);
    socket.emit('room:create', { nickname: nickname.trim(), avatar });
    socket.once('room:created', (snap: RoomSnapshot & { room: { hostPlayerId: string } }) => {
      saveSession({ code: snap.room.code, playerId: snap.room.hostPlayerId, nickname: nickname.trim(), avatar });
      router.push(`/tv/${snap.room.code}`);
    });
  };

  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-6">
      <div className="w-full max-w-sm">
        <h1 className="font-display font-bold text-3xl mb-1">You're hosting</h1>
        <p className="text-ink-dim text-sm mb-8">This screen becomes the TV display. Everyone else joins from their phone.</p>

        <label className="block text-xs font-mono uppercase tracking-wide text-ink-dim mb-2">Your name</label>
        <input
          value={nickname}
          onChange={(e) => setNickname(e.target.value)}
          maxLength={20}
          placeholder="Host"
          className="w-full rounded-xl bg-panel2 border border-line px-4 py-3 mb-5 text-ink placeholder:text-ink-dim/50 focus:border-cyan outline-none"
        />

        <label className="block text-xs font-mono uppercase tracking-wide text-ink-dim mb-2">Avatar</label>
        <div className="mb-8">
          <AvatarPicker value={avatar} onChange={setAvatar} />
        </div>

        {error && <p className="text-pink text-sm mb-4">{error}</p>}

        <button
          onClick={handleCreate}
          disabled={creating || !connected}
          className="w-full rounded-full bg-pink text-bg font-display font-bold py-4 text-lg shadow-glow hover:brightness-110 transition disabled:opacity-40"
        >
          {!connected ? 'Connecting…' : creating ? 'Creating room…' : 'Create room'}
        </button>
      </div>
    </main>
  );
}
