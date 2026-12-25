// Draws 3D flowers as text. A flower is a cloud of points; every frame the
// points are turned, dropped into a grid of character cells, and lit.
const FONT = '"Courier Prime", "Courier New", monospace';
const CHAR_W = 0.7; // width of a character cell as a share of its height
const TAU = Math.PI * 2;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a, b, t) => a + (b - a) * t;
const smooth = t => { t = clamp(t); return t * t * (3 - 2 * t); };
function rng(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const blend = (a, b, t) => {
  const A = hex(a), B = hex(b);
  return '#' + A.map((v, i) => Math.round(mix(v, B[i], t)).toString(16).padStart(2, '0')).join('');
};

/* ---------- modelling: everything is centred on the bloom, which faces +y ---------- */

const STRIDE = 11; // open xyz, closed xyz, normal xyz, shade, colour
class Model {
  constructor() { this.head = []; this.stem = []; this.to = this.head; }

  // A surface: at(u, v, open) gives a point, look(u, v) gives [shade, colour].
  surface(at, look, nu, nv, u0 = -1, u1 = 1, v0 = 0, v1 = 1) {
    const e = 0.012;
    for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) {
      const u = mix(u0, u1, i / nu), v = mix(v0, v1, j / nv), p = at(u, v, 1), c = at(u, v, 0);
      const su = u > 0 ? -e : e, sv = v > 0.5 ? -e : e, a = at(u + su, v, 1), b = at(u, v + sv, 1);
      const ax = a[0] - p[0], ay = a[1] - p[1], az = a[2] - p[2], bx = b[0] - p[0], by = b[1] - p[1], bz = b[2] - p[2];
      const nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx, L = Math.hypot(nx, ny, nz) || 1;
      const [s, z] = look(u, v);
      this.to.push(p[0], p[1], p[2], c[0], c[1], c[2], nx / L, ny / L, nz / L, s, z);
    }
  }

  // One petal. th: direction round the bloom; e0 to e1: how steeply it rises at
  // base and tip; shut: the same two angles in the bud; a, b: outline.
  petal(o) {
    const { th, len, wid, e0, e1, shut = [1.5, 1.6], r0 = 0.04, y0 = 0, a = 0.6, b = 0.5, cup = 0.3, ruf = 0, freq = 6, ph = 0, look, dense = 1, tight = 0.55 } = o;
    const N = 60, peak = (a / (a + b)) ** a * (b / (a + b)) ** b, rib = [], C = Math.cos(th), S = Math.sin(th);
    for (const [s, t] of [shut, [e0, e1]]) {
      const line = [[r0, y0, s]];
      for (let i = 1; i <= N + 1; i++) {
        const e = mix(s, t, (i - 0.5) / N), l = line[i - 1];
        line.push([l[0] + (Math.cos(e) * len) / N, l[1] + (Math.sin(e) * len) / N, e]);
      }
      rib.push(line);
    }
    const at = (u, v, open) => {
      const k = clamp(v) * N, i = Math.min(N, k | 0), l = rib[open][i], m = rib[open][i + 1], f = k - i;
      const w = wid * (open ? 1 : tight) * Math.max(0.07 * (1 - v), (clamp(v) ** a * (1 - clamp(v)) ** b) / peak);
      const lift = (open ? cup : cup + 0.5) * u * u * w + (open ? 1 : 0.3) * ruf * v * v * Math.sin(u * freq + v * 4 + ph) * (0.35 + u * u);
      const r = mix(l[0], m[0], f) - Math.sin(l[2]) * lift, h = mix(l[1], m[1], f) + Math.cos(l[2]) * lift, t = u * w;
      return [C * r - S * t, h, S * r + C * t];
    };
    this.surface(at, look, Math.ceil((wid / 0.0085) * dense) + 3, Math.ceil((len / 0.014) * dense) + 3);
  }

  ball(x, y, z, r, shade, zone, sy = 1, shut = 0.4) {
    const n = Math.max(3, Math.ceil((r * Math.PI) / 0.016));
    this.surface((u, v, open) => {
      const a = u * Math.PI, b = v * Math.PI, k = open ? 1 : shut;
      return [(x + r * Math.sin(b) * Math.cos(a)) * k, (y + r * sy * Math.cos(b)) * k, (z + r * Math.sin(b) * Math.sin(a)) * k];
    }, () => [shade, zone], n * 2, n, -1, 1, 0.03, 0.97);
  }

  // A round tube through points; look(v) gives [shade, colour].
  tube(path, r, look, shut = 0.4) {
    const n = path.length - 1;
    const spot = t => { // Catmull-Rom
      const k = clamp(t) * n, i = Math.min(n - 1, k | 0), f = k - i, P = j => path[clamp(j, 0, n)];
      return [0, 1, 2].map(d => {
        const p0 = P(i - 1)[d], p1 = P(i)[d], p2 = P(i + 1)[d], p3 = P(i + 2)[d];
        return 0.5 * (2 * p1 + (p2 - p0) * f + (2 * p0 - 5 * p1 + 4 * p2 - p3) * f * f + (3 * p1 - p0 - 3 * p2 + p3) * f ** 3);
      });
    };
    let len = 0;
    for (let i = 0; i < n; i++) len = Math.max(len, n * Math.hypot(...path[i].map((x, d) => x - path[i + 1][d]))); // enough for the longest stretch
    this.surface((u, v, open) => {
      const p = spot(v), q = spot(v + 0.02), o = spot(v - 0.02), T = q.map((x, d) => x - o[d]), L = Math.hypot(...T) || 1;
      T.forEach((x, d) => { T[d] = x / L; });
      let A = Math.abs(T[2]) < 0.8 ? [T[1], -T[0], 0] : [0, T[2], -T[1]];
      const l = Math.hypot(...A) || 1;
      A = A.map(x => x / l);
      const B = [T[1] * A[2] - T[2] * A[1], T[2] * A[0] - T[0] * A[2], T[0] * A[1] - T[1] * A[0]];
      const w = typeof r === 'function' ? r(v) : r, k = open ? 1 : shut, a = u * Math.PI;
      return p.map((x, d) => (x + (A[d] * Math.cos(a) + B[d] * Math.sin(a)) * w) * k);
    }, (u, v) => look(v), Math.max(3, Math.ceil(((typeof r === 'function' ? r(0.5) : r) * TAU) / 0.02)), Math.ceil(len / 0.013));
  }

  // A leaf on the stem: a folded blade along a curve from p, turned by th.
  leaf(p, th, len, wid, e0, e1, zone, a = 0.7, b = 0.8, lobes = 0) {
    const C = Math.cos(th), S = Math.sin(th), N = 40, rib = [[0, 0, e0]], peak = (a / (a + b)) ** a * (b / (a + b)) ** b;
    for (let i = 1; i <= N + 1; i++) {
      const e = mix(e0, e1, i / N);
      rib.push([rib[i - 1][0] + (Math.cos(e) * len) / N, rib[i - 1][1] + (Math.sin(e) * len) / N, e]);
    }
    this.surface((u, v) => {
      const k = clamp(v) * N, i = Math.min(N, k | 0), f = k - i, l = rib[i], m = rib[i + 1];
      const w = (wid * (clamp(v) ** a * (1 - clamp(v)) ** b)) / peak * (1 - lobes * (0.5 + 0.5 * Math.cos(v * 34)));
      const r = mix(l[0], m[0], f) - Math.sin(l[2]) * Math.abs(u) * w * 0.35, h = mix(l[1], m[1], f) + Math.cos(l[2]) * Math.abs(u) * w * 0.35, t = u * w;
      return [p[0] + C * r - S * t, p[1] + h, p[2] + S * r + C * t];
    }, (u, v) => [Math.abs(u) < 0.07 ? 1.15 : Math.abs(u) > 0.92 ? 1 : 0.55 + 0.25 * v + 0.13 * Math.sin((v * 1.4 - Math.abs(u) * 0.3) * 60), zone],
      Math.ceil(wid / 0.009) + 3, Math.ceil(len / 0.014));
  }

  done(palette, view) {
    return { head: new Float32Array(this.head), stem: new Float32Array(this.stem), palette, ...view };
  }
}

