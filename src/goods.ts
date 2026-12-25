import { once } from './deal.ts';
import { FREE_TILL, type Pack, type Save } from './grow.ts';

export const SITE = 'https://aykuttonpc.github.io/overdough/';
export type Good = { sku: string; name: string; line: string; usd: string; gives: Pack[]; color: string };
export const GOODS: Good[] = [
  { sku: 'all_you_can_eat', name: 'All You Can Eat', line: 'The moon, every face, every flour', usd: '$5.99', gives: ['moon', 'moods', 'flours'], color: '#FF4D8D' },
  { sku: 'to_the_moon', name: 'To the Moon', line: '3 new places and 18 big snacks', usd: '$3.99', gives: ['moon'], color: '#3D5BFF' },
  { sku: 'weird_flours', name: 'Weird Flours', line: 'Slime, galaxy, lava and 3 more', usd: '$1.99', gives: ['flours'], color: '#0E9F6E' },
  { sku: 'dough_moods', name: 'Dough Moods', line: '10 faces it should not have', usd: '$0.99', gives: ['moods'], color: '#E8590C' },
];
/** Can be bought again. Free bites never run out, and they stay through a new jar. */
export const SACKS = [
  { sku: 'dough_snack_sack', name: 'Snack Sack', bites: 2, usd: '$1.99' },
  { sku: 'dough_snack_truck', name: 'Snack Truck', bites: 6, usd: '$4.99' },
];
export const AGAIN = SACKS.map((g) => g.sku);
export const SKUS = [...GOODS.map((g) => g.sku), ...AGAIN];
/** The first snacks cost next to nothing, so free bites are not sold before they are worth the money. */
export const sellsSacks = (s: Save) => s.jars > 0 || s.level >= FREE_TILL;
export const hasGood = (s: Save, g: Good) => g.gives.every((p) => s.packs.includes(p));
/** The store can report one payment many times, so a second time returns the same save. */
export function grant(s: Save, sku: string, id = ''): Save {
  const sack = SACKS.find((x) => x.sku === sku);
  if (sack) return once(s, id, (was) => ({ ...was, bites: was.bites + sack.bites }));
  const g = GOODS.find((x) => x.sku === sku);
  return !g || hasGood(s, g) ? s : { ...s, packs: [...new Set([...s.packs, ...g.gives])] };
}
/** Parts that can be tried for one round, best first. */
export const TRY = ['weird_flours', 'dough_moods'];
export const untried = (s: Save) => TRY.filter((sku) => !s.tried.includes(sku) && !hasGood(s, GOODS.find((g) => g.sku === sku)!));
/** What the dough wears with this pack. It is shown for a free round and only kept after a payment. */
export const lend = (s: Save, sku: string): Save => (sku === 'weird_flours' ? { ...s, skin: 'galaxy' } : sku === 'dough_moods' ? { ...s, face: 'vampire' } : s);
