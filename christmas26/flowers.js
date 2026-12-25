// The flowers, each modelled by hand. Colours are [shadow, body, highlight].
const LEAF = ['#123c33', '#4f9c68', '#c4ecaa'], PALE = ['#25503a', '#86bd6c', '#e6f7bd'];
const fade = (A, B, n) => Array.from({ length: n }, (_, i) => A.map((c, k) => blend(c, B[k], i / (n - 1))));
// shading shared by most petals: dark throat, fine veins, bright rim
const skin = (u, v, veins = 9, amt = 0.12) =>
  Math.abs(u) > 0.95 || v > 0.975 ? 1.1 : (0.45 + 0.5 * v ** 0.8) * (1 - amt + amt * Math.sin(u * veins * Math.PI + Math.sin(v * 5) * 0.6)) * (Math.abs(u) < 0.05 ? 0.72 : 1);
const stalk = (m, path, r = 0.045, zone = 0) => { m.to = m.stem; m.tube(path, r, v => [0.9, zone]); };

const FLOWERS = [
  { sky: ['#101d3a', '#24457a'], /* Snowdrop */ build() {
    const m = new Model();
    for (let i = 0; i < 3; i++) m.petal({ th: (i / 3) * TAU, len: 1.25, wid: 0.36, e0: 0.95, e1: 1.3, shut: [1.42, 1.62], a: 0.75, b: 0.42, cup: 0.75, tight: 0.85,
      look: (u, v) => [skin(u, v, 7, 0.16) * 1.05, 2] });
    for (let i = 0; i < 3; i++) m.petal({ th: ((i + 0.5) / 3) * TAU, len: 0.72, wid: 0.27, e0: 1.2, e1: 1.5, shut: [1.5, 1.6], a: 0.6, b: 0.28, cup: 0.8, tight: 0.95,
      look: (u, v) => [skin(u, v, 5), v > 0.62 && v < 0.93 && Math.abs(Math.abs(u) - (v - 0.62) * 2.2) < 0.32 ? 3 : 2] });
    m.ball(0, -0.13, 0, 0.13, 0.95, 1, 1.35, 1);
    stalk(m, [[0, 0.24, 0], [0.03, 0.42, 0], [0.24, 0.62, 0], [0.5, 0.42, -0.02], [0.62, -0.3, -0.05], [0.56, -1.4, -0.05], [0.5, -6.5, 0]], v => mix(0.026, 0.05, v));
    m.leaf([0.2, 0.62, 0], 0.1, 0.75, 0.07, 1.1, 0.1, 1);
    m.leaf([0.52, -2.5, 0], 2.7, 2.1, 0.12, 1.4, 1.05, 0, 0.4, 0.5);
    m.leaf([0.52, -2.5, 0.05], 0.35, 2, 0.12, 1.45, 1, 0, 0.4, 0.5);
    return m.done([LEAF, PALE, ['#5b6f9d', '#dbe6fb', '#ffffff'], ['#1f5a34', '#5fb457', '#c9f29b']], { tilt: 2.9, y: -0.12, size: 0.92, spin: 0.9, yaw: 0.35, lean: 0.45 });
  } },
  { sky: ['#12333f', '#2c6a5c'], /* Daffodil */ build() {
    const m = new Model();
    for (let i = 0; i < 6; i++) m.petal({ th: (i / 6) * TAU + 0.26, len: i % 2 ? 1.04 : 1, wid: 0.36, e0: 0.12, e1: i % 2 ? 0.02 : -0.22, y0: i % 2 ? 0.02 : -0.03, a: 0.65, b: 0.55, cup: 0.12, ruf: 0.05, ph: i * 2,
      look: (u, v) => [skin(u, v, 8), 1] });
    // the trumpet, frilled at the mouth
    m.surface((u, v, o) => {
      const a = u * Math.PI, k = o ? 1 : 0.55, fl = clamp((v - 0.72) / 0.28), r = (0.21 + 0.06 * v + 0.17 * fl ** 1.6 + 0.022 * fl * Math.sin(a * 24)) * k;
      return [r * Math.cos(a), (0.62 * v + 0.03 * fl * Math.sin(a * 12 + 1)) * (o ? 1 : 0.8), r * Math.sin(a)];
    }, (u, v) => [v > 0.965 ? 1.25 : (0.38 + 0.55 * v) * (0.86 + 0.14 * Math.sin(u * Math.PI * 24)), v > 0.8 ? 3 : 2], 170, 60);
    for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; m.tube([[Math.cos(a) * 0.05, 0.1, Math.sin(a) * 0.05], [Math.cos(a) * 0.08, 0.5, Math.sin(a) * 0.08]], 0.024, v => [v > 0.6 ? 1.3 : 0.8, 1]); }
    m.ball(0, 0.56, 0, 0.045, 1.2, 0);
    stalk(m, [[0, 0, -0.08], [0, 0.03, -0.26], [0.02, -0.25, -0.42], [0.08, -1.2, -0.4], [0.04, -6.5, -0.4]], 0.055);
    m.leaf([0.05, -2.6, -0.3], 0.3, 2.3, 0.12, 1.4, 1.1, 0, 0.35, 0.4);
    m.leaf([0.05, -2.6, -0.3], 2.8, 2.05, 0.12, 1.45, 1, 0, 0.35, 0.4);
    return m.done([LEAF, ['#a87a1c', '#ffdd55', '#fffbd0'], ['#a33a08', '#ff9a22', '#ffd977'], ['#c24a06', '#ffae33', '#fff0a6']], { tilt: 1.02, y: 0.12, size: 0.95, spin: 0.5, yaw: 0.6 });
  } },
  { sky: ['#0d3b3a', '#3a6d44'], /* Parrot tulip */ build() {
    const m = new Model(), P = fade(['#6e0d2c', '#e8304f', '#ffa3a0'], ['#c98d62', '#fff0d4', '#ffffff'], 5);
    for (let i = 0; i < 6; i++) {
      const outer = i % 2, s = i * 1.7;
      m.petal({ th: (i / 6) * TAU, len: outer ? 1.62 : 1.55, wid: 0.56, r0: 0.05, e0: 0.42, e1: outer ? 1.75 : 1.95, shut: [0.8, 1.95], a: 0.42, b: 0.36, cup: 0.42, ruf: 0.09, freq: 13, ph: s, tight: 0.8,
        look: (u, v) => { // red flames licking up a cream petal
          const flame = 0.72 - Math.abs(u) * 0.62 + 0.2 * Math.sin(u * 17 + s) + 0.12 * Math.sin(u * 41 + v * 9 + s) - Math.abs(v - 0.5) * 0.55;
          return [skin(u, v, 11, 0.1) * 1.05, 1 + Math.round(clamp(0.95 - flame * 2.1) * 4)];
        } });
    }
    for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; m.tube([[Math.cos(a) * 0.1, 0.1, Math.sin(a) * 0.1], [Math.cos(a) * 0.17, 0.6, Math.sin(a) * 0.17]], 0.035, v => [v > 0.4 ? 0.5 : 1, 6]); }
    stalk(m, [[0, 0.05, 0], [0.02, -0.6, 0], [-0.05, -1.4, 0], [0, -6.5, 0]], 0.065);
    m.leaf([0, -2.3, 0], 0.25, 2, 0.3, 1.35, 0.55, 0, 0.45, 0.8);
    m.leaf([0, -2.1, 0], 3.3, 1.7, 0.28, 1.3, 0.35, 0, 0.45, 0.8);
    return m.done([LEAF, ...P, ['#1d0f2c', '#54336b', '#d8b0e8']], { tilt: 0.5, y: -0.52, size: 0.92, spin: 1.5, yaw: 0 });
  } },
  { sky: ['#0f3550', '#2a7077'], /* Poppy */ build() {
    const m = new Model(), r = rng(4);
    for (let i = 0; i < 6; i++) m.petal({ th: (i / 6) * TAU + (i % 2) * 0.1, len: i % 2 ? 1.06 : 0.98, wid: 0.66, y0: i % 2 ? 0 : 0.05, e0: 0.62, e1: i % 2 ? -0.1 : 0.2, shut: [1.1, 1.9], a: 0.7, b: 0.2, cup: 0.16, ruf: 0.1, freq: 9, ph: i * 2.3,
      look: (u, v) => [(0.42 + 0.5 * v) * (0.8 + 0.2 * Math.sin(u * 46 + Math.sin(v * 7) * 1.5)) * (v > 0.975 || Math.abs(u) > 0.96 ? 1.6 : 1), v < 0.3 + 0.05 * Math.cos(u * 9) ? 2 : 1] });
    for (let i = 0; i < 130; i++) {
      const a = r() * TAU, d = mix(0.22, 0.44, r()), h = mix(0.24, 0.42, r()), c = Math.cos(a), s = Math.sin(a);
      m.tube([[c * 0.09, 0.08, s * 0.09], [c * d * 0.75, h * 0.7, s * d * 0.75], [c * d, h, s * d]], 0.007, () => [0.75, 3]);
      m.ball(c * d, h, s * d, 0.026, 1.15, 3, 0.8);
    }
    m.ball(0, 0.2, 0, 0.16, 0.85, 4, 1.25);
    m.surface((u, v, o) => { const a = u * Math.PI, q = v * (0.19 + 0.012 * Math.cos(a * 10)) * (o ? 1 : 0.4); return [q * Math.cos(a), (0.42 - v * v * 0.04) * (o ? 1 : 0.4), q * Math.sin(a)]; },
      (u, v) => [Math.cos(u * Math.PI * 10) > 0.55 ? 0.45 : 1.15, 4], 80, 16);
    stalk(m, [[0, 0, -0.03], [0.02, -0.25, -0.22], [0.14, -1, -0.25], [-0.04, -1.8, -0.2], [0, -6.5, -0.2]], 0.032);
    m.leaf([0.1, -1.7, -0.2], 0.3, 0.95, 0.24, 0.9, 0.1, 0, 0.6, 0.8, 0.65);
    m.leaf([-0.02, -2, -0.2], 2.9, 1, 0.26, 1, 0.1, 0, 0.6, 0.8, 0.65);
    m.tube([[-0.04, -1.9, -0.2], [-0.5, -1.35, -0.2], [-0.78, -0.95, -0.2], [-0.92, -1.05, -0.2], [-0.94, -1.18, -0.2]], 0.02, () => [0.9, 0]);
    m.ball(-0.95, -1.32, -0.2, 0.12, 0.9, 4, 1.5);
    return m.done([LEAF, ['#7d0a12', '#f2362a', '#ffb489'], ['#140a1c', '#3c1a3c', '#96507f'], ['#241433', '#6d4a80', '#f0d6a0'], PALE], { tilt: 0.98, y: 0.14, size: 0.92, spin: 0.8, yaw: 0.4 });
  } },
  { sky: ['#1c2159', '#565098'], /* Passion flower */ build() {
    const m = new Model();
    for (let i = 0; i < 10; i++) m.petal({ th: (i / 10) * TAU, len: i % 2 ? 1.02 : 1.08, wid: 0.23, y0: i % 2 ? 0 : -0.05, e0: 0.1, e1: i % 2 ? 0 : -0.15, a: 0.45, b: 0.4, cup: 0.22,
      look: (u, v) => [skin(u, v, 6), i % 2 ? 1 : 2] });
    // the corona: rings of banded threads
    for (const [n, len, h, off] of [[84, 0.72, 0.13, 0], [84, 0.62, 0.17, 0.5]]) for (let i = 0; i < n; i++) {
      const a = ((i + off) / n) * TAU, c = Math.cos(a), s = Math.sin(a), w = 0.02 * Math.sin(i * 2.4);
      m.tube([[c * 0.17, h * 0.7, s * 0.17], [c * len * 0.6, h + 0.05 + w, s * len * 0.6], [c * len, h + 0.02 + w * 2, s * len]], 0.0085,
        v => [1.1, v < 0.32 ? 3 : v < 0.55 ? 1 : 4]);
    }
    for (let i = 0; i < 48; i++) { const a = (i / 48) * TAU, c = Math.cos(a), s = Math.sin(a); m.tube([[c * 0.15, 0.1, s * 0.15], [c * 0.2, 0.27, s * 0.2]], 0.01, v => [1, v > 0.7 ? 1 : 3]); }
    m.ball(0, 0.1, 0, 0.15, 0.7, 5, 0.6);
    m.tube([[0, 0.1, 0], [0, 0.48, 0]], 0.045, () => [1, 5]);
    m.ball(0, 0.54, 0, 0.085, 1, 5, 1.2);
    for (let i = 0; i < 5; i++) { // golden anthers
      const a = (i / 5) * TAU + 0.3, c = Math.cos(a), s = Math.sin(a);
      m.tube([[0, 0.45, 0], [c * 0.16, 0.47, s * 0.16], [c * 0.3, 0.42, s * 0.3]], 0.022, () => [0.9, 5]);
      m.tube([[c * 0.3 - s * 0.12, 0.41, s * 0.3 + c * 0.12], [c * 0.33, 0.44, s * 0.33], [c * 0.3 + s * 0.12, 0.41, s * 0.3 - c * 0.12]], 0.045, () => [1.15, 6]);
    }
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * TAU, c = Math.cos(a), s = Math.sin(a);
      m.tube([[0, 0.6, 0], [c * 0.12, 0.72, s * 0.12], [c * 0.26, 0.68, s * 0.26]], 0.022, () => [1, 3]);
      m.ball(c * 0.29, 0.67, s * 0.29, 0.055, 1.05, 3);
    }
    stalk(m, [[0, 0, -0.08], [0, -0.2, -0.3], [-0.1, -1.1, -0.3], [0.08, -2, -0.3], [0, -6.5, -0.3]], 0.04);
    for (const t of [-0.75, 0, 0.75]) { m.leaf([-0.08, -1.45, -0.28], -0.1 + t * 0.5, 0.95, 0.17, 0.3 + t, -0.2 + t, 0); m.leaf([0.04, -1.95, -0.28], 3.2 + t * 0.5, 0.9, 0.17, 0.2 + t, -0.3 + t, 0); }
    m.tube(Array.from({ length: 26 }, (_, i) => [-0.12 - i * 0.03 - 0.07 * Math.sin(i * 1.5), -1.05 + i * 0.012 + 0.07 * Math.cos(i * 1.5), -0.25]), 0.013, () => [1, 0]);
    return m.done([LEAF, ['#6d74a8', '#eef0ff', '#ffffff'], ['#5d5aa0', '#c9c4f8', '#ffffff'], ['#3d0d4a', '#9b3aa0', '#f0a4e6'], ['#24309c', '#6c86ff', '#d2dcff'], ['#5a6b2a', '#c6d67a', '#f8fbc6'], ['#94570f', '#ffc43d', '#fff3b0']],
      { tilt: 1.05, y: 0.12, size: 0.95, spin: 0.7, yaw: 0.5 });
  } },
  { sky: ['#33194f', '#8a4470'], /* Stargazer lily */ build() {
    const m = new Model(), r = rng(9), P = fade(['#8c0f4c', '#ee3f86', '#ffb2d2'], ['#c98aa8', '#fff0f6', '#ffffff'], 5);
    for (let i = 0; i < 6; i++) {
      const spots = Array.from({ length: 46 }, () => [r() * 1.4 - 0.7, mix(0.1, 0.62, r())]), wide = i % 2;
      m.petal({ th: (i / 6) * TAU + 0.52, len: 1.42, wid: wide ? 0.42 : 0.31, y0: wide ? 0.03 : -0.02, e0: 0.85, e1: -1.15, shut: [1.42, 1.62], a: 0.8, b: 0.75, cup: -0.1, ruf: 0.06, freq: 8, ph: i * 2,
        look: (u, v) => {
          if (spots.some(([a, b]) => Math.hypot((u - a) * 0.36, v - b) < 0.0135)) return [0.55, 6];
          return [skin(u, v, 7, 0.08) * 1.08, 1 + Math.round(clamp(Math.abs(u) * 1.5 - 0.42 + v * 0.12) * 4)];
        } });
    }
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU + 0.2, c = Math.cos(a), s = Math.sin(a);
      m.tube([[c * 0.05, 0.05, s * 0.05], [c * 0.14, 0.6, s * 0.14], [c * 0.34, 1, s * 0.34]], 0.016, () => [1, 7]);
      m.tube([[c * 0.34 - s * 0.11, 0.98, s * 0.34 + c * 0.11], [c * 0.36, 1.03, s * 0.36], [c * 0.34 + s * 0.11, 0.98, s * 0.34 - c * 0.11]], 0.04, () => [1.05, 8]);
    }
    m.tube([[0, 0.05, 0], [0.02, 0.7, 0.02], [0.06, 1.16, 0.06]], 0.027, () => [1, 7]);
    m.ball(0.06, 1.18, 0.06, 0.06, 1, 6, 0.7);
    stalk(m, [[0, 0, -0.02], [0, -0.25, -0.25], [0.05, -1.2, -0.28], [0, -6.5, -0.28]], 0.05);
    for (let i = 0; i < 7; i++) m.leaf([0.03, -0.95 - i * 0.24, -0.26], i * 2.7 + 0.2, 0.85, 0.12, 0.75, -0.2, 0, 0.5, 0.8);
    return m.done([LEAF, ...P, ['#4d0626', '#a3123f', '#e24a78'], PALE, ['#5a1c08', '#c4521c', '#ffa860']], { tilt: 0.95, y: 0.1, size: 0.86, spin: 0.6, yaw: 0.55 });
  } },
  { sky: ['#17366b', '#4a84ad'], /* Sunflower */ build() {
    const m = new Model(), r = rng(12);
    for (let row = 0; row < 3; row++) for (let i = 0; i < 21; i++) m.petal({ th: ((i + row / 3) / 21) * TAU + (r() - 0.5) * 0.06, r0: 0.42, y0: 0.03 - row * 0.05, len: mix(0.56, 0.7, r()), wid: mix(0.095, 0.12, r()),
      e0: 0.42 - row * 0.2, e1: mix(-0.45, 0.35, r()) - row * 0.1, shut: [1.35, 2.3], a: 0.5, b: 0.6, cup: 0.5, ruf: 0.03, ph: r() * 6, tight: 0.8,
      look: (u, v) => [skin(u, v, 3, 0.16), v < 0.22 ? 2 : 1] });
    // seeds in a Fibonacci spiral
    const N = 620;
    for (let i = 0; i < N; i++) {
      const t = Math.sqrt((i + 0.5) / N), a = i * 2.399963, d = t * 0.49, y = 0.17 - 0.1 * t ** 3 - 0.07 * (1 - t) ** 2;
      const z = t > 0.8 ? 5 : t > 0.42 ? 3 : 4;
      m.ball(Math.cos(a) * d, y, Math.sin(a) * d, 0.0135, t > 0.8 ? 1.2 : 0.95, z, t > 0.8 ? 3.4 : 2.2, 0.9);
    }
    m.surface((u, v) => { const a = u * Math.PI, d = v * 0.5; return [d * Math.cos(a), 0.13 - 0.1 * v ** 3 - 0.07 * (1 - v) ** 2, d * Math.sin(a)]; }, () => [0.28, 3], 240, 40);
    stalk(m, [[0, 0, -0.06], [0, 0, -0.3], [0.02, -0.4, -0.42], [0.04, -1.5, -0.35], [0, -6.5, -0.35]], 0.085);
    m.leaf([0.04, -1.35, -0.32], 0.15, 1.1, 0.4, 0.7, -0.6, 0, 0.45, 0.85);
    m.leaf([0.03, -1.75, -0.32], 3.0, 1.15, 0.42, 0.7, -0.6, 0, 0.45, 0.85);
    return m.done([LEAF, ['#a65a08', '#ffc526', '#fff3a0'], ['#9a3d06', '#f58a1a', '#ffd35c'], ['#2a130c', '#7d4522', '#e0a05a'], ['#38400f', '#96a03c', '#e6e58c'], ['#6b3206', '#e88f1e', '#ffe07a']],
      { tilt: 1.12, y: 0.14, size: 0.96, spin: 0.5, yaw: 0.6 });
  } },
  { sky: ['#2b1238', '#7b2f45'], /* Dahlia */ build() {
    const m = new Model(), P = fade(['#8c3a0a', '#ffb04a', '#fff0b0'], ['#6b0a3a', '#f0467a', '#ffc3d3'], 7), N = 150;
    for (let i = 0; i < N; i++) {
      const t = (i + 1) / N, a = i * 2.399963, c = 1 + Math.round(t ** 0.75 * 6);
      m.petal({ th: a, r0: 0.03 + 0.3 * t, y0: 0.42 - 0.42 * t ** 1.3, len: 0.14 + 0.58 * t ** 0.9, wid: 0.05 + 0.105 * t ** 0.7, e0: mix(1.5, 0.05, t ** 0.7), e1: mix(1.75, 0.18, t), shut: [mix(1.6, 1.1, t), mix(2, 1.9, t)], a: 0.65, b: 0.42, cup: 1.05, tight: 0.85,
        look: (u, v) => [(Math.abs(u) > 0.88 || v > 0.95 ? 1.15 : 0.22 + 0.62 * v) * (Math.abs(u) < 0.12 ? 0.7 : 1), c] });
    }
    stalk(m, [[0, 0, -0.02], [0, -0.3, -0.25], [-0.05, -1.2, -0.28], [0, -6.5, -0.28]], 0.05);
    m.leaf([-0.03, -1.4, -0.25], 0.2, 1.05, 0.28, 0.7, -0.3, 0, 0.6, 0.8, 0.18);
    m.leaf([-0.03, -1.45, -0.25], 3, 1.05, 0.28, 0.7, -0.3, 0, 0.6, 0.8, 0.18);
    return m.done([LEAF, ...P], { tilt: 0.95, y: 0.12, size: 0.98, spin: 1.1, yaw: 0.35 });
  } },
  { sky: ['#0c2433', '#20545a'], /* Moth orchid */ build() {
    const m = new Model(), U = -Math.PI / 2, D = Math.PI / 2;
    const vein = (u, v, k) => { const l = Math.abs(Math.sin(u * k + Math.sin(v * 3) * 0.5 * u)) < 0.2 && v < 0.93; return [(l ? 0.72 : skin(u, v, 1, 0)) * 1.05, l ? 2 : v < 0.16 ? 3 : 1]; };
    for (const th of [U, D - 0.95, D + 0.95]) m.petal({ th, len: 0.95, wid: 0.31, y0: -0.05, e0: 0.12, e1: -0.12, a: 0.6, b: 0.4, cup: 0.08, look: (u, v) => vein(u, v, 11) });
    for (const th of [-0.2, Math.PI + 0.2]) m.petal({ th, len: 1.08, wid: 0.62, y0: 0.03, e0: 0.2, e1: -0.22, a: 0.72, b: 0.3, cup: 0.04, ruf: 0.05, freq: 3, look: (u, v) => vein(u, v, 19) });
    // the lip: two side wings, a tongue and curling whiskers
    for (const s of [-1, 1]) m.petal({ th: D + s * 0.85, len: 0.42, wid: 0.16, y0: 0.1, e0: 0.7, e1: 1.9, a: 0.6, b: 0.35, cup: 0.6, look: (u, v) => [skin(u, v, 5, 0.3), v < 0.4 ? 5 : 4] });
    m.petal({ th: D, len: 0.62, wid: 0.2, y0: 0.12, e0: 0.45, e1: -0.35, a: 0.9, b: 0.7, cup: -0.5, look: (u, v) => [skin(u, v, 6, 0.3), v < 0.25 ? 5 : 4] });
    for (const s of [-1, 1]) m.tube([[s * 0.03, 0.18, 0.62], [s * 0.12, 0.24, 0.74], [s * 0.2, 0.34, 0.68], [s * 0.16, 0.38, 0.6]], 0.016, () => [1.1, 4]);
    m.ball(0, 0.2, 0, 0.095, 1.1, 1, 1.5);
    m.ball(0, 0.26, 0.14, 0.055, 1.1, 5);
    // an arching spray with buds still to open
    stalk(m, [[0, 0, -0.08], [0.02, 0.3, -0.3], [-0.2, 0.7, -0.42], [-0.75, 0.75, -0.45], [-1.12, 0, -0.45], [-1.12, -1.2, -0.45], [-0.95, -6.5, -0.45]], 0.036);
    m.tube([[-0.2, 0.7, -0.42], [0.35, 0.98, -0.4], [0.85, 0.96, -0.36], [1.22, 0.72, -0.3]], v => mix(0.03, 0.014, v), () => [0.9, 0]);
    for (const [x, y, s] of [[0.62, 0.86, 0.13], [0.95, 0.76, 0.105], [1.22, 0.62, 0.08]]) m.ball(x, y, -0.3, s, 0.95, 6, 1.3);
    m.leaf([-0.96, -2.2, -0.4], 0.1, 1.2, 0.26, 0.9, -0.1, 0, 0.4, 0.4);
    return m.done([LEAF, ['#8d6b92', '#fbeefa', '#ffffff'], ['#8a1c66', '#e667b4', '#ffb9e2'], ['#6f8a3a', '#e4eeaa', '#ffffff'], ['#6b0844', '#d6207f', '#ff8fc4'], ['#a3560c', '#ffbe38', '#fff2ac'], ['#4d6b45', '#c2cf9c', '#fbe4f2']],
      { tilt: 1.32, y: 0.02, size: 0.88, spin: 0, yaw: 0.75, lean: 0.3, flip: -1 });
  } },
  { sky: ['#071a26', '#0f3a38'], /* Ranunculus */ build() {
    const m = new Model(), r = rng(25), LAYERS = 10;
    for (let k = 0; k < LAYERS; k++) {
      const t = k / (LAYERS - 1), n = 3 + Math.round(t * 3), R = 0.1 + 0.9 * t ** 0.95, tip = mix(0.3, 1.42, t ** 1.1), half = mix(1.25, 0.78, t);
      for (let i = 0; i < n; i++) {
        const a0 = (i / n) * TAU + k * 0.62 + r() * 0.12, wob = (r() - 0.5) * 0.1;
        m.surface((u, v, open) => {
          const wide = half * Math.sqrt(Math.max(0, 1 - Math.max(0, (v - 0.5) / 0.5) ** 2.6)), S = open ? 1 : 0.6;
          const ph = mix(2.5, open ? tip + wob : tip * 0.45, v), th = a0 + u * wide;
          const q = S * (R * (1 + 0.07 * u + 0.05 * t * Math.max(0, v - 0.75) * 4) + 0.012 * Math.sin(u * 5 + i) + 0.02 * t * v * v * Math.sin(u * 11 + i));
          return [q * Math.sin(ph) * Math.cos(th), q * Math.cos(ph) * 0.8 + S * (1 - t) ** 1.2 * 0.34, q * Math.sin(ph) * Math.sin(th)];
        }, (u, v) => [v > 0.95 ? 1.2 : u > 0.95 ? 1 : (0.26 + 0.7 * v ** 2.4) * (0.93 + 0.07 * Math.sin(u * 40)), k < 2 ? 1 : 2 + Math.round(t * 3)],
          14 + Math.round(t * 80), 18 + Math.round(t * 62), -1, 1, 0.12, 1);
      }
    }
    stalk(m, [[0, -0.5, -0.2], [0, -1.2, -0.25], [0.03, -2, -0.25], [0, -6.5, -0.25]], 0.055);
    for (const [y, a] of [[-1.35, 0.25], [-1.6, 2.95]]) for (const t of [-0.6, 0, 0.6]) m.leaf([0, y, -0.22], a + t * 0.6, 0.85, 0.14, 0.45 + t, -0.1 + t, 0, 0.6, 0.8, 0.45);
    return m.done([LEAF, ['#4d6b22', '#b9d46a', '#f7f7c4'], ...fade(['#8a1f3c', '#ff9d86', '#fff0dc'], ['#6d1440', '#ff7590', '#ffe3e0'], 4)], { tilt: 0.92, y: 0, size: 1, spin: 0, yaw: 0 });
  } },
];
