'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { useSocket } from '@/lib/socket';
import { loadSession } from '@/lib/session';
import { PlayerBubble } from '@/components/PlayerBubble';
import { CaptionBoard } from '@/components/CaptionBoard';
import { CountdownRing } from '@/components/CountdownRing';
import { AnonymizedCaption, PlayerState, RoundPhaseEvent } from '@/lib/types';

type Phase = 'idle' | 'caption' | 'vote' | 'results';

export default function PlayPage() {
  const params = useParams<{ code: string }>();
  const code = params.code;
  const { socket, connected } = useSocket();

  const [ready, setReady] = useState(false);
  const [joinError, setJoinError] = useState<string | null>(null);
  const [myPlayerId, setMyPlayerId] = useState<string | null>(null);
  const [players, setPlayers] = useState<PlayerState[]>([]);
  const [nowPlayingClipId, setNowPlayingClipId] = useState<string | null>(null);

  const [clipUrl, setClipUrl] = useState('');
  const [submitStatus, setSubmitStatus] = useState<string | null>(null);

  const [phase, setPhase] = useState<Phase>('idle');
  const [phaseEvent, setPhaseEvent] = useState<RoundPhaseEvent | null>(null);
  const [remainingMs, setRemainingMs] = useState(0);
  const [captionText, setCaptionText] = useState('');
  const [captionSubmitted, setCaptionSubmitted] = useState(false);
  const [captionMessage, setCaptionMessage] = useState<string | null>(null);
  const [captions, setCaptions] = useState<AnonymizedCaption[]>([]);
  const [selectedCaptionId, setSelectedCaptionId] = useState<string | null>(null);
  const [voteSubmitted, setVoteSubmitted] = useState(false);
  const [voteMessage, setVoteMessage] = useState<string | null>(null);
  const [myRoundScore, setMyRoundScore] = useState<{ nickname: string; score: number } | null>(null);

  const me = players.find((p) => p.playerId === myPlayerId) ?? null;

  useEffect(() => {
    if (!connected || !code) return;
    const session = loadSession(code);
    if (!session) {
      setJoinError('No session found for this room on this device. Join again from the home screen.');
      return;
    }
    socket.emit('room:join', { code, nickname: session.nickname, avatar: session.avatar, playerId: session.playerId });

    const onJoined = (snap: any) => {
      setMyPlayerId(snap.playerId);
      setPlayers(snap.players);
      setReady(true);
    };
    const onError = (e: { message: string }) => setJoinError(e.message);
    socket.once('room:joined', onJoined);
    socket.once('room:reconnected', onJoined);
    socket.once('room:error', onError);
    return () => {
      socket.off('room:joined', onJoined);
      socket.off('room:reconnected', onJoined);
      socket.off('room:error', onError);
    };
  }, [connected, code, socket]);

  useEffect(() => {
    const update = (snap: any) => setPlayers(snap.players);
    socket.on('room:player-joined', update);
    socket.on('room:player-reconnected', update);
    socket.on('room:player-disconnected', update);
    socket.on('room:player-left', update);
    return () => {
      socket.off('room:player-joined', update);
      socket.off('room:player-reconnected', update);
      socket.off('room:player-disconnected', update);
      socket.off('room:player-left', update);
    };
  }, [socket]);

  useEffect(() => {
    const onQueueUpdated = (snap: { nowPlayingClipId: string | null }) => setNowPlayingClipId(snap.nowPlayingClipId);
    const onNowPlaying = (snap: { nowPlayingClipId: string | null }) => {
      setNowPlayingClipId(snap.nowPlayingClipId);
      setPhase('idle');
      setPhaseEvent(null);
      setCaptionText('');
      setCaptionSubmitted(false);
      setCaptionMessage(null);
      setCaptions([]);
      setSelectedCaptionId(null);
      setVoteSubmitted(false);
      setVoteMessage(null);
      setMyRoundScore(null);
    };
    socket.on('queue:updated', onQueueUpdated as any);
    socket.on('queue:now-playing', onNowPlaying as any);
    return () => {
      socket.off('queue:updated', onQueueUpdated as any);
      socket.off('queue:now-playing', onNowPlaying as any);
    };
  }, [socket]);

  useEffect(() => {
    const onPhase = (e: RoundPhaseEvent) => {
      setPhaseEvent(e);
      setPhase(e.phase);
      setRemainingMs(e.durationMs);
      if (e.phase === 'caption') {
        setCaptionText('');
        setCaptionSubmitted(false);
        setCaptionMessage(null);
      }
      if (e.phase === 'vote') {
        setSelectedCaptionId(null);
        setVoteSubmitted(false);
        setVoteMessage(null);
      }
    };
    const onTick = (t: { remainingMs: number }) => setRemainingMs(t.remainingMs);
    const onCaptionAccepted = () => {
      setCaptionSubmitted(true);
      setCaptionMessage("You're in — hang tight for the reveal.");
    };
    const onCaptionRejected = (e: { reason: string }) => {
      setCaptionMessage(e.reason === 'already-submitted' ? "You've already sent one for this clip." : 'Type something first.');
    };
    const onRevealed = (r: { captions: AnonymizedCaption[] }) => setCaptions(r.captions);
    const onVoteAccepted = () => {
      setVoteSubmitted(true);
      setVoteMessage('Vote locked in.');
    };
    const onVoteRejected = (e: { reason: string }) => {
      setVoteMessage(
        e.reason === 'own-caption' ? "That one's yours — pick another." : e.reason === 'already-voted' ? "You've already voted." : 'Vote failed.',
      );
      setSelectedCaptionId(null);
    };
    const onResults = (r: { scoreboard: Array<{ playerId: string; nickname: string; score: number }> }) => {
      setPhase('results');
      const mine = myPlayerId ? r.scoreboard.find((s) => s.playerId === myPlayerId) : undefined;
      if (mine) setMyRoundScore(mine);
    };

    socket.on('round:phase', onPhase);
    socket.on('round:tick', onTick);
    socket.on('caption:accepted', onCaptionAccepted);
    socket.on('caption:rejected', onCaptionRejected);
    socket.on('caption:revealed', onRevealed);
    socket.on('vote:accepted', onVoteAccepted);
    socket.on('vote:rejected', onVoteRejected);
    socket.on('vote:results', onResults);
    return () => {
      socket.off('round:phase', onPhase);
      socket.off('round:tick', onTick);
      socket.off('caption:accepted', onCaptionAccepted);
      socket.off('caption:rejected', onCaptionRejected);
      socket.off('caption:revealed', onRevealed);
      socket.off('vote:accepted', onVoteAccepted);
      socket.off('vote:rejected', onVoteRejected);
      socket.off('vote:results', onResults);
    };
  }, [socket, myPlayerId]);

  const submitClip = () => {
    if (!clipUrl.trim() || !myPlayerId) return;
    socket.emit('clip:submit', { code, playerId: myPlayerId, url: clipUrl.trim() });
    setSubmitStatus('sent');

    const onRejected = (e: { reason: string }) => setSubmitStatus(`rejected: ${e.reason}`);
    const onProgress = () => setSubmitStatus('queued');
    socket.once('clip:rejected', onRejected);
    socket.once('queue:updated', onProgress);
    setClipUrl('');
    setTimeout(() => {
      socket.off('clip:rejected', onRejected);
      socket.off('queue:updated', onProgress);
    }, 3000);
  };

  const submitCaption = () => {
    if (!captionText.trim() || !myPlayerId || !nowPlayingClipId) return;
    socket.emit('caption:submit', { code, playerId: myPlayerId, clipId: nowPlayingClipId, text: captionText.trim() });
  };

  const castVote = (captionId: string) => {
    if (!myPlayerId || !nowPlayingClipId || voteSubmitted) return;
    setSelectedCaptionId(captionId);
    socket.emit('vote:cast', { code, playerId: myPlayerId, clipId: nowPlayingClipId, captionId });
  };

  if (joinError) {
    return (
      <main className="min-h-screen flex items-center justify-center px-6 text-center">
        <p className="text-pink font-mono max-w-sm">{joinError}</p>
      </main>
    );
  }

  if (!ready) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <p className="text-ink-dim font-mono animate-pulseGlow">Connecting…</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen flex flex-col pb-28">
      <header className="px-5 pt-6 pb-4 flex items-center justify-between border-b border-line">
        <div>
          <p className="font-mono text-xs text-ink-dim uppercase tracking-widest">Room {code}</p>
          <p className="font-display text-lg">{me ? `${me.avatar} ${me.nickname}` : ''}</p>
        </div>
        <div className="flex -space-x-3">
          {players.slice(0, 5).map((p) => (
            <div key={p.playerId} className="scale-75 origin-right">
              <PlayerBubble player={p} />
            </div>
          ))}
        </div>
      </header>

      <div className="flex-1 px-5 py-6 flex flex-col gap-6">
        {phase === 'caption' && nowPlayingClipId && (
          <section className="rounded-2xl border border-violet/40 bg-panel2 p-5">
            <div className="flex items-center justify-between mb-4">
              <p className="font-display text-lg">Caption it</p>
              {phaseEvent && <CountdownRing remainingMs={remainingMs} durationMs={phaseEvent.durationMs} size={56} />}
            </div>
            <textarea
              value={captionText}
              onChange={(e) => setCaptionText(e.target.value)}
              disabled={captionSubmitted}
              maxLength={280}
              rows={3}
              placeholder="Say something funny…"
              className="w-full rounded-xl bg-panel border border-line px-4 py-3 text-ink placeholder:text-ink-dim/50 focus:border-cyan outline-none disabled:opacity-50"
            />
            <button
              onClick={submitCaption}
              disabled={captionSubmitted || !captionText.trim()}
              className="mt-3 w-full rounded-full bg-violet text-ink font-display font-bold py-3 disabled:opacity-40"
            >
              {captionSubmitted ? 'Submitted' : 'Send caption'}
            </button>
            {captionMessage && <p className="text-ink-dim text-sm mt-2 font-mono">{captionMessage}</p>}
          </section>
        )}

        {phase === 'vote' && (
          <section>
            <div className="flex items-center justify-between mb-4">
              <p className="font-display text-lg">Vote for the best one</p>
              {phaseEvent && <CountdownRing remainingMs={remainingMs} durationMs={phaseEvent.durationMs} size={56} />}
            </div>
            <CaptionBoard
              captions={captions}
              selectable
              onSelect={castVote}
              selectedId={selectedCaptionId}
              disabled={voteSubmitted}
            />
            {voteMessage && <p className="text-ink-dim text-sm mt-3 font-mono">{voteMessage}</p>}
          </section>
        )}

        {phase === 'results' && (
          <section className="rounded-2xl border border-pink/40 bg-panel2 p-5 text-center">
            <p className="font-display text-lg mb-1">Round over</p>
            {myRoundScore && (
              <p className="text-ink-dim font-mono text-sm">
                Your score: <span className="text-cyan">{myRoundScore.score}</span>
              </p>
            )}
            <p className="text-ink-dim text-xs mt-3">Check the TV for the full scoreboard.</p>
          </section>
        )}

        {phase === 'idle' && (
          <section className="rounded-2xl border border-line bg-panel2 p-5 text-center">
            <p className="text-ink-dim">
              {nowPlayingClipId ? 'Waiting on the host to start the next round…' : 'Waiting for the host to start playback…'}
            </p>
          </section>
        )}
      </div>

      {/* Bottom-anchored clip submission — always available, thumb zone */}
      <div className="fixed bottom-0 left-0 right-0 bg-bg border-t border-line px-5 py-4">
        <div className="flex gap-2">
          <input
            value={clipUrl}
            onChange={(e) => setClipUrl(e.target.value)}
            placeholder="Paste a TikTok / Reel / Shorts link"
            className="flex-1 rounded-full bg-panel2 border border-line px-4 py-3 text-sm text-ink placeholder:text-ink-dim/50 focus:border-cyan outline-none"
          />
          <button
            onClick={submitClip}
            disabled={!clipUrl.trim()}
            className="rounded-full bg-pink text-bg font-display font-bold px-5 disabled:opacity-40"
          >
            Add
          </button>
        </div>
        {submitStatus && (
          <p className="text-xs font-mono text-ink-dim mt-1.5 px-1">
            {submitStatus === 'queued' ? 'Added to the queue.' : submitStatus.startsWith('rejected') ? submitStatus : ''}
          </p>
        )}
      </div>
    </main>
  );
}
