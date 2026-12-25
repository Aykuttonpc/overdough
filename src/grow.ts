import { freshCounts } from './badges.ts';
import { FACES, FLOURS, type Look } from './looks.ts';

export type Pack = 'moods' | 'flours' | 'moon';
export type Save = { v: 1; flour: number; level: number; jars: number; since: number; best: number; feeds: number; pokes: number; packs: Pack[]; tried: string[]; paid: string[]; bites: number; face: string; skin: string; seen: number; nudge: 'new' | 'on' | 'off' } & ReturnType<typeof freshCounts>;
export const newSave = (): Save => ({ v: 1, flour: 0, level: 0, jars: 0, since: Date.now(), best: 0, feeds: 0, pokes: 0, packs: [], tried: [], paid: [], bites: 0, face: 'plain', skin: 'plain', seen: 0, nudge: 'new', ...freshCounts() });
export function readSave(text: string | null): Save {
  try { const s = JSON.parse(text ?? ''); return s?.v === 1 ? { ...newSave(), ...s } : newSave(); } catch { return newSave(); }
}
/** Six things per place. The dough eats one on every level. */
export const PLACES: { name: string; lost: string; eats: string[] }[] = [
  { name: 'The Jar', lost: 'The jar never stood a chance', eats: ['Spoon', 'Sugar Cube', 'Egg', 'Strawberry', 'Cookie', 'Jar Lid'] },
  { name: 'The Fridge', lost: 'The fridge light is off now', eats: ['Milk', 'Cheese', 'Pickle', 'Pizza Slice', 'Ice Pop', 'Leftover Fish'] },
  { name: 'The Kitchen', lost: 'Dinner is cancelled', eats: ['Frying Pan', 'Toaster', 'Rubber Duck', 'Cactus', 'Alarm Clock', 'Chair'] },
  { name: 'The House', lost: 'Insurance does not cover dough', eats: ['Sofa', 'Television', 'Bathtub', 'Guitar', 'Front Door', 'Roof'] },
  { name: 'The Town', lost: 'The town is a snack', eats: ['Mailbox', 'Traffic Light', 'Bicycle', 'School Bus', 'Water Tower', 'Ferris Wheel'] },
  { name: 'The Coast', lost: 'The sea tastes salty', eats: ['Sailboat', 'Lighthouse', 'Submarine', 'Whale', 'Bridge', 'Volcano'] },
  { name: 'The Planet', lost: 'Geography is over', eats: ['Pyramid', 'Iceberg', 'Hot Air Balloon', 'Rain Cloud', 'Jet', 'The Equator'] },
  { name: 'The Moon', lost: 'Nobody can hear it chew', eats: ['Moon Flag', 'Rover', 'Rocket', 'UFO', 'Comet', 'The Moon'] },
];
export const FREE = 30, ALL = 48, FREE_TILL = 9;
export const EATS = PLACES.flatMap((p) => p.eats);
export const topOf = (s: Save) => (s.packs.includes('moon') ? ALL : FREE);
/** A finished jar keeps its last place on screen instead of showing the next one. */
export const placeIn = (s: Save) => Math.min(Math.floor(s.level / 6), topOf(s) / 6 - 1);
export function costOf(level: number) {
  const c = level ? 20 * 1.355 ** level : 10, unit = 10 ** Math.max(0, Math.floor(Math.log10(c)) - 1);
  return Math.round(c / unit) * unit;
}
export const boost = (s: Save) => 1.2 ** s.level * (1 + 0.1 * s.jars);
export const flourFor = (s: Save, points: number) => Math.max(1, Math.round((points / 45) * boost(s)));
export const HOURS = 8;
export const perHour = (s: Save) => 6 * boost(s);
export const risen = (s: Save, now: number) => Math.floor((Math.min(HOURS * 36e5, Math.max(0, now - s.since)) / 36e5) * perHour(s));
export const isFull = (s: Save, now: number) => now - s.since >= HOURS * 36e5;
export const collect = (s: Save, now: number): Save => ({ ...s, flour: s.flour + risen(s, now), since: now });
export const canGrow = (s: Save) => s.level < topOf(s) && (s.bites > 0 || s.flour >= costOf(s.level));
/** Saved flour goes first; a bought bite is only used when there is not enough. */
export const usesBite = (s: Save) => s.bites > 0 && s.flour < costOf(s.level);
export const grow = (s: Save): Save => (canGrow(s) ? { ...s, flour: usesBite(s) ? s.flour : s.flour - costOf(s.level), bites: usesBite(s) ? s.bites - 1 : s.bites, level: s.level + 1, seen: Math.max(s.seen, s.level + 1) } : s);
export const isDone = (s: Save) => s.level >= topOf(s);
export const newJar = (s: Save, now: number): Save => (isDone(s) ? { ...s, level: 0, flour: 0, jars: s.jars + 1, since: now } : s);
export function fed(s: Save, points: number) {
  const flour = flourFor(s, points);
  return { flour, best: s.feeds > 0 && points > s.best, save: { ...s, flour: s.flour + flour, best: Math.max(s.best, points), feeds: s.feeds + 1 } };
}
/** Ten pokes at home are worth one small burp. */
export function prod(s: Save) {
  const pokes = s.pokes + 1, burp = pokes % 10 ? 0 : Math.max(1, Math.round(boost(s)));
  return { burp, save: { ...s, pokes, flour: s.flour + burp } };
}
export function weight(level: number): string {
  const lb = 0.5 * 1.62 ** level * (level > FREE ? 1.9 ** (level - FREE) : 1);
  const [n, unit] = lb < 2e3 ? [lb, 'lb'] : lb < 2e6 ? [lb / 2e3, 'tons'] : lb < 2e9 ? [lb / 2e6, 'thousand tons'] : lb < 2e12 ? [lb / 2e9, 'million tons'] : [lb / 2e12, 'billion tons'];
  return `${n < 10 ? n.toFixed(1) : Math.round(n)} ${unit}`;
}
export const short = (n: number) => (n < 1e4 ? `${Math.floor(n)}` : n < 1e6 ? `${(n / 1e3).toFixed(n < 1e5 ? 1 : 0)}K` : n < 1e9 ? `${(n / 1e6).toFixed(1)}M` : `${(n / 1e9).toFixed(1)}B`);
export const hasLook = (s: Save, l: Look) => (l.pack ? s.packs.includes(l.pack) : s.seen >= l.at);
export const newLook = (level: number) => [...FACES, ...FLOURS].find((l) => !l.pack && l.at === level && level > 0);

const TEXT = [
  ['Your dough is full', 'It stopped rising. It is looking at the spoon.'],
  ['The dough learned to knock', 'It has been rising without you.'],
  ['Something ate the oven mitt', 'We are not naming names. Come and collect the flour.'],
];
/** Told once when the dough is full, then after about one and three days, never at night. */
export function plan(s: Save, now: Date, own?: (i: number, at: Date) => [string, string] | undefined): { at: Date; title: string; body: string }[] {
  if (s.nudge !== 'on') return [];
  return [s.since + HOURS * 36e5, now.getTime() + 30 * 36e5, now.getTime() + 78 * 36e5].flatMap((ms, i) => {
    const at = new Date(ms);
    if (at.getHours() >= 21) at.setDate(at.getDate() + 1);
    if (at.getHours() >= 21 || at.getHours() < 10) at.setHours(10, 0, 0, 0);
    return at.getTime() <= now.getTime() + 36e5 ? [] : [{ at, title: (own?.(i, at) ?? TEXT[i])[0], body: (own?.(i, at) ?? TEXT[i])[1] }];
  });
}
