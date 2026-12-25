// The Christmas photo album. Pages without photos hold turning ASCII drawings.
const Album = (() => {
  const SNOW = ['#6d82ad', '#e6eefc', '#ffffff'], RED = ['#6b0a1c', '#dc2b3e', '#ff9d90'], GOLD = ['#8f5a10', '#ffc840', '#fff4b8'], PINE = ['#0d3527', '#2f8a55', '#a5e39a'], WOOD = ['#3a1d12', '#8d5631', '#d9a06b'], COAL = ['#0f0d18', '#3a3650', '#8d88a8'];
  const PAL = [PINE, RED, GOLD, SNOW, WOOD, COAL, ['#c9621a', '#ff9a3c', '#ffd49a'], ['#1f3f8a', '#5b90f0', '#cfe0ff']];
  const ring = (m, r, y, look, n = 200, k = 60) => m.surface((u, v) => { const a = u * Math.PI, q = r(v, a); return [q * Math.cos(a), y(v, a), q * Math.sin(a)]; }, (u, v) => look(v, u * Math.PI), n, k);
  const bow = (m, y, s, zone) => {
    for (const a of [0, Math.PI, 0.9, Math.PI + 0.9]) m.petal({ th: a, len: 0.62 * s, wid: 0.17 * s, y0: y, e0: 1.25, e1: -1.3, a: 0.7, b: 0.35, cup: 0.4, look: (u, v) => [Math.abs(u) > 0.9 ? 1.15 : 0.45 + 0.5 * v, zone] });
    m.ball(0, y + 0.08 * s, 0, 0.1 * s, 1, zone);
  };

  const DRAWINGS = [
    { sky: ['#10264d', '#3d6296'], build() { // tree
      const m = new Model(), r = rng(3);
      for (let k = 0; k < 5; k++) {
        const top = 1.02 - k * 0.36, R = 0.36 + k * 0.155;
        ring(m, (v, a) => R * v * (1 + 0.07 * Math.cos(a * 11 + k) * v), (v, a) => top - 0.56 * v - 0.05 * v * v * Math.cos(a * 11 + k),
          (v, a) => [v > 0.95 ? 1.15 : (0.35 + 0.5 * v) * (0.8 + 0.2 * Math.sin(a * 40 + v * 26)), v > 0.93 ? 3 : 0], 320, 60);
        const n = 5 + k * 2;
        for (let i = 0; i < n; i++) { const a = (i / n) * TAU + k * 0.8, d = R * 0.86; m.ball(Math.cos(a) * d, top - 0.5, Math.sin(a) * d, 0.06, 1.05, [1, 2, 7][(i + k) % 3], 1, 1); }
        for (let i = 0; i < n * 2; i++) { const a = r() * TAU, v = r() * 0.7 + 0.2; m.ball(Math.cos(a) * R * v, top - 0.56 * v + 0.01, Math.sin(a) * R * v, 0.02, 1.7, 2, 1, 1); }
      }
      for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU + Math.PI / 2; m.tube([[0, 1.14, 0], [Math.cos(a) * 0.09, 1.14 + Math.sin(a) * 0.09, 0], [Math.cos(a) * 0.2, 1.14 + Math.sin(a) * 0.2, 0]], v => 0.06 * (1 - v) + 0.006, () => [1.25, 2], 1); }
      m.tube([[0, -0.9, 0], [0, -1.05, 0], [0, -1.2, 0]], 0.11, () => [0.9, 4], 1);
      ring(m, v => v * 1.05, v => -1.12 - 0.12 * v * v, () => [0.95, 3], 300, 70);
      return m.done(PAL, { tilt: 0.24, size: 0.92, y: 0.02 });
    } },
    { sky: ['#1d3a6b', '#6a94c4'], build() { // snowman
      const m = new Model();
      for (const [y, r] of [[-0.62, 0.56], [0.12, 0.4], [0.68, 0.28]]) m.ball(0, y, 0, r, 0.95, 3, 0.95, 1);
      for (const x of [-0.1, 0.1]) m.ball(x, 0.75, 0.255, 0.034, 1, 5, 1, 1);
      for (let i = 0; i < 6; i++) { const t = i / 5 * 2 - 1; m.ball(t * 0.13, 0.555 + t * t * 0.045, 0.255 - Math.abs(t) * 0.02, 0.018, 1, 5, 1, 1); }
      m.tube([[0, 0.67, 0.24], [0.02, 0.665, 0.4], [0.03, 0.65, 0.58]], v => 0.055 * (1 - v) + 0.006, v => [1.05 - 0.25 * (Math.sin(v * 40) > 0.6), 6], 1);
      for (const y of [0.26, 0.1, -0.06]) m.ball(0, y, 0.385, 0.038, 1, 5, 1, 1);
      ring(m, v => 0.36 * v, () => 0.88, () => [1, 5], 140, 30);
      ring(m, () => 0.215, v => 0.88 + 0.34 * v, v => [1, v < 0.28 ? 1 : 5], 120, 30);
      ring(m, v => 0.215 * v, () => 1.22, () => [1.1, 5], 100, 20);
      ring(m, (v, a) => 0.29 + 0.06 * Math.sin(v * Math.PI), v => 0.4 + 0.13 * v, (v, a) => [1, Math.sin(a * 9) > 0 ? 1 : 0], 200, 20);
      m.tube([[0.16, 0.42, 0.28], [0.21, 0.2, 0.4], [0.2, -0.06, 0.42]], 0.062, v => [1, Math.sin(v * 24) > 0 ? 1 : 0], 1);
      for (const s of [-1, 1]) { m.tube([[s * 0.36, 0.18, 0], [s * 0.62, 0.34, 0.06], [s * 0.86, 0.56, 0.05]], 0.024, () => [1, 4], 1); m.tube([[s * 0.7, 0.41, 0.06], [s * 0.84, 0.4, 0.08], [s * 0.92, 0.42, 0.08]], 0.016, () => [1, 4], 1); }
      ring(m, v => v * 1.15, v => -1.08 - 0.12 * v * v, () => [0.9, 3], 300, 70);
      return m.done(PAL, { tilt: 0.16, size: 0.94, y: 0.04 });
    } },
    { sky: ['#3a1424', '#8a3f38'], build() { // cocoa
      const m = new Model();
      ring(m, v => 0.6 - 0.05 * (1 - v) ** 4, v => -0.75 + 1.25 * v, (v, a) => {
        const s = Math.abs(((a * 4) / Math.PI + 8) % 1 - 0.5), d = Math.abs(v - 0.5) * 3;
        return [1, v > 0.9 || v < 0.08 ? 3 : (v > 0.76 && v < 0.8) || (v > 0.2 && v < 0.24) || (s < 0.07 && d < 0.6) || (Math.abs(s * 1.4 - d) < 0.09 && d < 0.5) || (d < 0.07 && s < 0.36) ? 3 : 1];
      }, 340, 110);
      ring(m, () => 0.54, v => 0.28 + 0.22 * v, () => [0.8, 3], 240, 20);
      ring(m, v => 0.6 * v, () => -0.76, () => [0.6, 1], 200, 40);
      ring(m, v => 0.54 * v, () => 0.3, v => [0.75 + 0.1 * Math.sin(v * 30), 4], 200, 50);
      const r = rng(8);
      for (let i = 0; i < 11; i++) { const a = i * 2.4, d = 0.1 + 0.33 * Math.sqrt(i / 11); m.ball(Math.cos(a) * d, 0.36 + r() * 0.08, Math.sin(a) * d, 0.095, 1.1, 3, 0.85, 1); }
      m.tube([[0.56, 0.24, 0], [0.92, 0.28, 0], [1, -0.1, 0], [0.86, -0.42, 0], [0.55, -0.42, 0]], 0.075, () => [1, 1], 1);
      m.tube([[-0.12, -0.1, -0.2], [-0.26, 0.6, -0.24], [-0.36, 1, -0.24], [-0.5, 1.16, -0.24], [-0.68, 1.08, -0.24], [-0.68, 0.9, -0.24]], 0.062, v => [1.05, Math.sin(v * 52) > 0 ? 1 : 3], 1);
      return m.done(PAL, { tilt: 0.52, size: 0.95, y: 0.06 });
    } },
    { sky: ['#0c3a34', '#2f7a5c'], build() { // present
      const m = new Model(), S = 0.68;
      const skinOf = (u, v) => [Math.abs(u) > 0.985 || Math.abs(v) > 0.985 ? 1.2 : 1, Math.abs(u) < 0.13 ? 2 : (Math.sin(u * 15) * Math.sin(v * 15) > 0.72 ? 3 : 1)];
      for (const s of [-1, 1]) {
        m.surface((u, v) => [u * S, v * S * 0.9 - 0.25, s * S], skinOf, 110, 100, -1, 1, -1, 1);
        m.surface((u, v) => [s * S, v * S * 0.9 - 0.25, u * S], skinOf, 110, 100, -1, 1, -1, 1);
      }
      m.surface((u, v) => [u * S, 0.362, v * S], (u, v) => [1, Math.abs(u) < 0.13 || Math.abs(v) < 0.13 ? 2 : 1], 110, 110, -1, 1, -1, 1);
      bow(m, 0.38, 1.05, 2);
      return m.done(PAL, { tilt: 0.42, turn: 0.62, size: 0.98, y: -0.08 });
    } },
    { sky: ['#4b1020', '#a63a45'], build() { // wreath
      const m = new Model(), r = rng(6);
      for (let i = 0; i < 230; i++) {
        const a = i * 2.39996, d = 0.72 + (r() - 0.5) * 0.24, h = 0.13 * r();
        m.leaf([Math.cos(a) * d, h, Math.sin(a) * d], a + (r() < 0.5 ? 1 : -1) * mix(0.3, 1.9, r()), mix(0.26, 0.42, r()), 0.065, mix(0.2, 0.9, r()), -0.4, 0, 0.6, 0.7);
      }
      for (let i = 0; i < 13; i++) { const a = (i / 13) * TAU + 0.2; for (let k = 0; k < 3; k++) m.ball(Math.cos(a) * 0.72 + Math.cos(k * 2.1) * 0.06, 0.34, Math.sin(a) * 0.72 + Math.sin(k * 2.1) * 0.06, 0.052, 1.1, i % 3 ? 1 : 2, 1, 1); }
      const bowAt = m.head.length;
      for (const s of [-1, 1]) {
        m.petal({ th: Math.PI / 2 - s * 1.45, r0: 0, y0: 0.42, len: 0.5, wid: 0.2, e0: 0.5, e1: -0.4, a: 0.8, b: 0.3, cup: 0.3, look: (u, v) => [Math.abs(u) > 0.9 ? 1.2 : 0.5 + 0.5 * v, 1] });
        m.petal({ th: Math.PI / 2 - s * 0.35, r0: 0, y0: 0.4, len: 0.62, wid: 0.1, e0: 0.1, e1: 0, a: 0.4, b: 0.1, cup: 0.1, look: (u, v) => [Math.abs(u) > 0.85 ? 1.2 : 0.8, 1] });
      }
      m.ball(0, 0.46, 0.02, 0.085, 1.1, 1, 1, 1);
      // the bow belongs at the bottom of the ring
      for (let o = bowAt; o < m.head.length; o += STRIDE) { m.head[o + 2] += 0.72; m.head[o + 5] += 0.72; }
      return m.done(PAL, { tilt: 1.42, size: 0.98, y: 0.06 });
    } },
    { sky: ['#0d2b3a', '#2c6a70'], build() { // poinsettia
      const m = new Model();
      for (let row = 0; row < 4; row++) { const n = [7, 7, 6, 5][row]; for (let i = 0; i < n; i++) m.petal({ th: ((i + row * 0.5) / n) * TAU, len: [1.12, 0.95, 0.72, 0.48][row], wid: [0.27, 0.25, 0.2, 0.14][row], y0: row * 0.05 - 0.05, e0: 0.25 + row * 0.12, e1: -0.35 + row * 0.12, a: 0.9, b: 0.75, cup: 0.25, ruf: 0.04, ph: i,
        look: (u, v) => [skin(u, v, 5, 0.2) * (Math.abs(Math.sin((v * 1.3 - Math.abs(u) * 0.3) * 24)) < 0.16 ? 0.72 : 1), row ? 1 : 0] }); }
      for (let i = 0; i < 12; i++) { const a = i * 2.4, d = 0.04 * Math.sqrt(i); m.ball(Math.cos(a) * d, 0.24, Math.sin(a) * d, 0.04, 1.1, i % 3 ? 2 : 0, 1.2, 1); }
      return m.done(PAL, { tilt: 1.12, size: 0.95, y: 0 });
    } },
    { sky: ['#071a26', '#0f3a38'], build: () => ({ ...FLOWERS[FLOWERS.length - 1].build(), stem: new Float32Array(0) }) },
  ];

  const $ = id => document.getElementById(id), box = $('album'), row = $('leaves'), shown = new Set();
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, made = [];
  let built = false;

  function paint(cv, i, time) { // one drawing, as if it were a printed photo
    const d = DRAWINGS[i], f = made[i] || (made[i] = d.build()), w = Math.min(document.documentElement.clientWidth, $('scene').clientHeight / 1.2, 460), h = w * 1.2, dpr = Math.min(2, devicePixelRatio || 1);
    if (cv.width !== Math.round(w * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
    const g = cv.getContext('2d'), sky = g.createLinearGradient(0, 0, 0, h);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    sky.addColorStop(0, d.sky[0]);
    sky.addColorStop(1, d.sky[1]);
    g.fillStyle = sky;
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#ffffff';
    g.font = `700 13px ${FONT}`;
    for (let k = 0; k < 34; k++) { // falling snow
      const x = ((k * 0.618 + Math.sin(time * 0.4 + k) * 0.012 + 1) % 1) * w, y = ((k * 0.377 + time * (0.02 + (k % 5) * 0.006)) % 1) * h;
      g.globalAlpha = 0.35 + (k % 4) * 0.15;
      g.fillText('*.+*'[k % 4], x, y);
    }
    g.globalAlpha = 1;
    const R = w * 0.41 * (f.size ?? 1);
    Ascii.place(f, { x: w / 2, y: h * 0.5 - (f.y ?? 0) * R, R, yaw: (f.turn ?? 0) + Math.sin(time * 0.6 + i) * 0.4 });
    Ascii.flush(g);
  }

  function build() {
    built = true;
    const leaf = () => row.appendChild(Object.assign(document.createElement('li'), { className: 'leaf' }));
    const title = leaf(), h = document.createElement('h2');
    title.classList.add('title');
    h.textContent = ALBUM.title;
    title.append(h);
    const seen = new IntersectionObserver(es => es.forEach(e => shown[e.isIntersecting ? 'add' : 'delete'](e.target)), { root: row });
    const print = (p, i) => {
      const fig = document.createElement('figure');
      let pic;
      if (p.src) {
        pic = Object.assign(document.createElement('img'), { src: p.src, alt: p.caption || 'Photo ' + (i + 1), tabIndex: 0 });
        pic.setAttribute('role', 'button');
        pic.addEventListener('click', () => zoom(p, pic));
        pic.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); zoom(p, pic); } });
      } else {
        pic = document.createElement('canvas');
        pic.dataset.i = p.drawing;
        pic.setAttribute('aria-hidden', 'true');
        seen.observe(pic);
      }
      fig.style.setProperty('--tilt', [-2.2, 1.6, -1.2, 2.4, -1.8][i % 5] + 'deg');
      fig.append(pic);
      if (p.caption) fig.append(Object.assign(document.createElement('figcaption'), { textContent: p.caption }));
      return fig;
    };
    if (ALBUM.photos.length) {
      // three photos and one drawing to a page, the drawing in a different corner each time
      for (let i = 0, n = 0; i < ALBUM.photos.length; i += 3, n++) {
        const four = ALBUM.photos.slice(i, i + 3);
        four.splice([1, 2, 0, 3][n % 4], 0, { drawing: n % DRAWINGS.length });
        const page = leaf();
        page.classList.add('four');
        page.append(...four.map((p, k) => print(p, i + n + k)));
      }
    } else DRAWINGS.forEach((_, i) => leaf().append(print({ drawing: i }, i)));
    if (row.children.length % 2) leaf().classList.add('title');
  }

  let from = null;
  function zoom(p, pic) { // a tapped photo fills the screen
    from = pic;
    $('large').src = p.src;
    $('large').alt = pic.alt;
    $('words').textContent = p.caption || '';
    $('zoom').hidden = false;
    $('zoom').focus();
  }
  function unzoom() {
    $('zoom').hidden = true;
    from?.focus({ preventScroll: true });
  }
  $('zoom').addEventListener('click', unzoom);
  box.addEventListener('cancel', e => { if (!$('zoom').hidden) { e.preventDefault(); unzoom(); } });

  const span = () => row.clientWidth, spot = () => Math.round(row.scrollLeft / span());
  function turn(d) { row.scrollTo({ left: (spot() + d) * span(), behavior: calm ? 'instant' : 'smooth' }); }
  function edges() {
    $('prev').disabled = row.scrollLeft < 8;
    $('next').disabled = row.scrollLeft > row.scrollWidth - span() - 8;
  }
  function loop(now) {
    if (!box.open) return;
    for (const cv of shown) if (!calm || !cv.dataset.done) { paint(cv, +cv.dataset.i, calm ? 3 : now / 1000); cv.dataset.done = 1; }
    requestAnimationFrame(loop);
  }
  function open() {
    if (!built) build();
    box.showModal();
    row.scrollLeft = 0;
    edges();
    $('next').focus();
    requestAnimationFrame(loop);
  }
  $('prev').addEventListener('click', () => turn(-1));
  $('next').addEventListener('click', () => turn(1));
  $('shut').addEventListener('click', () => box.close());
  row.addEventListener('scroll', edges, { passive: true });
  box.addEventListener('keydown', e => {
    if (!$('zoom').hidden && e.key.startsWith('Arrow')) return e.preventDefault();
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); turn(e.key === 'ArrowRight' ? 1 : -1); }
    else if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End'].includes(e.key)) e.preventDefault();
  });
  // keep the flowers behind from scrolling
  box.addEventListener('wheel', e => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) e.preventDefault(); }, { passive: false });
  return { open, isOpen: () => box.open };
})();
