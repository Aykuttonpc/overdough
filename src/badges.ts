import { chase, closest, noToday, onCard, wantOf, CARD, type Badge, type Want } from './climb.ts';
import { dayOf, noStreak, visit } from './days.ts';
import { boost, type Save } from './grow.ts';
import type { Round } from './round.ts';

export const BADGES: readonly Badge<Save>[] = [
  { id: 'lumps', name: 'Lump Hunter', what: (n) => `Poke ${n} lumps`, at: [100, 1000, 5000], of: (s) => s.lumps },
  { id: 'golds', name: 'Gold Finger', what: (n) => `Poke ${n} golden lumps`, at: [10, 75, 300], of: (s) => s.golds },
  { id: 'closes', name: 'Just in Time', what: (n) => `${n} last-moment pokes`, at: [10, 75, 300], of: (s) => s.closes },
  { id: 'holds', name: 'Iron Lid', what: (n) => `Hold it in ${n} times`, at: [3, 25, 100], of: (s) => s.holds },
  { id: 'row', name: 'On a Roll', what: (n) => `${n} lumps in a row`, at: [20, 45, 80], of: (s) => s.row },
  { id: 'best', name: 'Overfed', what: (n) => `${n} points in one feeding`, at: [1000, 2500, 4500], of: (s) => s.best },
  { id: 'seen', name: 'Bottomless', what: (n) => `Eat ${n} different things`, at: [6, 18, 30], of: (s) => s.seen },
  { id: 'jars', name: 'Jar Breaker', what: (n) => (n === 1 ? 'Finish a whole jar' : `Finish ${n} jars`), at: [1, 3, 10], of: (s) => s.jars },
  { id: 'days', name: 'Regular', what: (n) => `Feed it on ${n} days`, at: [3, 7, 30], of: (s) => s.streak.days },
];
export const WANTS: readonly (Want & { of: (r: Round) => number })[] = [
  { id: 'lumps', need: 120, text: 'It craves 120 lumps', short: 'lumps', of: (r) => r.pokes },
  { id: 'golds', need: 8, text: 'It craves 8 golden lumps', short: 'golden lumps', of: (r) => r.golds },
  { id: 'closes', need: 8, text: 'It craves 8 last-moment pokes', short: 'last-moment pokes', of: (r) => r.close },
  { id: 'holds', need: 3, text: 'It wants to hold it in 3 times', short: 'held', of: (r) => (r.over === 'held' ? 1 : 0) },
  { id: 'row', need: 25, text: 'It craves 25 lumps in a row', short: 'in a row', once: true, of: (r) => r.best },
  { id: 'feeds', need: 4, text: 'It wants 4 feedings', short: 'feedings', of: () => 1 },
];
export const freshCounts = () => ({ lumps: 0, golds: 0, closes: 0, holds: 0, row: 0, badges: {} as Record<string, number>, streak: noStreak(), today: noToday() });
/** Paid in feedings, not in fixed flour, so a prize is never worthless and never skips a place. */
export const prizeOf = (s: Save, tier: number) => Math.round([40, 100, 250][tier] * boost(s));
export const giftOf = (s: Save, stamps: number) => Math.round((stamps % CARD ? 60 : 300) * boost(s));

export function noted(s: Save, r: Round, day: number): { save: Save; gift: number } {
  const want = wantOf(WANTS, day), today = chase(s.today, want, day, want.of(r)), gift = today.stamps > s.today.stamps ? giftOf(s, today.stamps) : 0;
  return { gift, save: { ...s, flour: s.flour + gift, lumps: s.lumps + r.pokes, golds: s.golds + r.golds, closes: s.closes + r.close, holds: s.holds + (r.over === 'held' ? 1 : 0), row: Math.max(s.row, r.best), streak: visit(s.streak, day), today } };
}
/** What the reminders after one and three days say: that day's craving, then the nearest badge. */
export function nag(s: Save, i: number, at: Date): [string, string] | undefined {
  if (i === 1) return [`${wantOf(WANTS, dayOf(at)).text} today`, `Do it for stamp ${(onCard(s.today) % CARD) + 1} of ${CARD}.`];
  const near = i === 2 ? closest(s, BADGES) : null;
  return near ? [`So close to the ${near.badge.name} badge`, `${near.badge.what(near.step.need)}. You are at ${near.step.have}.`] : undefined;
}
