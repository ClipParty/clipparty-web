'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { useSocket } from '@/lib/socket';
import { loadSession } from '@/lib/session';
import { RoomCodeBadge } from '@/components/RoomCodeBadge';
import { PlayerBubble } from '@/components/PlayerBubble';
import { QueuePanel } from '@/components/QueuePanel';
import { CaptionBoard } from '@/components/CaptionBoard';
import { CountdownRing } from '@/components/CountdownRing';
import { Scoreboard } from '@/components/Scoreboard';
import { ClipEmbed } from '@/components/ClipEmbed';
import {
  AnonymizedCaption,
  ClipEntry,
  PlayerState,
  RoundPhaseEvent,
  VoteRoundResult,
} from '@/lib/types';

type Phase = 'idle' | 'caption' | 'vote' | 'results';

export default function TvPage() {
  const params = useParams<{ code: string }>();
  const code = params.code;
  const { socket, connected } = useSocket();

  const [ready, setReady] = useState(false);
  const [joinError, setJoinError] = useState<string | null>(null);
  const [hostPlayerId, setHostPlayerId] = useState<string | null>(null);
  const [myPlayerId, setMyPlayerId] = useState<string | null>(null);
  const [players, setPlayers] = useState<PlayerState[]>([]);
  const [queue, setQueue] = useState<ClipEntry[]>([]);
  const [nowPlayingClipId, setNowPlayingClipId] = useState<string | null>(null);

  const [phase, setPhase] = useState<Phase>('idle');
  const [phaseEvent, setPhaseEvent] = useState<RoundPhaseEvent | null>(null);
  const [remainingMs, setRemainingMs] = useState(0);
  const [submitted, setSubmitted] = useState(0);
  const [votesIn, setVotesIn] = useState(0);
  const [captions, setCaptions] = useState<AnonymizedCaption[]>([]);
  const [results, setResults] = useState<VoteRoundResult | null>(null);
  // Set the first time the host clicks any playback control. That click
  // is the user gesture browsers require before audio may play, so it's
  // what unlocks sound for every clip afterwards.
  const [soundEnabled, setSoundEnabled] = useState(false);

  const isHost = myPlayerId && hostPlayerId && myPlayerId === hostPlayerId;
  const nowPlaying = queue.find((c) => c.clipId === nowPlayingClipId) ?? null;

  // Join (or reconnect into) the room on mount.
  useEffect(() => {
    if (!connected || !code) return;
    const session = loadSession(code);
    if (!session) {
      setJoinError('No session found for this room on this device. Host again from the home screen.');
      return;
    }

    socket.emit('room:join', { code, nickname: session.nickname, avatar: session.avatar, playerId: session.playerId });

    const onJoined = (snap: any) => {
      setMyPlayerId(snap.playerId);
      setHostPlayerId(snap.room.hostPlayerId);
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

  // Presence broadcasts.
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

  // Queue + playback.
  useEffect(() => {
    const onQueueUpdated = (snap: { queue: ClipEntry[]; nowPlayingClipId: string | null }) => {
      setQueue(snap.queue);
      setNowPlayingClipId(snap.nowPlayingClipId);
    };
    const onNowPlaying = (snap: { queue: ClipEntry[]; nowPlayingClipId: string | null }) => {
      setQueue(snap.queue);
      setNowPlayingClipId(snap.nowPlayingClipId);
      // A fresh clip means a clean slate for the round UI.
      setPhase('idle');
      setPhaseEvent(null);
      setCaptions([]);
      setResults(null);
      setSubmitted(0);
      setVotesIn(0);
    };
    socket.on('queue:updated', onQueueUpdated);
    socket.on('queue:now-playing', onNowPlaying);
    return () => {
      socket.off('queue:updated', onQueueUpdated);
      socket.off('queue:now-playing', onNowPlaying);
    };
  }, [socket]);

  // Round lifecycle.
  useEffect(() => {
    const onPhase = (e: RoundPhaseEvent) => {
      setPhaseEvent(e);
      setPhase(e.phase);
      setRemainingMs(e.durationMs);
      if (e.phase === 'caption') {
        setCaptions([]);
        setResults(null);
        setSubmitted(0);
      }
      if (e.phase === 'vote') setVotesIn(0);
    };
    const onTick = (t: { phase: 'caption' | 'vote'; remainingMs: number }) => setRemainingMs(t.remainingMs);
    const onCaptionProgress = (p: { submitted: number }) => setSubmitted(p.submitted);
    const onRevealed = (r: { captions: AnonymizedCaption[] }) => setCaptions(r.captions);
    const onVoteProgress = (p: { votesIn: number }) => setVotesIn(p.votesIn);
    const onResults = (r: VoteRoundResult) => {
      setResults(r);
      setPhase('results');
    };

    socket.on('round:phase', onPhase);
    socket.on('round:tick', onTick);
    socket.on('caption:progress', onCaptionProgress);
    socket.on('caption:revealed', onRevealed);
    socket.on('vote:progress', onVoteProgress);
    socket.on('vote:results', onResults);
    return () => {
      socket.off('round:phase', onPhase);
      socket.off('round:tick', onTick);
      socket.off('caption:progress', onCaptionProgress);
      socket.off('caption:revealed', onRevealed);
      socket.off('vote:progress', onVoteProgress);
      socket.off('vote:results', onResults);
    };
  }, [socket]);

  const connectedCount = players.filter((p) => p.connected).length;

  const advance = () => {
    setSoundEnabled(true);
    myPlayerId && socket.emit('clip:advance', { code, playerId: myPlayerId });
  };
  const shuffle = () => myPlayerId && socket.emit('clip:shuffle', { code, playerId: myPlayerId });
  const startLaughBattle = () =>
    myPlayerId && nowPlayingClipId && socket.emit('round:start-captions', { code, playerId: myPlayerId, clipId: nowPlayingClipId });
  const reportBroken = () =>
    myPlayerId && nowPlayingClipId && socket.emit('clip:report-failed', { code, playerId: myPlayerId, clipId: nowPlayingClipId });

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
        <p className="text-ink-dim font-mono animate-pulseGlow">Tuning in…</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen px-6 py-8 md:px-12 md:py-10 bg-scanlines">
      <header className="flex items-start justify-between mb-8 flex-wrap gap-6">
        <RoomCodeBadge code={code} />
        <div className="flex flex-wrap gap-4 justify-end">
          {players.map((p) => (
            <PlayerBubble key={p.playerId} player={p} />
          ))}
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-[2fr,1fr] gap-8">
        <section>
          {/* Now-playing "screen" */}
          <div className="relative rounded-3xl border border-line bg-panel aspect-video flex items-center justify-center overflow-hidden shadow-glow-cyan mb-6">
            {nowPlaying ? (
              <div className="h-full aspect-[9/16] max-w-full">
                <ClipEmbed clip={nowPlaying} soundEnabled={soundEnabled} />
              </div>
            ) : (
              <p className="text-ink-dim font-mono">Nothing queued yet — send a clip from your phone</p>
            )}
          </div>

          {/* Round area */}
          {phase === 'caption' && (
            <div className="rounded-2xl border border-violet/40 bg-panel2 p-6 flex items-center justify-between gap-6 mb-6">
              <div>
                <p className="font-display text-xl">Caption this.</p>
                <p className="text-ink-dim text-sm font-mono mt-1">{submitted} / {connectedCount} submitted</p>
              </div>
              {phaseEvent && <CountdownRing remainingMs={remainingMs} durationMs={phaseEvent.durationMs} size={72} />}
            </div>
          )}

          {phase === 'vote' && (
            <div className="rounded-2xl border border-cyan/40 bg-panel2 p-6 mb-6">
              <div className="flex items-center justify-between gap-6 mb-4">
                <div>
                  <p className="font-display text-xl">Vote on your phone.</p>
                  <p className="text-ink-dim text-sm font-mono mt-1">{votesIn} / {connectedCount} voted</p>
                </div>
                {phaseEvent && <CountdownRing remainingMs={remainingMs} durationMs={phaseEvent.durationMs} size={72} />}
              </div>
              <CaptionBoard captions={captions} />
            </div>
          )}

          {phase === 'results' && results && (
            <div className="rounded-2xl border border-pink/40 bg-panel2 p-6 mb-6">
              <p className="font-display text-xl mb-4">Round results</p>
              <div className="flex flex-col gap-2">
                {results.results
                  .slice()
                  .sort((a, b) => b.voteCount - a.voteCount)
                  .map((r) => (
                    <div
                      key={r.captionId}
                      className={`rounded-lg border px-4 py-3 flex items-center justify-between gap-4 ${
                        r.captionId === results.winnerCaptionId ? 'border-amber bg-amber/10' : 'border-line bg-panel'
                      }`}
                    >
                      <div>
                        <p>{r.text}</p>
                        <p className="text-ink-dim text-xs font-mono mt-0.5">— {r.authorNickname}</p>
                      </div>
                      <span className="font-mono text-cyan shrink-0">{r.voteCount} votes</span>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* Host controls */}
          {isHost && (
            <div className="flex flex-wrap gap-3">
              <button
                onClick={advance}
                className="rounded-full bg-pink text-bg font-display font-bold px-6 py-3 shadow-glow hover:brightness-110 transition"
              >
                {nowPlaying ? 'Next clip' : 'Start playback'}
              </button>
              <button
                onClick={shuffle}
                className="rounded-full border border-line px-6 py-3 text-ink-dim hover:border-violet hover:text-ink transition"
              >
                Shuffle queue
              </button>
              {nowPlaying && phase === 'idle' && (
                <button
                  onClick={startLaughBattle}
                  className="rounded-full border border-violet text-violet px-6 py-3 hover:bg-violet/10 transition"
                >
                  Start Laugh Battle
                </button>
              )}
              {nowPlaying && (
                <button
                  onClick={reportBroken}
                  className="rounded-full border border-line px-6 py-3 text-ink-dim hover:border-pink hover:text-pink transition"
                >
                  Mark clip broken
                </button>
              )}
            </div>
          )}
        </section>

        <aside className="flex flex-col gap-8">
          <div>
            <h2 className="font-mono text-xs uppercase tracking-widest text-ink-dim mb-3">Up next</h2>
            <QueuePanel queue={queue.filter((c) => c.status === 'queued')} />
          </div>
          {results && (
            <div>
              <h2 className="font-mono text-xs uppercase tracking-widest text-ink-dim mb-3">Scoreboard</h2>
              <Scoreboard scoreboard={results.scoreboard} />
            </div>
          )}
        </aside>
      </div>
    </main>
  );
}
