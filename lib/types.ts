export interface PlayerState {
  playerId: string;
  nickname: string;
  avatar: string;
  connected: boolean;
  isHost: boolean;
}

export interface RoomMeta {
  code: string;
  hostPlayerId: string;
  mode: 'casual' | 'laugh-battle';
}

export interface RoomSnapshot {
  room: RoomMeta;
  players: PlayerState[];
}

export type ClipStatus = 'queued' | 'now-playing' | 'played' | 'failed';

export interface ClipEntry {
  clipId: string;
  submittedByPlayerId: string;
  submittedByNickname: string;
  provider: 'tiktok' | 'instagram' | 'youtube-shorts';
  url: string;
  embedId?: string;
  status: ClipStatus;
}

export interface QueueSnapshot {
  queue: ClipEntry[];
  nowPlayingClipId: string | null;
}

export interface AnonymizedCaption {
  captionId: string;
  text: string;
}

export interface VoteRoundResult {
  clipId: string;
  results: Array<{
    captionId: string;
    text: string;
    authorPlayerId: string;
    authorNickname: string;
    voteCount: number;
  }>;
  winnerCaptionId: string | null;
  scoreboard: Array<{ playerId: string; nickname: string; score: number }>;
}

export interface RoundPhaseEvent {
  phase: 'caption' | 'vote';
  clipId: string;
  durationMs: number;
  endsAt: number;
}

export const AVATARS = ['🎬', '🐙', '🦊', '🐸', '🦄', '🐳', '🦖', '🐼', '🦉', '🐝', '🦋', '🐨'];
