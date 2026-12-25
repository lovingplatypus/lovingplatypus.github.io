{
  const $ = id => document.getElementById(id);
  const cv = $('scene'), g = cv.getContext('2d');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const LAST = FLOWERS.length - 1;

  $('greeting').textContent = MESSAGE.greeting.join(' ');
  for (const k of ['to', 'note', 'from']) $(k).textContent = MESSAGE[k];

  let W = 0, H = 0, dpr = 1, step = 1, first = 0, finaleStart = 0, finaleLen = 1, targets = [], tSize = 8;

  // Flowers are built when first needed; the rest are prepared between frames.
  const models = [];
  const model = i => models[i] || (models[i] = FLOWERS[i].build());
  function prepare(i = 0) {
    if (i > LAST) return;
    model(i);
    setTimeout(prepare, 60, i + 1);
  }

  /* ---------- layout ---------- */
  function layout() {
    const keep = W ? scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight) : 0;
    W = document.documentElement.clientWidth;
    H = cv.clientHeight;
    dpr = Math.min(2, devicePixelRatio || 1);
    cv.width = W * dpr;
    cv.height = H * dpr;

    // each flower gets a stretch of scrolling to arrive, open, turn and leave
    step = H * 1.1;
    first = H * 0.8;
    finaleStart = first + step * (LAST - 0.1);
    finaleLen = Math.max(H * 4, 3000);
    $('track').style.height = finaleStart + finaleLen + innerHeight + 'px';
    Ascii.setup(W, H, clamp(Math.min(W, H) / 112, 5, 9.5), dpr);
    layoutMessage();
    if (keep) scrollTo(0, keep * (document.documentElement.scrollHeight - innerHeight));
    if (boom) { assign(); }
  }

  // Find the spots where snowflakes must land to spell the greeting.
  function layoutMessage() {
    const c = document.createElement('canvas'), m = c.getContext('2d', { willReadFrequently: true });
    const lines = MESSAGE.greeting, face = '"Berkshire Swash", Georgia, serif';
    m.font = `100px ${face}`;
    const wide = Math.max(...lines.map(l => m.measureText(l).width)) / 100;
    const fs = Math.min((W - 36) / wide, 190, (innerHeight * 0.27) / lines.length);
    tSize = clamp(fs / 15, 4.2, 9.5);
    const cw = tSize * 0.62, rh = tSize * 0.72;
    c.width = W;
    c.height = Math.ceil(fs * lines.length * 1.1 + 20);
    m.font = `${fs}px ${face}`;
    m.textAlign = 'center';
    m.fillStyle = '#fff';
    lines.forEach((l, i) => m.fillText(l, W / 2, fs * (0.85 + i * 0.98)));
    const d = m.getImageData(0, 0, c.width, c.height).data, top = innerHeight * 0.32 - fs * (lines.length * 0.98 + 0.22);
    targets = [];
    for (let y = rh / 2; y < c.height; y += rh) for (let x = cw / 2; x < W; x += cw)
      if (d[((y | 0) * c.width + (x | 0)) * 4 + 3] > 110) targets.push([x, y + top]);
  }

  /* ---------- snowflakes, built from characters on six arms ---------- */
  const glyphs = new Map();
  function glyph(c, color, size) {
    const key = c + color + size;
    let s = glyphs.get(key);
    if (!s) {
      s = document.createElement('canvas');
      s.width = s.height = Math.ceil(size * dpr * 1.3);
      const q = s.getContext('2d');
      q.font = `700 ${size * dpr}px ${FONT}`;
      q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillStyle = color;
      q.fillText(c, s.width / 2, s.width * (c === '*' ? 0.62 : 0.52));
      glyphs.set(key, s);
    }
    return s;
  }
  const ARMS = ['-<-*', '=-<+', '--*<o', '·-=<<', '-o-<*', '+-<-<'];
  let flakes = [];
  function buildFlakes() {
    flakes = ARMS.map(arm => {
      const s = document.createElement('canvas'), q = s.getContext('2d');
      s.width = s.height = 128;
      q.translate(64, 64);
      q.font = `700 22px ${FONT}`;
      q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillStyle = '#ffffff';
      for (let a = 0; a < 6; a++) {
        q.save();
        q.rotate((a / 6) * TAU + Math.PI / 6);
        [...arm].forEach((c, i) => q.fillText(c, 10 + i * (44 / arm.length), 1));
        q.restore();
      }
      return s;
    });
  }

  /* ---------- the burst ---------- */
  let boom = 0, bits = [], sparks = [], cells = [], origin = [0, 0];
  const rand = (a, b) => a + Math.random() * (b - a);

  function assign() { // give the first flakes a place in the greeting
    bits.forEach((b, i) => { b.t = targets[i]; });
    for (let i = bits.length; i < targets.length; i++) bits.push(newBit(targets[i][0], -20, null, targets[i]));
  }
  function newBit(x, y, s, t) {
    const dx = x - origin[0], dy = y - origin[1], a = Math.atan2(dy, dx) + rand(-0.3, 0.3);
    const v = (calm ? 0.25 : 1) * rand(0.35, 1) * Math.hypot(W, H) * 1.5, depth = Math.random();
    return {
      x, y, s, t, vx: Math.cos(a) * v - Math.sin(a) * v * 0.45, vy: Math.sin(a) * v + Math.cos(a) * v * 0.45,
      kind: Math.random() < 0.38 ? 'flake' : 'dot', f: (Math.random() * ARMS.length) | 0, size: mix(9, 38, depth ** 2.2),
      fall: mix(24, 80, depth), rot: rand(0, TAU), vr: rand(-0.7, 0.7), ph: rand(0, TAU), turn: rand(0.15, 0.6), wait: rand(1.1, 2),
      c: '**+*x*'[(Math.random() * 6) | 0],
    };
  }
  function explode(now) {
    drawBloom();
    boom = now;
    const snow = W < 600 ? 130 : 260, all = cells.sort(() => Math.random() - 0.5);
    if (!all.length) all.push({ x: origin[0], y: origin[1], s: null });
    bits = [];
    const total = Math.max(targets.length + snow, Math.min(all.length, targets.length + snow + 500));
    for (let i = 0; i < total; i++) {
      const c = all[i % all.length], b = newBit(c.x, c.y, c.s, targets[i]);
      b.brief = i >= targets.length + snow; // extra sparkle that melts away
      bits.push(b);
    }
    sparks = [];
  }
  function drawBits(now, dt) {
    const T = (now - boom) / 1000, drag = Math.exp(-dt * 2.7);
    const letter = T > 2 ? $('note').getBoundingClientRect() : null;
    bits = bits.filter(b => !b.brief || T < 1.5 + b.turn);
    for (const b of bits) {
      const landing = b.t && T > b.wait;
      if (landing) {
        const k = 1 - Math.exp(-dt * mix(2, 8, clamp(T - b.wait)));
        b.x += (b.t[0] - b.x) * k;
        b.y += (b.t[1] - b.y) * k;
        b.vx = b.vy = 0;
      } else {
        b.vx *= drag; b.vy *= drag;
        const settle = clamp((T - 0.5) / 1.2);
        b.x += (b.vx + (calm ? 0 : Math.sin(now / 1400 + b.ph) * 16 * settle)) * dt;
        b.y += (b.vy + b.fall * settle) * dt;
        if (T > 1.2 && !b.t) {
          if (b.y > H + 30) { b.y = -30; b.x = rand(0, W); }
          if (b.y < -60) b.y = rand(-50, -20);
          if (b.x < -40) b.x = W + 30; else if (b.x > W + 40) b.x = -30;
        }
      }
      b.rot += b.vr * dt;
      const melt = clamp((T - b.turn) / 0.35); // petal character turns into snow
      if (b.s && melt < 1) {
        g.globalAlpha = 1 - melt;
        g.drawImage(b.s, b.x - b.s.width / dpr / 2, b.y - b.s.height / dpr / 2, b.s.width / dpr, b.s.height / dpr);
      }
      if (melt <= 0) continue;
      if (b.t) {
        const near = landing ? clamp((T - b.wait) / 0.9) : 0, tw = calm ? 1 : 0.86 + 0.14 * Math.sin(now / 420 + b.ph);
        const size = mix(b.kind === 'flake' ? b.size : 11, tSize * 1.55, near);
        g.globalAlpha = melt * tw;
        if (near < 0.6 && b.kind === 'flake') turned(flakes[b.f], b.x, b.y, size, b.rot);
        else { const s = glyph(b.c, '#ffffff', 16), q = size * 1.3; g.drawImage(s, b.x - q / 2, b.y - q / 2, q, q); }
      } else {
        // fade out behind the letter so it stays easy to read
        const edge = letter ? Math.max(letter.left - b.x, b.x - letter.right, letter.top - b.y, b.y - letter.bottom) : 99;
        g.globalAlpha = melt * mix(0.45, 0.95, b.size / 38) * (b.brief ? clamp(1.5 + b.turn - T) : 1) * mix(1, clamp(edge / 30, 0.1, 1), clamp((T - 2) / 0.9));
        if (b.kind === 'flake') turned(flakes[b.f], b.x, b.y, b.size, b.rot);
        else { const s = glyph(b.c === 'x' ? '.' : b.c, '#ffffff', 16); g.drawImage(s, b.x - 8, b.y - 8, 16, 16); }
      }
    }
    g.globalAlpha = 1;
  }
  function turned(s, x, y, size, a) {
    g.save();
    g.translate(x, y);
    g.rotate(a);
    g.drawImage(s, -size / 2, -size / 2, size, size);
    g.restore();
  }

  /* ---------- every frame ---------- */
  const air = Array.from({ length: 46 }, () => ({ x: Math.random(), y: Math.random(), d: rand(0.3, 1), ph: rand(0, TAU), c: '.+*'[(Math.random() * 3) | 0] }));
  let last = 0, lastY = 0, charge = 0, spin = 0, look = 0, px = 0;
  // the flowers turn a little towards the pointer
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') px = (e.clientX / W) * 2 - 1; }, { passive: true });

  function frame(now) {
    requestAnimationFrame(frame);
    if (Album.isOpen()) { last = now; return; } // the album covers everything
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016), y = scrollY, time = now / 1000;
    last = now;
    look += (px - look) * (1 - Math.exp(-dt * 4));
    const moved = y - lastY;
    lastY = y;
    const p = (y - finaleStart) / finaleLen;

    // sky
    const pos = clamp((y - first) / step, 0, LAST), i0 = Math.min(LAST - 1, pos | 0), ft = smooth((pos - i0 - 0.2) / 0.6);
    const SA = FLOWERS[i0].sky, SB = FLOWERS[i0 + 1].sky;
    const sky = g.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, blend(SA[0], SB[0], ft));
    sky.addColorStop(1, blend(SA[1], SB[1], ft));
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.fillStyle = sky;
    g.fillRect(0, 0, W, H);

    if (!boom) drawAir(time, dt, moved);
    if (p < 0.12) drawGarden(y, time);
    drawFinale(p, now, dt);

  }

  function drawAir(time, dt, moved) {
    for (const a of air) {
      a.y += (dt * 18 * a.d - moved * 0.35 * a.d) / H;
      if (!calm) a.x += (Math.sin(time * 0.6 + a.ph) * 8 * dt) / W;
      a.y = ((a.y % 1) + 1) % 1;
      const s = glyph(a.c, '#fff6ee', 18), q = 10 + a.d * 12;
      g.globalAlpha = 0.25 + a.d * 0.4;
      g.drawImage(s, a.x * W, a.y * H, q, q);
    }
    g.globalAlpha = 1;
  }

  // Flowers swing in on their stems from alternate sides, open, and draw back.
  function drawGarden(y, time) {
    const vh = innerHeight, wide = W > 820, R0 = Math.min(W * 0.41, vh * (wide ? 0.38 : 0.35));
    for (let i = 0; i < LAST; i++) {
      let u = ((y - first) / step - i) * 2;
      if (!i) u = Math.max(u, -0.8); // the first one peeks in on the opening screen
      if (Math.abs(u) > 1.9) continue;
      const f = model(i), side = i % 2 ? -1 : 1, R = R0 * f.size, far = Math.abs(u) ** 2.4;
      const roll = side * ((f.lean ?? 0.95) + 0.3 * far * Math.sign(-u) + (calm ? 0 : Math.sin(time * 0.6 + i) * 0.03));
      const x = W * (0.5 + side * (wide ? 0.07 : 0.02)) + side * far * (W * 0.3 + R0 * 0.45);
      Ascii.place(f, {
        x: x - Math.sin(roll) * f.y * R0, y: vh * 0.5 - vh * 0.13 * u - Math.cos(roll) * f.y * R0, R, roll, flip: f.flip,
        bloom: smooth((u + 1.1) / 1.05),
        spin: f.spin * u + (calm || !f.spin ? 0 : Math.sin(time * 0.35 + i) * 0.12),
        yaw: f.yaw * u * 0.8 + (calm ? 0 : Math.sin(time * 0.7 + i) * 0.1) + look * 0.35,
      });
    }
    Ascii.flush(g);
  }

  function drawFinale(p, now, dt) {
    if (boom && p < 0.7) { boom = 0; bits = []; charge = 0.45; $('card').classList.remove('on'); }
    if (p < -0.12) { charge = 0; return; }
    const vh = innerHeight, rise = 1 - (1 - clamp((p + 0.1) / 0.2)) ** 3;
    const from = LAST % 2 ? -1 : 1; // the last one comes from the side too, then straightens up
    origin = [W / 2 + from * (1 - rise) * W * 1.1, vh * 0.5];

    if (!boom) {
      // charge follows the scroll, but always takes a moment to wind up
      charge += clamp(clamp((p - 0.1) / 0.8) - charge, -dt * 0.9, dt * 0.34);
      spin += dt * (0.35 + charge ** 2.2 * (calm ? 1.2 : 25));
      const R = Math.min(W * 0.4, vh * 0.31) * (1 + charge ** 3 * 0.18), q = calm ? 0 : charge ** 5 * 7;
      const cx = origin[0] + rand(-q, q), cy = origin[1] + rand(-q, q);
      const halo = g.createRadialGradient(cx, cy, 0, cx, cy, R * 2.3);
      halo.addColorStop(0, `rgba(255,170,170,${0.1 + charge * 0.4})`);
      halo.addColorStop(1, 'rgba(255,170,170,0)');
      g.fillStyle = halo;
      g.fillRect(0, 0, W, H);

      const go = p > 0.88 && charge > 0.96;
      const f = model(LAST);
      Ascii.place(f, { x: cx, y: cy, R, bloom: smooth((p + 0.06) / 0.18), spin, roll: from * 0.95 * (1 - rise), tilt: mix(f.tilt, 1.25, charge) });
      cells = Ascii.flush(g, charge ** 4, cx, cy, R, go, [f.strips[0]]) || [];

      // first snowflakes fly off the petals
      if (!calm && charge > 0.4 && Math.random() < charge * 0.9) {
        const a = rand(0, TAU), v = mix(120, 620, charge);
        sparks.push({ x: cx + Math.cos(a) * R, y: cy + Math.sin(a) * R * 0.85, vx: (-Math.sin(a) + Math.cos(a) * 0.7) * v, vy: (Math.cos(a) + Math.sin(a) * 0.7) * v, l: 1, f: (Math.random() * ARMS.length) | 0, r: a });
      }
      sparks = sparks.filter(s => (s.l -= dt * 0.8) > 0);
      for (const s of sparks) {
        s.x += s.vx * dt; s.y += s.vy * dt; s.r += dt * 4;
        g.globalAlpha = s.l;
        turned(flakes[s.f], s.x, s.y, 20, s.r);
      }
      g.globalAlpha = 1;
      if (go) explode(now);
      return;
    }

    // Christmas red rushes out behind the snow
    const T = (now - boom) / 1000, reach = Math.hypot(W, H) * 0.75, wave = 1 - (1 - clamp(T / 0.9)) ** 3;
    const red = g.createRadialGradient(W / 2, vh * 0.5, 0, W / 2, vh * 0.5, reach);
    red.addColorStop(0, '#b01c3c');
    red.addColorStop(1, '#650c24');
    g.fillStyle = red;
    if (calm) { g.globalAlpha = clamp(T / 1.5); g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
    else {
      g.beginPath();
      g.arc(W / 2, vh * 0.5, wave * reach * 1.1, 0, TAU);
      g.fill();
      if (T < 0.7) { // one soft bloom of light, not a strobe
        const R = reach * (0.3 + wave * 0.5), fl = g.createRadialGradient(W / 2, vh * 0.5, 0, W / 2, vh * 0.5, R);
        fl.addColorStop(0, `rgba(255,240,232,${0.8 * (1 - T / 0.7)})`);
        fl.addColorStop(1, 'rgba(255,240,232,0)');
        g.fillStyle = fl;
        g.fillRect(0, 0, W, H);
      }
    }
    drawBits(now, dt);
    if (T > 2.9) $('card').classList.add('on');
  }

  // a little ranunculus for the list of things
  function drawBloom() {
    const c = $('bloom').getContext('2d');
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, 320, 320);
    const k = 320 / Math.min(W, 300);
    c.scale(k, k);
    Ascii.place({ ...model(LAST), stem: [] }, { x: 160 / k, y: 160 / k, R: 138 / k });
    Ascii.flush(c);
  }
  $('openAlbum').addEventListener('click', Album.open);
  $('again').addEventListener('click', () => scrollTo({ top: 0, behavior: 'instant' }));
  let timer;
  addEventListener('resize', () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      // phones resize when the address bar hides; only a real change needs a new layout
      if (document.documentElement.clientWidth !== W || Math.abs(cv.clientHeight - H) > 2) layout();
    }, 150);
  });

  // Wait for the lettering, but never for long.
  const fonts = Promise.all(['700 20px "Courier Prime"', '20px "Berkshire Swash"', '100px "Fleur De Leah"'].map(f => document.fonts.load(f)));
  Promise.race([fonts.catch(() => {}), new Promise(ok => setTimeout(ok, 2500))]).then(() => {
    buildFlakes();
    layout();
    requestAnimationFrame(frame);
    setTimeout(prepare, 100);
  });
}
