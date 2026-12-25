import { seeded, shuffled } from './days.ts';

/** A badge has a few steps. The save only remembers how many of them were collected. */
export type Badge<S> = { id: string; name: string; what: (n: number) => string; at: readonly number[]; of: (s: S) => number };
type Has = { badges: Record<string, number> };
export type Step = { tier: number; all: boolean; need: number; have: number; part: number; ready: boolean };
export function stepOf<S extends Has>(s: S, b: Badge<S>): Step {
  const tier = Math.min(s.badges[b.id] ?? 0, b.at.length), all = tier >= b.at.length, need = b.at[Math.min(tier, b.at.length - 1)], got = b.of(s), have = Math.min(need, got);
  return { tier, all, need, have, part: all ? 1 : have / need, ready: !all && got >= need };
}
export const waiting = <S extends Has>(s: S, list: readonly Badge<S>[]) => list.filter((b) => stepOf(s, b).ready).length;
export const claim = <S extends Has>(s: S, b: Badge<S>): S => { const n = stepOf(s, b); return n.ready ? { ...s, badges: { ...s.badges, [b.id]: n.tier + 1 } } : s; };
/** The unfinished step the player is nearest to, so there is always something almost done. */
export function closest<S extends Has>(s: S, list: readonly Badge<S>[]) {
  let top: { badge: Badge<S>; step: Step } | null = null;
  for (const badge of list) { const step = stepOf(s, badge); if (!step.all && !step.ready && step.have > 0 && (!top || step.part > top.step.part)) top = { badge, step }; }
  return top;
}

/** One wish a day. `last` is the day of the newest stamp; stamps never go away. */
export type Today = { day: number; got: number; stamps: number; last: number };
export type Want = { id: string; need: number; text: string; short: string; once?: boolean };
export const CARD = 7;
export const noToday = (): Today => ({ day: -99, got: 0, stamps: 0, last: -99 });
export const wantOf = <W extends Want>(list: readonly W[], day: number): W => { const n = list.length; return shuffled(list, seeded(Math.floor(day / n) + 5))[((day % n) + n) % n]; };
export const stamped = (t: Today, day: number) => t.last >= day;
export const gotOn = (t: Today, day: number) => (t.day === day ? t.got : 0);
/** `once` wishes need one good round, the others add up over the day. */
export function chase(t: Today, want: Want, day: number, n: number): Today {
  if (stamped(t, day)) return t;
  const got = Math.min(want.need, want.once ? Math.max(gotOn(t, day), n) : gotOn(t, day) + n), done = got >= want.need;
  return { day, got, stamps: t.stamps + (done ? 1 : 0), last: done ? day : t.last };
}
/** 1 to 7: how many stamps the open card shows; a full card stays full until the next stamp. */
export const onCard = (t: Today) => (t.stamps ? ((t.stamps - 1) % CARD) + 1 : 0);
