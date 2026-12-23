import { BufferAttribute, BufferGeometry, Color, DoubleSide, Group, Mesh, MeshBasicMaterial, OrthographicCamera, Shape, ShapeGeometry, Vector2, type Object3D } from 'three';
import { ANGRY, draw, LUCKY, NASTY } from './faces';
import { faceOf, flourOf } from './looks';
import { E, INK, type Mark, P, star } from './pen';
import { SCENES } from './places';
import type { Lump, Round } from './round';
import { SNACKS } from './snacks';
import type { Stage } from './stage';

const N = 48, TAU = Math.PI * 2;
let order = 0;
const inks = new Map<string, MeshBasicMaterial>();
const ink = (color: string) => { let m = inks.get(color); if (!m) inks.set(color, (m = new MeshBasicMaterial({ color, transparent: true, depthTest: false, depthWrite: false, side: DoubleSide }))); return m; };
const add = (to: Object3D, g: BufferGeometry, color: string) => { const m = new Mesh(g, ink(color)); m.renderOrder = ++order; m.frustumCulled = false; to.add(m); return m; };
/** A line with round ends and joints, as triangles; the phone's own lines are always one pixel wide. */
function ribbon(pts: number[][], width: number, closed: boolean) {
  const at: number[] = [], h = width / 2, n = pts.length;
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const [ax, ay] = pts[i], [bx, by] = pts[(i + 1) % n], len = Math.hypot(bx - ax, by - ay) || 1, nx = (-(by - ay) / len) * h, ny = ((bx - ax) / len) * h;
    at.push(ax + nx, ay + ny, 0, ax - nx, ay - ny, 0, bx + nx, by + ny, 0, bx + nx, by + ny, 0, ax - nx, ay - ny, 0, bx - nx, by - ny, 0);
  }
  for (const [x, y] of pts) for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU, b = ((i + 1) / 8) * TAU; at.push(x, y, 0, x + Math.cos(a) * h, y + Math.sin(a) * h, 0, x + Math.cos(b) * h, y + Math.sin(b) * h, 0); }
  return new BufferGeometry().setAttribute('position', new BufferAttribute(new Float32Array(at), 3));
}
/** Many shapes as one drawing: on the phone the number of draws costs more than the number of triangles. */
const paint = new MeshBasicMaterial({ vertexColors: true, transparent: true, depthTest: false, depthWrite: false, side: DoubleSide });
function flat(to: Object3D, parts: [BufferGeometry, string][]) {
  const at: number[] = [], tint: number[] = [], c = new Color();
  for (const [g, color] of parts) {
    const p = g.getAttribute('position'), n = g.index ? g.index.count : p.count; c.set(color);
    for (let i = 0; i < n; i++) { const j = g.index ? g.index.getX(i) : i; at.push(p.getX(j), p.getY(j), 0); tint.push(c.r, c.g, c.b); }
    g.dispose();
  }
  const m = new Mesh(new BufferGeometry().setAttribute('position', new BufferAttribute(new Float32Array(at), 3)).setAttribute('color', new BufferAttribute(new Float32Array(tint), 3)), paint);
  m.renderOrder = ++order; m.frustumCulled = false; to.add(m);
}
const area = (pts: number[][]) => new ShapeGeometry(new Shape(pts.map(([x, y]) => new Vector2(x, y))));
const parts = (marks: Mark[]) => marks.flatMap((m): [BufferGeometry, string][] => [...(m.fill ? [[area(m.pts), m.fill] as [BufferGeometry, string]] : []), ...(m.line ? [[ribbon(m.pts, m.width, m.closed), m.line] as [BufferGeometry, string]] : [])]);
const put = (to: Object3D, marks: Mark[]) => flat(to, parts(marks));
const drop = (g: Object3D) => { g.traverse((o) => { if ((o as Mesh).isMesh) (o as Mesh).geometry.dispose(); }); g.clear(); };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const born = (t: number) => { const u = Math.min(1, t); return 1 + 2.7 * (u - 1) ** 3 + 1.7 * (u - 1) ** 2; };

