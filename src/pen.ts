/** Every drawing is a list of flat shapes, so the live scene and the menus can show the same art. */
export type Pt = [number, number];
export type Mark = { pts: Pt[]; fill?: string; line?: string; width: number; closed: boolean };
export const INK = '#2B1645';
const EDGE = 4;

const oval = (x: number, y: number, rx: number, ry: number, turn = 0): Pt[] => Array.from({ length: 28 }, (_, i) => {
  const a = (i / 28) * Math.PI * 2, c = Math.cos(a) * rx, s = Math.sin(a) * ry;
  return [x + c * Math.cos(turn) - s * Math.sin(turn), y + c * Math.sin(turn) + s * Math.cos(turn)];
});
const box = (x: number, y: number, w: number, h: number, r: number): Pt[] => {
  const q = Math.min(r, w / 2, h / 2), out: Pt[] = [];
  for (const [cx, cy, from] of [[x + w - q, y + q, -90], [x + w - q, y + h - q, 0], [x + q, y + h - q, 90], [x + q, y + q, 180]]) for (let i = 0; i <= 4; i++) {
    const a = ((from + i * 22.5) * Math.PI) / 180;
    out.push([cx + Math.cos(a) * q, cy + Math.sin(a) * q]);
  }
  return out;
};
const pairs = (n: number[]): Pt[] => Array.from({ length: n.length / 2 }, (_, i) => [n[i * 2], n[i * 2 + 1]]);
function bend(p: Pt[], closed: boolean): Pt[] {
  const n = p.length, out: Pt[] = [], at = (i: number) => (closed ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))]);
  for (let i = 0; i < (closed ? n : n - 1); i++) for (let k = 0; k < 6; k++) {
    const t = k / 6, [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    const f = (j: 0 | 1) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3);
    out.push([f(0), f(1)]);
  }
  if (!closed) out.push(p[n - 1]);
  return out;
}
const solid = (pts: Pt[], fill: string, edge: number): Mark => ({ pts, fill, line: edge ? INK : undefined, width: edge, closed: true });
/** Capitals have an ink outline, small letters do not. */
export const E = (fill: string, x: number, y: number, rx: number, ry = rx, turn = 0) => solid(oval(x, y, rx, ry, turn), fill, EDGE);
export const e = (fill: string, x: number, y: number, rx: number, ry = rx, turn = 0) => solid(oval(x, y, rx, ry, turn), fill, 0);
export const R = (fill: string, x: number, y: number, w: number, h: number, r = 5) => solid(box(x, y, w, h, r), fill, EDGE);
export const r = (fill: string, x: number, y: number, w: number, h: number, q = 2) => solid(box(x, y, w, h, q), fill, 0);
export const P = (fill: string, ...n: number[]) => solid(pairs(n), fill, EDGE);
export const p = (fill: string, ...n: number[]) => solid(pairs(n), fill, 0);
export const S = (fill: string, ...n: number[]) => solid(bend(pairs(n), true), fill, EDGE);
export const s = (fill: string, ...n: number[]) => solid(bend(pairs(n), true), fill, 0);
/** A curved line and a straight one. */
export const l = (line: string, width: number, ...n: number[]): Mark => ({ pts: bend(pairs(n), false), line, width, closed: false });
export const k = (line: string, width: number, ...n: number[]): Mark => ({ pts: pairs(n), line, width, closed: false });
export const star = (x: number, y: number, big: number, small = big * 0.45, arms = 5): number[] => Array.from({ length: arms * 2 }, (_, i) => { const a = (i / (arms * 2)) * Math.PI * 2 - Math.PI / 2, q = i % 2 ? small : big; return [x + Math.cos(a) * q, y + Math.sin(a) * q]; }).flat();
