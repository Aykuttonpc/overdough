const DAY = 864e5, FIRST = Date.UTC(2026, 11, 23) / DAY;
/** The calendar day where the player is, as a number that grows by one every midnight. */
export const dayOf = (now: Date) => Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / DAY - FIRST;

export type Streak = { days: number; last: number };
export const noStreak = (): Streak => ({ days: 0, last: -99 });
/** One missed day is free. After a longer break the count stays where it was and goes on from there. */
export const visit = (s: Streak, day: number): Streak => (day <= s.last ? s : { days: s.days === 0 || day - s.last <= 2 ? s.days + 1 : s.days, last: day });

export function seeded(seed: number) {
  let a = (seed ^ 0x9e3779b9) >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
/** A shuffled copy; the same seed always gives the same order. */
export function shuffled<T>(list: readonly T[], rand: () => number): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
  return out;
}