type Bit = { m: Mesh; x: number; y: number; vx: number; vy: number; t: number; long: number; q: number };
type Bump = { id: number; g: Group; skin: Mesh; edge: Mesh; faces: Group[]; kind: Lump['kind']; x: number; y: number; out: number; age: number; life: number; on: boolean };
/** Where the nine lumps come out, for a dough with a radius of 1. */
export const SPOTS: [number, number][] = [[-0.5, -0.52], [0.04, -0.66], [0.54, -0.48], [-0.68, 0.02], [0, -0.06], [0.68, 0.06], [-0.46, 0.54], [0.06, 0.52], [0.52, 0.56]];

export type Blob = ReturnType<typeof newBlob>;
export function newBlob() {
  order = 0;
  const root = new Group(), camera = new OrthographicCamera(0, 400, 0, 800, 0.1, 1000), world = new Group(), scene = new Group(), body = new Group();
  camera.position.z = 500; (camera as { manual?: boolean }).manual = true;
  root.add(world); world.add(scene, body);
  let w = 400, h = 800, cx = 200, cy = 400, goX = 200, goY = 400, R = 120, want = 120, place = -1, skin = '', mug = '', t = 0, shake = 0, squash = 0, vs = 0, maw = 0, wide = 0, blink = 2, lookX = 0, lookY = 0, toX = 0, toY = 0, glad = 0, busy = false;
  const rays = new Group();

  // The dough: one rim of springs, drawn as ink, edge and fill.
  const index = Array.from({ length: N }, (_, i) => [0, i + 1, ((i + 1) % N) + 1]).flat();
  const rim = () => { const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array((N + 1) * 3), 3)); g.setIndex(index); return g; };
  const off = new Float32Array(N), vel = new Float32Array(N);
  order = 1000;
  const shade = add(body, rim(), '#000000'); shade.material = new MeshBasicMaterial({ color: INK, transparent: true, opacity: 0.22, depthTest: false, side: DoubleSide });
  const rings: Mesh[] = [add(body, rim(), INK), add(body, rim(), '#F29A2E'), add(body, rim(), '#FFCB57')];
  const bands: Mesh[] = Array.from({ length: 5 }, () => add(body, rim(), '#fff'));
  const spots = Array.from({ length: 16 }, () => add(body, new ShapeGeometry(new Shape(E('#fff', 0, 0, 1).pts.map(([x, y]) => new Vector2(x, y)))), '#fff'));
  const shine = add(body, new ShapeGeometry(new Shape(E('#fff', 0, 0, 1).pts.map(([x, y]) => new Vector2(x, y)))), '#fff'); shine.material = new MeshBasicMaterial({ color: '#fff', transparent: true, opacity: 0.6, depthTest: false, side: DoubleSide });
  const face = new Group(), eyes = new Group(), pupils = new Group(), mouth = new Group(), over = new Group(), hole = new Group();
  body.add(face); face.add(eyes, pupils, over, mouth, hole);
  const reach = (a: number) => { const x = ((((a / TAU) % 1) + 1) % 1) * N, i = Math.floor(x); return 1 + lerp(off[i % N], off[(i + 1) % N], x - i); };
  /** Sagging: wider at the bottom, flat where it sits. */
  const edgeOf = (a: number, k: number): [number, number] => {
    const q = reach(a) * R * k, sx = 1 + squash * 0.55 + Math.sin(t * 2.1) * 0.012, sy = 1 - squash * 0.5 - Math.sin(t * 2.1) * 0.014, s = Math.sin(a);
    return [cx + Math.cos(a) * q * sx * (1 + 0.07 * s), cy + (s > 0 ? s * 0.9 : s) * q * sy + squash * R * 0.35];
  };
  const fit = (m: Mesh, k: number, dx: number, dy: number) => {
    const p = m.geometry.getAttribute('position') as BufferAttribute, a = p.array as Float32Array;
    a[0] = cx + dx; a[1] = cy + dy;
    for (let i = 0; i < N; i++) { const [x, y] = edgeOf((i / N) * TAU, k); a[i * 3 + 3] = x + dx; a[i * 3 + 4] = y + dy; }
    p.needsUpdate = true;
  };

  order = 3000;
  const bumps: Bump[] = Array.from({ length: 9 }, () => {
    const g = new Group(); body.add(g);
    const edge = add(g, new ShapeGeometry(new Shape(E('#fff', 0, 0, 100).pts.map(([x, y]) => new Vector2(x, y)))), INK), inner = add(g, edge.geometry, '#FFCB57');
    const faces = [ANGRY, LUCKY, NASTY].map((m) => { const f = new Group(); put(f, m); g.add(f); return f; });
    g.visible = false;
    return { id: 0, g, skin: inner, edge, faces, kind: 'dough', x: 0, y: 0, out: 0, age: 0, life: 1, on: false };
  });
  order = 5000;
  const snack = new Group(); root.add(snack); let snackIs = -1, fly = -1, sx = 0, sy = 0, sq = 60, bob = 0;
  order = 6000;
  const dot = new ShapeGeometry(new Shape(E('#fff', 0, 0, 1).pts.map(([x, y]) => new Vector2(x, y)))), starry = new ShapeGeometry(new Shape(P('#fff', ...star(0, 0, 1.5)).pts.map(([x, y]) => new Vector2(x, y))));
  const bits: Bit[] = Array.from({ length: 56 }, () => { const m = add(root, dot, '#fff'); m.visible = false; return { m, x: 0, y: 0, vx: 0, vy: 0, t: 9, long: 1, q: 5 }; });
  let turn = 0;
  const burst = (x: number, y: number, n: number, colors: string[], power: number, big = 7, stars = false) => {
    for (let i = 0; i < n; i++) {
      const b = bits[(turn = (turn + 1) % bits.length)], a = Math.random() * TAU, v = power * (0.4 + Math.random() * 0.8);
      Object.assign(b, { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - power * 0.35, t: 0, long: 0.45 + Math.random() * 0.4, q: big * (0.5 + Math.random() * 0.8) });
      b.m.geometry = stars ? starry : dot; b.m.material = ink(colors[i % colors.length]); b.m.visible = true;
    }
  };
  const push = (x: number, y: number, by: number, spread = 0.5) => { const a = Math.atan2(y - cy, x - cx); for (let i = 0; i < N; i++) { const d = Math.atan2(Math.sin((i / N) * TAU - a), Math.cos((i / N) * TAU - a)); vel[i] += by * Math.exp(-(d * d) / (spread * spread)); } };

  function build(n: number) {
    if (place === n) return;
    place = n; drop(scene); drop(rays); order = 0;
    const p = SCENES[n];
    add(scene, new ShapeGeometry(new Shape([new Vector2(-900, -900), new Vector2(1300, -900), new Vector2(1300, 1300), new Vector2(-900, 1300)])), p.sky);
    scene.add(rays); rays.position.set(200, 200, 0);
    flat(rays, Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * TAU, b = a + TAU / 20; return [area([[0, 0], [Math.cos(a) * 1000, Math.sin(a) * 1000], [Math.cos(b) * 1000, Math.sin(b) * 1000]]), p.ray]; }));
    flat(scene, [...parts(p.art), [area([[-900, 292], [1300, 292], [1300, 1500], [-900, 1500]]), p.floor], [ribbon([[-900, 292], [1300, 292]], 7, false), p.line],
      ...Array.from({ length: 9 }, (_, i): [BufferGeometry, string] => [ribbon([[i * 52 - 10, 318 + (i % 3) * 26], [i * 52 + 14, 318 + (i % 3) * 26]], 6, false), p.line])]);
  }
  function dress(flour: string, mood: string) {
    if (skin !== flour) {
      skin = flour; const f = flourOf(flour);
      rings[1].material = ink(f.edge); rings[2].material = ink(f.fill);
      bands.forEach((b, i) => { b.visible = !!f.bands && i < f.bands.length; if (f.bands?.[i]) b.material = ink(f.bands[i]); });
      spots.forEach((s, i) => { s.visible = !!f.spots; if (f.spots) s.material = ink(f.spots[i % f.spots.length]); });
      bumps.forEach((b) => { if (b.kind === 'dough') b.skin.material = ink(f.fill); });
    }
    if (mug !== mood) {
      mug = mood; [eyes, pupils, mouth, over, hole].forEach(drop); order = 2000;
      const d = draw(faceOf(mood));
      put(eyes, d.eyes); put(pupils, d.pupils); put(over, d.over); put(mouth, d.mouth);
      put(hole, [E('#5A0F3C', 0, 34, 44, 38), E('#FF3B5C', 0, 58, 26, 13)]);
    }
  }
  const spot = (slot: number): [number, number] => { const [x, y] = SPOTS[slot]; const q = Math.hypot(x, y), a = Math.atan2(y, x), [ex, ey] = edgeOf(a, q); return [ex, ey]; };

  const stage: Stage = { root, camera, attach: () => {} };
  return {
    stage, dress, build,
    size(width: number, height: number, x: number, y: number) { goX = x; goY = y; if (w === width && h === height) return; w = width; h = height; cx = x; cy = y; camera.left = 0; camera.right = w; camera.top = 0; camera.bottom = h; camera.updateProjectionMatrix(); },
    /** `r` is where the dough grows to; `now` skips the growing. */
    grow(r: number, now = false) { want = r; if (now) { R = r; cx = goX; cy = goY; } },
    radius: () => R,
    feeding(on: boolean) { busy = on; if (!on) bumps.forEach((b) => { b.on = false; }); },
    /** The next thing to eat, waiting next to the dough. */
    offer(i: number, x: number, y: number, q: number) { sx = x; sy = y; sq = q; if (snackIs === i || fly >= 0) return; snackIs = i; bob = 0; drop(snack); order = 5000; if (i >= 0) put(snack, SNACKS[i]); },
    eat() { fly = 0; },
    poke(x: number, y: number) { push(x, y, -7, 0.55); vs += 2.2; glad = 0.35; toX = Math.max(-1, Math.min(1, (x - cx) / R)); toY = Math.max(-1, Math.min(1, (y - cy) / R)); burst(x, y, 3, ['#FFFFFF', flourOf(skin).fill], 130, 5); },
    /** The slot under a finger, with a generous edge. */
    hit(r: Round, x: number, y: number): number { let best = -1, far = R * 0.44 + 14; for (const l of r.lumps) { const [a, b] = spot(l.slot), d = Math.hypot(a - x, b - y); if (d < far) { far = d; best = l.slot; } } return best; },
    where: spot,
    popped(slot: number, kind: Lump['kind'], close: boolean) { const [x, y] = spot(slot); push(x, y, -6); vs += 1.2; burst(x, y, kind === 'gold' ? 16 : close ? 12 : 7, kind === 'gold' ? ['#FFD93B', '#FFFFFF', '#FF9233'] : close ? ['#FFFFFF', '#3FE0FF', '#FFD93B'] : [flourOf(skin).fill, '#FFFFFF'], kind === 'gold' ? 330 : 240, 7, kind === 'gold' || close); },
    spilled(slot: number, gas: boolean) { const [x, y] = spot(slot); push(x, y, 9, 0.4); vs -= 3; shake = 1; burst(x, y, 20, gas ? ['#7B2CFF', '#C08BFF', '#3A0F7A'] : [flourOf(skin).fill, flourOf(skin).edge], 380, 12); },
    cheer(n = 24) { burst(cx, cy - R * 0.6, n, ['#FFD93B', '#FF4B8B', '#3FA9FF', '#3ED47E', '#FFFFFF'], 460, 9, true); vs += 4; },
    frame(dt: number, r: Round | null, onGulp: () => void) {
      t += dt;
      const steps = Math.max(1, Math.ceil(dt * 120)), q = dt / steps;
      for (let s = 0; s < steps; s++) {
        for (let i = 0; i < N; i++) vel[i] += ((off[(i + 1) % N] + off[(i + N - 1) % N] - 2 * off[i]) * 420 - off[i] * 130 - vel[i] * 5) * q;
        for (let i = 0; i < N; i++) off[i] = Math.max(-0.3, Math.min(0.4, off[i] + vel[i] * q));
        vs += (-squash * 190 - vs * 7) * q; squash = Math.max(-0.35, Math.min(0.35, squash + vs * q));
      }
      R += (want - R) * Math.min(1, dt * 5); cx += (goX - cx) * Math.min(1, dt * 8); cy += (goY - cy) * Math.min(1, dt * 8);
      const k = w / 400; scene.scale.setScalar(Math.max(k, 0.8)); scene.position.set(cx - 200 * Math.max(k, 0.8), cy + R * 0.86 - 292 * Math.max(k, 0.8), 0);
      rays.position.set(200, 292 - (R * 0.86) / Math.max(k, 0.8), 0); rays.rotation.z += dt * (busy ? 0.35 : 0.12);
      shake = Math.max(0, shake - dt * 5); world.position.set(Math.sin(t * 90) * shake * 7, Math.cos(t * 77) * shake * 5, 0);
      fit(shade, 1.05, 0, R * 0.1); fit(rings[0], 1 + 5 / R, 0, 0); fit(rings[1], 1, 0, 0); fit(rings[2], 0.9, -R * 0.025, -R * 0.065);
      const f = flourOf(skin);
      f.bands?.forEach((_, i) => fit(bands[i], 0.9 - ((i + 1) / (f.bands!.length + 1)) * 0.8, -R * 0.02, -R * 0.05));
      if (f.spots) spots.forEach((s, i) => { const a = i * 2.399 + 0.6, cow = f.id === 'cow', d = cow ? 0.66 + 0.1 * (i % 3) : 0.34 + 0.46 * ((i * 0.618) % 1), [x, y] = edgeOf(a, d), z = R * (f.id === 'cow' ? 0.13 + (i % 4) * 0.035 : f.id === 'galaxy' ? 0.02 + (i % 3) * 0.012 : 0.035 + (i % 3) * 0.014); s.visible = !cow || i % 2 === 0; s.position.set(x, y, 0); s.scale.set(z * (f.id === 'cow' ? 1.3 : 1), z, 1); s.rotation.z = i; });
      { const [x, y] = edgeOf(-2.3, 0.72); shine.position.set(x, y, 0); shine.scale.set(R * 0.13, R * 0.065, 1); shine.rotation.z = -0.75; }

      // The face: looks around, blinks, opens wide for food.
      blink -= dt; if (blink < 0) blink = 1.6 + Math.random() * 2.6;
      glad = Math.max(0, glad - dt); maw = fly >= 0 ? 1 : 0; wide += (maw - wide) * Math.min(1, dt * 16);
      if (fly >= 0 || (snackIs >= 0 && glad <= 0 && !busy)) { toX = (sx - cx) / w; toY = (sy - cy) / w; }
      // It stares at the lump that is about to burst.
      const worst = busy ? r?.lumps.reduce<Round['lumps'][number] | null>((m, l) => (!m || l.life - l.age < m.life - m.age ? l : m), null) : null;
      if (worst) { [toX, toY] = SPOTS[worst.slot]; toX *= 1.5; toY *= 1.5; }
      lookX += (toX - lookX) * Math.min(1, dt * 9); lookY += (toY - lookY) * Math.min(1, dt * 9);
      const [fx, fy] = edgeOf(-Math.PI / 2, 0.04), z = (R / 100) * (busy ? 0.62 : 0.92);
      face.position.set(fx + lookX * R * 0.1, fy + lookY * R * 0.06 , 0); face.scale.set(z * (1 + squash * 0.5), z * (1 - squash * 0.5), 1);
      const lid = blink < 0.12 ? 0.12 : glad > 0 ? 0.55 : 1; for (const g of [eyes, pupils]) { g.scale.y = lid; g.position.y = -22 * (1 - lid); }
      pupils.position.x = lookX * 8; pupils.position.y += lookY * 7;
      hole.visible = wide > 0.05; hole.scale.setScalar(Math.max(0.01, wide)); mouth.visible = wide < 0.4;

      // The lumps of a feeding.
      for (const b of bumps) if (b.on && !r?.lumps.some((l) => l.id === b.id)) b.on = false;
      for (const l of r?.lumps ?? []) {
        let b = bumps.find((x) => x.on && x.id === l.id);
        if (!b) {
          b = bumps.find((x) => !x.on && x.out < 0.05) ?? bumps.find((x) => !x.on); if (!b) continue;
          Object.assign(b, { id: l.id, on: true, kind: l.kind, out: 0 }); b.faces.forEach((g, i) => { g.visible = i === ['dough', 'gold', 'gas'].indexOf(l.kind); });
          const [x, y] = spot(l.slot); push(x, y, 2.4);
        }
        b.age = l.age; b.life = l.life; [b.x, b.y] = spot(l.slot);
      }
      for (const b of bumps) {
        const late = Math.max(0, 1 - (b.life - b.age) / 0.55);
        b.out = b.on ? lerp(born(b.age / 0.22) * 0.72, 1.18, Math.min(1, b.age / b.life)) : Math.max(0, b.out - dt * 9);
        b.g.visible = b.out > 0.03; if (!b.g.visible) continue;
        const size = (R * 0.29 * b.out) / 100, wob = b.on ? Math.sin(t * (14 + late * 40) + b.id) * (0.03 + late * 0.05) : 0;
        b.g.position.set(b.x + (b.on ? Math.sin(t * 95 + b.id) * late * 3 : 0), b.y, 0); b.g.scale.set(size * (1 + wob), size * (1 - wob), 1);
        b.g.rotation.z = b.kind === 'gold' ? Math.sin(t * 6) * 0.25 : 0; b.edge.scale.setScalar(1 + 0.05 / Math.max(0.2, b.out));
        b.skin.material = ink(b.kind === 'gold' ? '#FFB800' : b.kind === 'gas' ? '#5A1FC4' : late > 0 ? (Math.sin(t * 18) > 0 ? '#FF2E4D' : '#FF7A45') : b.age / b.life > 0.45 ? '#FF9A3D' : '#FFF0B8');
      }

      // The snack bobs in place, then jumps into the mouth.
      bob += dt; snack.visible = snackIs >= 0 && !busy;
      if (snack.visible) {
        let x = sx, y = sy + Math.sin(bob * 3) * 5, q = (sq / 100) * born(bob / 0.4), a = Math.sin(bob * 2.2) * 0.1;
        if (fly >= 0) {
          fly += dt / 0.55; const u = Math.min(1, fly), my = cy + R * 0.32;
          x = lerp(sx, cx, u); y = lerp(sy, my, u) - Math.sin(u * Math.PI) * R * 1.1; q = (sq / 100) * (1 - u * u * 0.75); a = u * 7;
          if (fly >= 1) { fly = -1; snackIs = -1; drop(snack); vs += 6; for (let i = 0; i < N; i++) vel[i] += 1.6; burst(cx, my, 14, ['#FFFFFF', f.fill, '#FFD93B'], 300, 8); shake = 0.7; onGulp(); }
        }
        snack.scale.setScalar(Math.max(0.01, q)); snack.rotation.z = a;
        snack.position.set(x - (Math.cos(a) * 50 - Math.sin(a) * 50) * q, y - (Math.sin(a) * 50 + Math.cos(a) * 50) * q, 0);
      }
      for (const b of bits) {
        if (!b.m.visible) continue;
        b.t += dt; if (b.t >= b.long) { b.m.visible = false; continue; }
        b.vy += 900 * dt; b.x += b.vx * dt; b.y += b.vy * dt;
        b.m.position.set(b.x, b.y, 0); b.m.scale.setScalar(b.q * (1 - b.t / b.long)); b.m.rotation.z += dt * 7;
      }
    },
  };
}
