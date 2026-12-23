import type { Face } from './looks.ts';
import { E, e, INK, k, l, P, p, R, S, s, star, type Mark } from './pen.ts';

const W = '#FFFFFF', RED = '#FF3B5C';
export type Look3 = { eyes: Mark[]; pupils: Mark[]; mouth: Mark[]; over: Mark[] };
const two = (f: (x: number) => Mark[]) => [...f(-30), ...f(30)];
const heart = (x: number, y: number, q: number) => S(RED, x, y + q, x - q, y - q * 0.1, x - q * 0.6, y - q * 0.8, x, y - q * 0.35, x + q * 0.6, y - q * 0.8, x + q, y - q * 0.1);
/** A face around 0,0 for a dough with a radius of 100. The pupils follow what the dough looks at. */
export function draw(f: Face): Look3 {
  const eyes: Mark[] = [], pupils: Mark[] = [], mouth: Mark[] = [], over: Mark[] = [], y = -22;
  const ball = (x: number, q = 21) => eyes.push(E(W, x, y, q, q * 1.12));
  switch (f.eye) {
    case 'big': two((x) => { ball(x); pupils.push(e(INK, x, y + 2, 11), e(W, x - 4, y - 3, 4)); return []; }); break;
    case 'side': [[-30, 25], [30, 16]].forEach(([x, q]) => { ball(x, q); pupils.push(e(INK, x + 6, y + 3, q * 0.45), e(W, x + 3, y - 1, q * 0.17)); }); break;
    case 'dot': eyes.push(...two((x) => [e(INK, x, y, 9, 12), e(W, x - 3, y - 5, 3)])); break;
    case 'tiny': eyes.push(...two((x) => [e(INK, x * 1.3, y + 6, 5, 7)])); break;
    case 'sleepy': two((x) => { ball(x); pupils.push(e(INK, x, y + 7, 9)); return []; }); over.push(...two((x) => [p('#F29A2E', x - 23, y - 26, x + 23, y - 26, x + 22, y, x - 22, y), k(INK, 5, x - 22, y, x + 22, y)])); break;
    case 'one': ball(0, 34); pupils.push(e(INK, 0, y + 2, 17), e(W, -6, y - 6, 6)); break;
    case 'x': eyes.push(...two((x) => [k(INK, 8, x - 12, y - 12, x + 12, y + 12), k(INK, 8, x + 12, y - 12, x - 12, y + 12)])); break;
    case 'heart': eyes.push(heart(-30, y, 22), heart(30, y, 22)); break;
    case 'star': two((x) => { ball(x); eyes.push(p('#3FA9FF', ...star(x, y, 26, 11, 8))); pupils.push(e(INK, x, y, 8)); return []; }); break;
    case 'money': two((x) => { ball(x, 22); eyes.push(l('#16A05D', 6, x + 8, y - 9, x - 6, y - 10, x - 7, y - 2, x + 7, y + 3, x + 6, y + 11, x - 8, y + 10), k('#16A05D', 5, x, y - 17, x, y + 18)); return []; }); break;
  }
  switch (f.mouth) {
    case 'smile': mouth.push(S(INK, -26, 22, 0, 27, 26, 22, 18, 44, 0, 52, -18, 44), s(RED, -13, 43, 0, 37, 13, 43, 0, 49)); break;
    case 'teeth': mouth.push(R(W, -30, 20, 60, 25, 9), k(INK, 4, -28, 32, 28, 32), ...[-15, 0, 15].map((x) => k(INK, 4, x, 21, x, 44))); break;
    case 'fangs': mouth.push(S(INK, -30, 22, 0, 26, 30, 22, 18, 42, -18, 42), p(W, -20, 25, -8, 26, -14, 45), p(W, 8, 26, 20, 25, 14, 45)); break;
    case 'o': mouth.push(E(INK, 0, 34, 11, 13)); break;
    case 'tongue': mouth.push(S(INK, -28, 20, 0, 25, 28, 20, 16, 42, -16, 42), S(RED, -8, 34, 16, 34, 18, 58, 4, 66, -9, 56), k(INK, 3, 4, 40, 4, 54)); break;
    case 'flat': mouth.push(k(INK, 7, -18, 34, 18, 34)); break;
    case 'lips': mouth.push(S(RED, -24, 34, -9, 24, 0, 28, 9, 24, 24, 34, 0, 46), l(INK, 3, -20, 34, 0, 36, 20, 34)); break;
    case 'wobble': mouth.push(l(INK, 7, -26, 38, -13, 30, 0, 39, 13, 30, 26, 38)); break;
  }
  for (const x of f.extra ?? []) switch (x) {
    case 'brows': over.push(k(INK, 10, -54, -58, -14, -42), k(INK, 10, 54, -58, 14, -42)); break;
    case 'monocle': over.push({ ...E(W, 30, y, 29), fill: undefined, line: '#FFD93B', width: 7 }, k('#FFD93B', 4, 58, y + 6, 66, 40)); break;
    case 'nose': over.push(E(RED, 0, 6, 15), e(W, -5, 1, 4)); break;
    case 'tear': over.push(S('#3FC4FF', 46, 2, 56, 24, 46, 36, 36, 24)); break;
    case 'blush': over.push(e('#FF7DA8', -62, 12, 13, 8), e('#FF7DA8', 62, 12, 13, 8)); break;
    case 'stache': over.push(S('#5A2A14', 0, 14, 20, 10, 44, 24, 24, 27, 0, 22, -24, 27, -44, 24, -20, 10)); break;
    case 'shades': over.push(k(INK, 7, -66, -28, 66, -28), R(INK, -54, -36, 48, 30, 10), R(INK, 6, -36, 48, 30, 10), k(W, 5, -44, -26, -34, -16), k(W, 5, 16, -26, 26, -16)); break;
  }
  return { eyes, pupils, mouth, over };
}
/** The three kinds of lumps, for a radius of 100. */
export const ANGRY: Mark[] = [k(INK, 13, -52, -36, -14, -16), k(INK, 13, 52, -36, 14, -16), e(INK, -28, 2, 11, 14), e(INK, 28, 2, 11, 14), l(INK, 10, -26, 46, 0, 32, 26, 46)];
export const LUCKY: Mark[] = [P('#FFFFFF', ...star(0, 0, 62, 28))];
export const NASTY: Mark[] = [k(W, 13, -44, -26, -16, 2), k(W, 13, -16, -26, -44, 2), k(W, 13, 44, -26, 16, 2), k(W, 13, 16, -26, 44, 2), l(W, 11, -36, 40, -18, 28, 0, 40, 18, 28, 36, 40)];