/* ---------- drawing ---------- */

const Ascii = (() => {
  const RAMP = ' .,:;-~=+*ox%#8&@'.slice(1), LV = RAMP.length;
  let cw = 5, ch = 7, dpr = 1, cols = 0, rows = 0, depth, lum, tint, busy = [];
  const sprites = new Map(), HOT = ['#ff9f9f', '#ffe3d6', '#ffffff'];

  function setup(w, h, size, ratio) {
    ch = size; cw = size * CHAR_W; dpr = ratio;
    cols = Math.ceil(w / cw); rows = Math.ceil(h / ch);
    depth = new Float32Array(cols * rows).fill(-99); lum = new Float32Array(cols * rows); tint = new Array(cols * rows).fill(null);
    sprites.clear();
  }
  function strip(z) { // the whole ramp in one colour
    const key = z.join();
    let s = sprites.get(key);
    if (!s) {
      s = [...RAMP].map((c, i) => {
        const t = i / (LV - 1), v = document.createElement('canvas'), g = v.getContext('2d');
        v.width = Math.ceil(cw * dpr * 1.4); v.height = Math.ceil(ch * dpr * 1.3);
        // a dim wash of the petal's own colour behind each character
        g.globalAlpha = 0.72;
        g.fillStyle = blend(blend(z[0], '#0a0614', 0.25), z[1], t * 0.5);
        g.fillRect(cw * dpr * 0.2, ch * dpr * 0.15, cw * dpr + 0.6, ch * dpr + 0.6);
        g.globalAlpha = 1;
        g.fillStyle = t < 0.65 ? blend(z[0], z[1], 0.4 + (t / 0.65) * 0.6) : blend(z[1], z[2], ((t - 0.65) / 0.35) * 0.85);
        g.font = `700 ${ch * dpr * 1.2}px ${FONT}`;
        g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillText(c, v.width / 2, v.height * 0.53);
        return v;
      });
      sprites.set(key, s);
    }
    return s;
  }

  // Put a flower into the grid. pose: x, y, R, bloom, spin, tilt, yaw, roll, flip.
  function place(f, { x, y, R, bloom = 1, spin = 0, tilt = f.tilt, yaw = 0, roll = 0, flip = 1 }) {
    const cr = Math.cos(roll), sr = Math.sin(roll);
    const cy = Math.cos(yaw), sy = Math.sin(yaw), cs = Math.cos(spin), ss = Math.sin(spin), ct = Math.cos(tilt), st = Math.sin(tilt);
    const colours = f.strips = f.palette.map(strip);
    const turn = (pts, m, isHead) => {
      const [m0, m1, m2, m3, m4, m5, h, i, j] = m, B = isHead ? bloom : 1, n = pts.length;
      // lean the whole flower over, mirrored if asked
      const a = cr * m0 * flip - sr * m3, b = cr * m1 * flip - sr * m4, c = cr * m2 * flip - sr * m5;
      const d = sr * m0 * flip + cr * m3, e = sr * m1 * flip + cr * m4, g = sr * m2 * flip + cr * m5;
      for (let o = 0; o < n; o += STRIDE) {
        const X = pts[o + 3] + (pts[o] - pts[o + 3]) * B, Y = pts[o + 4] + (pts[o + 1] - pts[o + 4]) * B, Z = pts[o + 5] + (pts[o + 2] - pts[o + 5]) * B;
        const row = ((y - (d * X + e * Y + g * Z) * R) / ch) | 0;
        if (row < 0 || row >= rows) continue;
        const col = ((x + (a * X + b * Y + c * Z) * R) / cw) | 0;
        if (col < 0 || col >= cols) continue;
        const z = h * X + i * Y + j * Z, k = row * cols + col;
        if (z <= depth[k]) continue;
        if (depth[k] < -90) busy.push(k);
        const u = pts[o + 6], v = pts[o + 7], w = pts[o + 8];
        const nz = h * u + i * v + j * w;
        const l = ((a * u + b * v + c * w) * -0.42 + (d * u + e * v + g * w) * 0.62 + nz * 0.66) * (nz < 0 ? -1 : 1);
        depth[k] = z;
        lum[k] = pts[o + 9] * (0.42 + 0.68 * (l > 0 ? l : 0));
        tint[k] = colours[pts[o + 10]];
      }
    };
    // spin about the bloom's own axis, tip it towards the viewer, then turn it
    const p = [cs, 0, ss, ss * st, ct, -cs * st, -ss * ct, st, cs * ct];
    turn(f.head, [cy * p[0] + sy * p[6], cy * p[1] + sy * p[7], cy * p[2] + sy * p[8], p[3], p[4], p[5], -sy * p[0] + cy * p[6], -sy * p[1] + cy * p[7], -sy * p[2] + cy * p[8]], true);
    turn(f.stem, [cy, 0, sy, 0, 1, 0, -sy, 0, cy], false);
  }

  // Draw the grid and clear it. heat turns the bloom white from the middle.
  function flush(g, heat = 0, x = 0, y = 0, R = 1, collect = false, greens = []) {
    const cells = collect ? [] : null, hot = heat ? strip(HOT) : null, W = Math.ceil(cw * dpr * 1.4) / dpr, H = Math.ceil(ch * dpr * 1.3) / dpr;
    for (const k of busy) {
      const col = k % cols, row = (k / cols) | 0, z = depth[k] + 0.045, px = col * cw, py = row * ch;
      // shadow line where a nearer petal passes in front
      let l = lum[k];
      if ((col && depth[k - 1] > z) || (col < cols - 1 && depth[k + 1] > z) || (row && depth[k - cols] > z) || (row < rows - 1 && depth[k + cols] > z)) l *= 0.42;
      l = clamp(l + heat * 0.25, 0, 0.999);
      const green = greens.includes(tint[k]);
      const s = (heat && !green && Math.hypot(px - x, py - y) / R < heat * 1.15 ? hot : tint[k])[(l * LV) | 0];
      g.drawImage(s, px - cw * 0.2, py - ch * 0.15, W, H);
      if (cells && !green) cells.push({ x: px + cw / 2, y: py + ch / 2, s });
    }
    for (const k of busy) depth[k] = -99;
    busy = [];
    return cells;
  }
  return { setup, place, flush };
})();
