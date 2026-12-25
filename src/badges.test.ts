import assert from 'node:assert/strict';
import test from 'node:test';
import { BADGES, giftOf, nag, noted, prizeOf, WANTS } from './badges.ts';
import { CARD, chase, claim, closest, noToday, onCard, stamped, stepOf, waiting, wantOf } from './climb.ts';
import { newSave, plan, readSave } from './grow.ts';
import { newRound } from './round.ts';

const round = (part: object) => ({ ...newRound(), over: 'held' as const, ...part });
test('an old save gets the new counters and keeps what it had', () => {
  const s = readSave(JSON.stringify({ v: 1, level: 7, seen: 7, best: 1200 }));
  assert.equal(s.lumps, 0); assert.equal(waiting(s, BADGES), 2); assert.equal(s.today.stamps, 0);
});
test('steps are collected one at a time and only once', () => {
  let s = { ...newSave(), lumps: 1000 }; const b = BADGES[0];
  s = claim(s, b); assert.equal(stepOf(s, b).tier, 1); assert.ok(stepOf(s, b).ready);
  s = claim(s, b); assert.equal(stepOf(s, b).tier, 2); assert.equal(claim(s, b), s);
  s = claim({ ...s, lumps: 9999 }, b); assert.ok(stepOf(s, b).all); assert.equal(claim(s, b), s);
});
test('every badge climbs and every prize grows', () => {
  assert.equal(new Set(BADGES.map((b) => b.id)).size, BADGES.length);
  for (const b of BADGES) { assert.equal(b.at.length, 3); assert.ok(b.at[0] < b.at[1] && b.at[1] < b.at[2]); }
  const s = newSave(); assert.ok(prizeOf(s, 0) < prizeOf(s, 1) && prizeOf(s, 1) < prizeOf(s, 2)); assert.ok(giftOf(s, CARD) > giftOf(s, 1));
});
test('the nearest badge is never a finished or an untouched one', () => {
  assert.equal(closest(newSave(), BADGES), null);
  assert.equal(closest({ ...newSave(), lumps: 90, golds: 2, best: 1000 }, BADGES)?.badge.id, 'lumps');
});
test('each craving comes round, and can be met in a few feedings', () => {
  for (let d = 0; d < 60; d += WANTS.length) assert.equal(new Set(WANTS.map((_, i) => wantOf(WANTS, d + i).id)).size, WANTS.length);
  assert.ok(wantOf(WANTS, -3));
});
test('one stamp a day; a missed week takes nothing away', () => {
  let t = noToday(); const w = WANTS[5];
  for (let i = 0; i < 3; i++) t = chase(t, w, 4, 1);
  assert.equal(t.stamps, 0); assert.equal(chase(t, w, 5, 1).got, 1);
  t = chase(t, w, 4, 1); assert.equal(t.stamps, 1); assert.ok(stamped(t, 4)); assert.equal(chase(t, w, 4, 9), t);
  t = chase(t, w, 20, 9); assert.equal(t.stamps, 2); assert.equal(onCard({ ...t, stamps: 7 }), 7); assert.equal(onCard({ ...t, stamps: 8 }), 1);
});
test('a feeding counts once everywhere and the gift is paid with it', () => {
  const day = Array.from({ length: 12 }, (_, i) => i).find((d) => wantOf(WANTS, d).id === 'golds')!;
  const n = noted(newSave(), round({ pokes: 60, golds: 9, close: 2, best: 31 }), day);
  assert.equal(n.save.lumps, 60); assert.equal(n.save.holds, 1); assert.equal(n.save.row, 31); assert.equal(n.save.streak.days, 1); assert.equal(n.save.today.stamps, 1);
  assert.equal(n.save.flour, n.gift); assert.equal(noted(n.save, round({ golds: 9 }), day).gift, 0);
});
test('reminders name the craving of the day they arrive on', () => {
  const now = new Date(2027, 0, 5, 18), s = { ...newSave(), nudge: 'on' as const, since: now.getTime(), lumps: 80 }, list = plan(s, now, (i, at) => nag(s, i, at));
  assert.equal(list.length, 3); assert.match(list[2].title, /Lump Hunter/); assert.match(list[1].body, /stamp 1 of 7/);
});
