'use client';

import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useSocket } from '@/lib/socket';
import { saveSession } from '@/lib/session';
import { AvatarPicker } from '@/components/AvatarPicker';
import { RoomSnapshot } from '@/lib/types';

const CODE_LENGTH = 5;

export default function JoinPage() {
  const router = useRouter();
  const { socket, connected } = useSocket();
  const [digits, setDigits] = useState<string[]>(Array(CODE_LENGTH).fill(''));
  const [nickname, setNickname] = useState('');
  const [avatar, setAvatar] = useState('🐙');
  const [joining, setJoining] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputsRef = useRef<Array<HTMLInputElement | null>>([]);

  const code = digits.join('');
  const codeComplete = code.length === CODE_LENGTH;

  const handleDigitChange = (i: number, value: string) => {
    const clean = value.replace(/[^0-9]/g, '').slice(-1);
    const next = [...digits];
    next[i] = clean;
    setDigits(next);
    if (clean && i < CODE_LENGTH - 1) inputsRef.current[i + 1]?.focus();
  };

  const handleKeyDown = (i: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !digits[i] && i > 0) inputsRef.current[i - 1]?.focus();
  };

  const handleJoin = () => {
    if (!codeComplete) {
      setError('Enter the full room code.');
      return;
    }
    if (!nickname.trim()) {
      setError('Pick a name first.');
      return;
    }
    setJoining(true);
    setError(null);
    socket.emit('room:join', { code, nickname: nickname.trim(), avatar });

    const onJoined = (snap: RoomSnapshot & { playerId: string }) => {
      saveSession({ code, playerId: snap.playerId, nickname: nickname.trim(), avatar });
      router.push(`/play/${code}`);
      cleanup();
    };
    const onError = (e: { message: string }) => {
      setError(e.message);
      setJoining(false);
      cleanup();
    };
    const cleanup = () => {
      socket.off('room:joined', onJoined);
      socket.off('room:error', onError);
    };
    socket.once('room:joined', onJoined);
    socket.once('room:error', onError);
  };

  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-6">
      <div className="w-full max-w-sm">
        <h1 className="font-display font-bold text-3xl mb-1">Join the room</h1>
        <p className="text-ink-dim text-sm mb-8">Grab the 5-digit code off the TV.</p>

        <div className="flex justify-between gap-2 mb-8">
          {digits.map((d, i) => (
            <input
              key={i}
              ref={(el) => {
                inputsRef.current[i] = el;
              }}
              value={d}
              onChange={(e) => handleDigitChange(i, e.target.value)}
              onKeyDown={(e) => handleKeyDown(i, e)}
              inputMode="numeric"
              maxLength={1}
              className="w-12 h-14 text-center text-2xl font-mono font-semibold rounded-xl bg-panel2 border border-line focus:border-cyan outline-none"
            />
          ))}
        </div>

        <label className="block text-xs font-mono uppercase tracking-wide text-ink-dim mb-2">Your name</label>
        <input
          value={nickname}
          onChange={(e) => setNickname(e.target.value)}
          maxLength={20}
          placeholder="Player"
          className="w-full rounded-xl bg-panel2 border border-line px-4 py-3 mb-5 text-ink placeholder:text-ink-dim/50 focus:border-cyan outline-none"
        />

        <label className="block text-xs font-mono uppercase tracking-wide text-ink-dim mb-2">Avatar</label>
        <div className="mb-8">
          <AvatarPicker value={avatar} onChange={setAvatar} />
        </div>

        {error && <p className="text-pink text-sm mb-4">{error}</p>}

        <button
          onClick={handleJoin}
          disabled={joining || !connected}
          className="w-full rounded-full bg-violet text-ink font-display font-bold py-4 text-lg hover:brightness-110 transition disabled:opacity-40"
        >
          {!connected ? 'Connecting…' : joining ? 'Joining…' : 'Join room'}
        </button>
      </div>
    </main>
  );
}
