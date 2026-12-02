export const API = 'https://geo-api.spanani.de';
const NAME_KEY = 'spanani.name'; // shared with the old daily games, stored as JSON

export function validName(s: string): string | null {
  const n = s.trim().replace(/\s+/g, ' ');
  return n.length >= 2 && n.length <= 16 && /^[\p{L}\p{N} _.-]+$/u.test(n) ? n : null;
}

export function getName(): string {
  try {
    const v: unknown = JSON.parse(localStorage.getItem(NAME_KEY) ?? '""');
    return typeof v === 'string' ? (validName(v) ?? '') : '';
  } catch {
    return '';
  }
}

export function saveName(name: string): void {
  try {
    localStorage.setItem(NAME_KEY, JSON.stringify(name));
  } catch {
    // ignore storage errors
  }
}

export async function submitDaily(r: { name: string; day: string; score: number; ms: number }): Promise<void> {
  const res = await fetch(`${API}/result`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: r.name, day: r.day, game: 'metas', mode: 'daily', tries: r.score, won: 1, ms: Math.round(r.ms) }),
  }).catch(() => null);
  if (!res?.ok) throw new Error('Eintragen hat nicht geklappt. Versuch es später nochmal.');
}

export interface BoardRow {
  name: string;
  score: number;
  ms: number;
  me: boolean;
}

interface BoardResponse {
  players: { name: string; games: Record<string, { tries: number; ms: number }> }[];
}

export async function loadBoard(day: string, name: string): Promise<BoardRow[]> {
  const res = await fetch(`${API}/board?name=${encodeURIComponent(name || 'Gast')}&day=${day}`);
  if (!res.ok) throw new Error(String(res.status));
  const data = (await res.json()) as BoardResponse;
  const me = name.toLowerCase();
  return data.players
    .filter((p) => p.games.metas)
    .map((p) => ({ name: p.name, score: p.games.metas.tries, ms: p.games.metas.ms, me: p.name.toLowerCase() === me }))
    .sort((a, b) => b.score - a.score || a.ms - b.ms);
}
