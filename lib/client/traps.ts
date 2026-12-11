/** The surprises this browser has created, so senders can find Mission Control again. */
export interface Trap {
  id: string;
  k: string;
  name: string;
  game: string;
  at: string;
}

const KEY = "thegame:traps";

export function loadTraps(): Trap[] {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(raw) ? (raw as Trap[]).slice(0, 20) : [];
  } catch {
    return [];
  }
}

export function saveTrap(t: Trap) {
  try {
    const all = [t, ...loadTraps().filter((x) => x.id !== t.id)].slice(0, 20);
    localStorage.setItem(KEY, JSON.stringify(all));
  } catch {
    /* private mode */
  }
}
