import assert from 'node:assert/strict';
import test from 'node:test';
import { GOODS, grant, hasGood, SKUS } from './goods.ts';
import { ALL, boost, canGrow, collect, costOf, EATS, fed, FREE, grow, hasLook, HOURS, isDone, newJar, newSave, placeIn, PLACES, plan, prod, readSave, risen, topOf } from './grow.ts';
import { FACES, FLOURS } from './looks.ts';
import { newRound, poke, score, SPILLS, step } from './round.ts';
import { SNACKS } from './snacks.ts';

const dice = (seed: number) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
test('nobody poking ends in five spills, never earlier', () => {
  for (let n = 1; n < 30; n++) {
    const r = newRound(), rand = dice(n);
    for (let i = 0; i < 4000 && !r.over; i++) step(r, 1 / 60, rand);
    assert.equal(r.over, 'spilled'); assert.equal(r.spills, SPILLS); assert.equal(r.lumps.length, 0);
  }
});
test('poking everything but gas holds until the end and pays half more', () => {
  const r = newRound(), rand = dice(7); let gas = 0;
  while (!r.over) for (const n of step(r, 1 / 60, rand)) if (n.is === 'up') { if (n.lump.kind === 'gas') gas++; else assert.ok(poke(r, n.lump.slot)); }
  assert.equal(r.over, 'held'); assert.equal(r.spills, 0); assert.ok(gas > 0); assert.equal(score(r), Math.round(r.points * 1.5));
});
test('gas costs a spill and the row; an empty spot costs nothing', () => {
  const r = newRound(); r.streak = 12;
  assert.equal(poke(r, 3), null);
  r.lumps.push({ id: 1, slot: 3, kind: 'gas', age: 0, life: 1 });
  assert.equal(poke(r, 3)?.gas, true); assert.equal(r.spills, 1); assert.equal(r.streak, 0);
});
test('the last moment pays more and the row multiplies', () => {
  const r = newRound(); r.streak = 10;
  r.lumps.push({ id: 1, slot: 0, kind: 'dough', age: 0.9, life: 1 }, { id: 2, slot: 1, kind: 'dough', age: 0.1, life: 1 });
  assert.equal(poke(r, 0)?.points, 60); assert.equal(poke(r, 1)?.points, 20);
});
test('every level has a snack and a drawing, and costs go up', () => {
  assert.equal(EATS.length, ALL); assert.equal(SNACKS.length, ALL); assert.equal(new Set(EATS).size, ALL); assert.equal(PLACES.length, 8);
  for (let i = 1; i < ALL; i++) assert.ok(costOf(i) > costOf(i - 1));
});
test('the free jar ends at thirty and the moon opens the rest', () => {
  let s = { ...newSave(), flour: 1e12 };
  while (canGrow(s)) s = grow(s);
  assert.equal(s.level, FREE); assert.ok(isDone(s)); assert.equal(placeIn(s), 4); assert.equal(grow(s), s);
  s = grant(s, 'to_the_moon'); assert.ok(!isDone(s)); assert.equal(topOf(s), ALL);
  while (canGrow(s)) s = grow(s);
  assert.equal(s.level, ALL); assert.equal(placeIn(s), 7);
  const j = newJar(s, 5); assert.equal(j.level, 0); assert.equal(j.jars, 1); assert.equal(j.seen, ALL); assert.ok(boost(j) > 1); assert.equal(newJar(j, 9), j);
});
test('rising stops after eight hours and a clock set back gives nothing', () => {
  const s = { ...newSave(), since: 0 }, full = risen(s, HOURS * 36e5);
  assert.ok(full > 0); assert.equal(risen(s, 1e12), full); assert.equal(risen(s, -5e6), 0);
  assert.equal(collect(s, 1e12).flour, full); assert.equal(risen(collect(s, 1e12), 1e12), 0);
});
test('ten pokes make one burp; the first feeding is not called a record', () => {
  let s = newSave(), burps = 0;
  for (let i = 0; i < 30; i++) { const p = prod(s); s = p.save; if (p.burp) burps++; }
  assert.equal(burps, 3); assert.equal(fed(s, 900).best, false); assert.equal(fed(fed(s, 900).save, 901).best, true);
});
test('paid looks need their pack, free ones need snacks', () => {
  const s = newSave(), all = grant(s, 'all_you_can_eat');
  assert.equal([...FACES, ...FLOURS].filter((l) => hasLook(s, l)).length, 2);
  assert.ok([...FACES, ...FLOURS].filter((l) => l.pack).every((l) => hasLook(all, l)));
  assert.ok(GOODS.every((g) => hasGood(all, g))); assert.equal(grant(all, 'to_the_moon'), all); assert.equal(grant(s, 'nope'), s); assert.equal(new Set(SKUS).size, 6);
});
test('free bites are used after flour and stay through a new jar', () => {
  const s = grant({ ...newSave(), flour: 0 }, 'dough_snack_sack', 'a');
  assert.equal(s.bites, 2); assert.equal(grant(s, 'dough_snack_sack', 'a'), s); assert.equal(grant(s, 'dough_snack_truck', 'b').bites, 8);
  assert.ok(canGrow(s)); const one = grow(s); assert.equal(one.bites, 1); assert.equal(one.flour, 0); assert.equal(one.level, s.level + 1);
  const rich = grow({ ...s, flour: 1e9 }); assert.equal(rich.bites, 2); assert.ok(rich.flour < 1e9); assert.equal(newJar(s).bites, 2);
});
test('a broken save starts fresh', () => { assert.equal(readSave('{').level, 0); assert.equal(readSave(JSON.stringify({ v: 1, level: 4 })).level, 4); });
test('reminders need a yes and stay out of the night', () => {
  assert.deepEqual(plan(newSave(), new Date()), []);
  for (let h = 0; h < 24; h++) { const now = new Date(2027, 0, 5, h), list = plan({ ...newSave(), nudge: 'on', since: now.getTime() }, now); assert.equal(list.length, 3); assert.ok(list.every((n) => n.at.getHours() >= 10 && n.at.getHours() < 21)); }
});
