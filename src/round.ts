export type Kind = 'dough' | 'gold' | 'gas';
export type Lump = { id: number; slot: number; kind: Kind; age: number; life: number };
export type Round = { t: number; long: number; wait: number; lumps: Lump[]; spills: number; points: number; streak: number; best: number; pokes: number; close: number; golds: number; ids: number; first: boolean; over: null | 'held' | 'spilled' };
export const SLOTS = 9, SPILLS = 5, CLOSE = 0.25;
/** The very first feeding is shorter and slower, so almost everyone wins it. */
export const newRound = (first = false): Round => ({ t: 0, long: first ? 20 : 40, wait: 0.35, lumps: [], spills: 0, points: 0, streak: 0, best: 0, pokes: 0, close: 0, golds: 0, ids: 0, first, over: null });

const mix = (a: number, b: number, k: number) => a + (b - a) * Math.min(1, Math.max(0, k));
export const heat = (r: Round) => (r.first ? r.t / 90 : r.t / r.long);
export const lifeAt = (r: Round) => mix(1.75, 0.74, heat(r));
export const gapAt = (r: Round) => mix(0.92, 0.27, heat(r));
export const times = (streak: number) => Math.min(4, 1 + Math.floor(streak / 10));

export type News = { is: 'up' | 'spill' | 'gone'; lump: Lump } | { is: 'end'; held: boolean };
export function step(r: Round, dt: number, rand: () => number): News[] {
  if (r.over) return [];
  const news: News[] = [];
  r.t += dt; r.wait -= dt;
  for (const l of [...r.lumps]) {
    l.age += dt;
    if (l.age < l.life) continue;
    r.lumps.splice(r.lumps.indexOf(l), 1);
    if (l.kind === 'dough') { r.spills++; r.streak = 0; }
    news.push({ is: l.kind === 'dough' ? 'spill' : 'gone', lump: l });
  }
  if (r.spills >= SPILLS || r.t >= r.long) {
    r.over = r.spills >= SPILLS ? 'spilled' : 'held'; r.lumps = [];
    news.push({ is: 'end', held: r.over === 'held' });
    return news;
  }
  if (r.wait <= 0) {
    const free = Array.from({ length: SLOTS }, (_, i) => i).filter((i) => !r.lumps.some((l) => l.slot === i));
    r.wait = gapAt(r) * (0.8 + rand() * 0.4);
    if (free.length > 2) {
      const x = rand(), gas = !r.first && r.t > 8 && x < 0.13 && !r.lumps.some((l) => l.kind === 'gas');
      const kind: Kind = gas ? 'gas' : x > 0.94 && r.t > 2 ? 'gold' : 'dough';
      const lump: Lump = { id: ++r.ids, slot: free[Math.floor(rand() * free.length)], kind, age: 0, life: lifeAt(r) * (kind === 'gold' ? 0.8 : 1) };
      r.lumps.push(lump);
      news.push({ is: 'up', lump });
    }
  }
  return news;
}
export type Poke = { lump: Lump; points: number; close: boolean; gas: boolean; end: boolean };
export function poke(r: Round, slot: number): Poke | null {
  const l = r.lumps.find((x) => x.slot === slot);
  if (!l || r.over) return null;
  r.lumps.splice(r.lumps.indexOf(l), 1);
  if (l.kind === 'gas') {
    r.spills++; r.streak = 0;
    const end = r.spills >= SPILLS;
    if (end) { r.over = 'spilled'; r.lumps = []; }
    return { lump: l, points: 0, close: false, gas: true, end };
  }
  const close = l.kind === 'dough' && l.life - l.age <= CLOSE, points = (l.kind === 'gold' ? 50 : close ? 30 : 10) * times(r.streak);
  r.streak++; r.best = Math.max(r.best, r.streak); r.points += points; r.pokes++;
  if (close) r.close++;
  if (l.kind === 'gold') r.golds++;
  return { lump: l, points, close, gas: false, end: false };
}
export const score = (r: Round) => Math.round(r.points * (r.over === 'held' ? 1.5 : 1));
