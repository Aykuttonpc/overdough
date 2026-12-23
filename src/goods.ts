import type { Pack, Save } from './grow.ts';

export const SITE = 'https://aykuttonpc.github.io/overdough/';
export type Good = { sku: string; name: string; line: string; usd: string; gives: Pack[]; color: string };
export const GOODS: Good[] = [
  { sku: 'all_you_can_eat', name: 'All You Can Eat', line: 'The moon, every face, every flour', usd: '$5.99', gives: ['moon', 'moods', 'flours'], color: '#FF4D8D' },
  { sku: 'to_the_moon', name: 'To the Moon', line: '3 new places and 18 big snacks', usd: '$3.99', gives: ['moon'], color: '#3D5BFF' },
  { sku: 'weird_flours', name: 'Weird Flours', line: 'Slime, galaxy, lava and 3 more', usd: '$1.99', gives: ['flours'], color: '#0E9F6E' },
  { sku: 'dough_moods', name: 'Dough Moods', line: '10 faces it should not have', usd: '$0.99', gives: ['moods'], color: '#E8590C' },
];
export const SKUS = GOODS.map((g) => g.sku);
export const hasGood = (s: Save, g: Good) => g.gives.every((p) => s.packs.includes(p));
/** The store can report one payment many times, so a second time returns the same save. */
export function grant(s: Save, sku: string): Save {
  const g = GOODS.find((x) => x.sku === sku);
  return !g || hasGood(s, g) ? s : { ...s, packs: [...new Set([...s.packs, ...g.gives])] };
}
