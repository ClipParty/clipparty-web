'use client';

interface PlayerSession {
  code: string;
  playerId: string;
  nickname: string;
  avatar: string;
}

const KEY = 'clipparty:session';

export function saveSession(session: PlayerSession) {
  if (typeof window === 'undefined') return;
  window.sessionStorage.setItem(KEY, JSON.stringify(session));
}

export function loadSession(code: string): PlayerSession | null {
  if (typeof window === 'undefined') return null;
  const raw = window.sessionStorage.getItem(KEY);
  if (!raw) return null;
  try {
    const parsed: PlayerSession = JSON.parse(raw);
    return parsed.code === code ? parsed : null;
  } catch {
    return null;
  }
}

export function clearSession() {
  if (typeof window === 'undefined') return;
  window.sessionStorage.removeItem(KEY);
}
