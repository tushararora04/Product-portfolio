// Shared behaviour for every page. Each block only runs if its element exists.
window.__app = true;

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;

/* Run a callback the first time an element scrolls into view. */
function onSeen(el, fn, threshold = 0.2) {
  const io = new IntersectionObserver((entries) => {
    if (entries.some((e) => e.isIntersecting)) {
      io.disconnect();
      fn();
    }
  }, { threshold });
  io.observe(el);
}

/* ---- Reveals, counters, charts ------------------------------------------ */
$$('[data-reveal]').forEach((el) => onSeen(el, () => el.classList.add('in'), 0.08));
$$('.funnel, .views').forEach((el) => onSeen(el, () => el.classList.add('in'), 0.25));

// The HTML already holds the final number; this only animates up to it.
$$('[data-count]').forEach((el) => {
  if (calm) return;
  const end = Number(el.dataset.count);
  const prefix = el.dataset.prefix || '';
  const suffix = el.dataset.suffix || '';
  const final = el.textContent;
  onSeen(el, () => {
    const start = performance.now();
    (function tick(now) {
      const t = Math.min(Math.max((now - start) / 1400, 0), 1);
      const value = Math.round(end * (1 - Math.pow(1 - t, 4)));
      el.textContent = t < 1 ? `${prefix}${value}${suffix}` : final;
      if (t < 1) requestAnimationFrame(tick);
    })(start);
  }, 0.5);
});

/* ---- storeOS waitlist: 60 brands, about 30 brought in by Tushar --------- */
$$('.waitlist').forEach((grid) => {
  for (let i = 0; i < 60; i++) {
    const dot = document.createElement('i');
    if (i < 30) dot.className = 'mine';
    dot.style.transitionDelay = `${i * 18}ms`;
    grid.appendChild(dot);
  }
  onSeen(grid, () => grid.classList.add('on'), 0.35);
});

/* ---- Scroll progress ---------------------------------------------------- */
const bar = $('.progress');
if (bar) {
  const update = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
  };
  addEventListener('scroll', update, { passive: true });
  addEventListener('resize', update);
  update();
}

/* ---- Cursor halo and card tilt (mouse only) ----------------------------- */
if (fine && !calm) {
  const halo = document.createElement('div');
  halo.className = 'halo';
  halo.setAttribute('aria-hidden', 'true');
  document.body.appendChild(halo);
  let x = 0, y = 0, hx = 0, hy = 0, running = false;
  const follow = () => {
    hx += (x - hx) * 0.2;
    hy += (y - hy) * 0.2;
    halo.style.translate = `${hx}px ${hy}px`;
    running = Math.abs(x - hx) + Math.abs(y - hy) > 0.2;
    if (running) requestAnimationFrame(follow);
  };
  addEventListener('pointermove', (e) => {
    x = e.clientX;
    y = e.clientY;
    halo.classList.add('show');
    halo.classList.toggle('big', !!e.target.closest?.('a, button, .pit'));
    if (!running) { running = true; requestAnimationFrame(follow); }
  }, { passive: true });
  document.documentElement.addEventListener('mouseleave', () => halo.classList.remove('show'));

  $$('[data-tilt]').forEach((el) => {
    const power = Number(el.dataset.tilt) || 5;
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      el.style.transform = `perspective(900px) rotateX(${-py * power}deg) rotateY(${px * power}deg)`;
    });
    el.addEventListener('pointerleave', () => { el.style.transform = ''; });
  });
}

/* ---- Copy email --------------------------------------------------------- */
$$('[data-copy]').forEach((btn) => {
  const label = btn.textContent;
  btn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(btn.dataset.copy);
      btn.textContent = 'Copied ✓';
    } catch {
      btn.textContent = btn.dataset.copy;
    }
    setTimeout(() => { btn.textContent = label; }, 2200);
  });
});

/* ---- Hero particle field: noise that assembles into each venture -------- */
const field = $('#field');
if (field) initField(field).catch((err) => console.warn('Particle field disabled:', err));

async function initField(root) {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Canvas text needs the web fonts first; give up waiting after 2.5s.
  await Promise.race([
    Promise.all([
      document.fonts.load('900 60px Unbounded'),
      document.fonts.load('800 60px "Bricolage Grotesque"'),
      document.fonts.load('600 51px Geist'),
      document.fonts.load('italic 57px "Instrument Serif"'),
    ]),
    new Promise((done) => setTimeout(done, 2500)),
  ]);

  const CREAM = '#efe0c8';
  const gradient = (c, x0, y0, x1, y1) => {
    const g = c.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, '#ffd27a');
    g.addColorStop(0.55, '#ff9a4d');
    g.addColorStop(1, '#e8622f');
    return g;
  };
  const circle = (c, x, y, r, fill) => {
    c.fillStyle = fill;
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fill();
  };

  const shapes = {
    signal(c, w, h) {
      const s = Math.min(w, h) / 82;
      c.save();
      c.translate(w / 2, h * 0.4);
      c.scale(s, s);
      c.translate(-34.7, -28.5);
      c.lineCap = 'round';
      c.strokeStyle = CREAM;
      c.lineWidth = 5.5;
      c.beginPath(); c.moveTo(28, 36); c.lineTo(46, 16); c.stroke();
      circle(c, 22, 42, 14, '#ff7a1a');
      circle(c, 18, 45, 5, CREAM);
      c.strokeStyle = '#ff7a1a';
      c.lineWidth = 4.5;
      c.stroke(new Path2D('M48.4 9.4A7 7 0 0 1 52.6 18.4M50.8 2.8A14 14 0 0 1 59.2 20.8'));
      c.restore();
      c.fillStyle = CREAM;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.font = `900 ${w * 0.15}px Unbounded, sans-serif`;
      c.fillText('signal', w / 2, h * 0.86, w * 0.9);
    },
    storeos(c, w, h) {
      const s = (w * 0.94) / 262;
      c.save();
      c.translate(w / 2, h / 2);
      c.scale(s, s);
      c.translate(-137, -60);
      c.lineJoin = 'round';
      c.strokeStyle = gradient(c, 10, 22, 264, 98);
      c.lineWidth = 4;
      c.stroke(new Path2D('M10 60 L42 22 H242 Q264 22 264 44 V76 Q264 98 242 98 H42 Z'));
      circle(c, 42, 60, 9, '#ff9a4d');
      c.textBaseline = 'alphabetic';
      c.font = '600 51px Geist, sans-serif';
      c.letterSpacing = '-2px';
      c.fillStyle = '#f6f0e6';
      c.fillText('store', 66, 78);
      const width = c.measureText('store').width;
      c.font = 'italic 62px "Instrument Serif", serif';
      c.letterSpacing = '0px';
      c.fillStyle = gradient(c, 66 + width, 30, 250, 90);
      c.fillText('OS', 66 + width + 2, 78);
      c.restore();
    },
    me(c, w, h) {
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.font = `800 ${w * 0.56}px "Bricolage Grotesque", sans-serif`;
      c.fillStyle = '#d7ff3e';
      c.fillText('TA', w / 2, h * 0.53, w * 0.84);
      c.font = `800 ${w * 0.22}px "Bricolage Grotesque", sans-serif`;
      c.fillStyle = '#ff6a2b';
      c.fillText('✳', w * 0.84, h * 0.2);
    },
  };

  const COUNT = innerWidth < 700 ? 1500 : 2800;
  let width = 0, height = 0, targets = {}, mode = 'signal';

  function sample(draw) {
    const off = document.createElement('canvas');
    off.width = width;
    off.height = height;
    const c = off.getContext('2d', { willReadFrequently: true });
    draw(c, width, height);
    const data = c.getImageData(0, 0, width, height).data;
    let filled = 0;
    for (let i = 3; i < data.length; i += 4) if (data[i] > 140) filled++;
    const step = Math.max(2.4, Math.sqrt(filled / COUNT));
    const points = [];
    for (let y = 0; y < height; y += step) {
      for (let x = 0; x < width; x += step) {
        const i = (Math.floor(y) * width + Math.floor(x)) * 4;
        if (data[i + 3] > 140) {
          const q = (v) => Math.min(255, Math.round(v / 12) * 12);
          points.push({ x, y, c: `rgb(${q(data[i])},${q(data[i + 1])},${q(data[i + 2])})` });
        }
      }
    }
    // Shuffle so particles cross paths on every change.
    for (let i = points.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [points[i], points[j]] = [points[j], points[i]];
    }
    return points;
  }

  const particles = Array.from({ length: COUNT }, () => ({
    x: 0, y: 0, vx: 0, vy: 0,
    nx: Math.random(), ny: Math.random(), // resting place when unused
    seed: Math.random() * Math.PI * 2,
    k: 0.012 + Math.random() * 0.022,
    size: 1.5 + Math.random() * 1.4,
  }));

  function resize() {
    const r = root.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const first = !width;
    width = Math.round(r.width);
    height = Math.round(r.height);
    const dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    targets = Object.fromEntries(Object.entries(shapes).map(([k, draw]) => [k, sample(draw)]));
    if (first) particles.forEach((p) => { p.x = p.nx * width; p.y = p.ny * height; });
  }

  const mouse = { x: -999, y: -999 };
  const track = (e) => {
    const r = canvas.getBoundingClientRect();
    mouse.x = e.clientX - r.left;
    mouse.y = e.clientY - r.top;
  };
  root.addEventListener('pointermove', track);
  root.addEventListener('pointerdown', track);
  root.addEventListener('pointerleave', () => { mouse.x = mouse.y = -999; });
  root.addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse') mouse.x = mouse.y = -999; });

  function frame(time) {
    const points = targets[mode] || [];
    ctx.clearRect(0, 0, width, height);
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      const t = mode === 'noise' ? null : points[i];
      const tx = t ? t.x + Math.sin(time / 700 + p.seed) * 0.9 : p.nx * width + Math.sin(time / 1900 + p.seed) * 26;
      const ty = t ? t.y + Math.cos(time / 800 + p.seed) * 0.9 : p.ny * height + Math.cos(time / 2300 + p.seed) * 26;
      if (calm) {
        p.x = tx; p.y = ty;
      } else {
        p.vx = (p.vx + (tx - p.x) * p.k) * 0.84;
        p.vy = (p.vy + (ty - p.y) * p.k) * 0.84;
        const dx = p.x - mouse.x, dy = p.y - mouse.y, d2 = dx * dx + dy * dy;
        if (d2 < 6400 && d2 > 0.01) {
          const d = Math.sqrt(d2), push = (1 - d / 80) * 7;
          p.vx += (dx / d) * push;
          p.vy += (dy / d) * push;
        }
        p.x += p.vx; p.y += p.vy;
      }
      ctx.globalAlpha = t ? 1 : mode === 'noise' ? 0.6 : 0.16;
      ctx.fillStyle = t ? t.c : '#f3efe6';
      const size = t ? p.size + 0.5 : p.size;
      ctx.fillRect(p.x, p.y, size, size);
    }
  }

  const buttons = $$('[data-mode]');
  const setMode = (next) => {
    mode = next;
    buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mode === next)));
    root.setAttribute('aria-label', `Particles forming: ${next}`);
    if (calm) frame(0);
  };

  let auto = !calm;
  buttons.forEach((b) => b.addEventListener('click', () => { auto = false; setMode(b.dataset.mode); }));

  resize();
  root.appendChild(canvas);
  root.classList.add('ready');
  setMode('signal');

  let timer;
  new ResizeObserver(() => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      if (Math.round(root.getBoundingClientRect().width) !== width) { resize(); if (calm) frame(0); }
    }, 150);
  }).observe(root);

  if (calm) { frame(0); return; }

  const cycle = ['signal', 'storeos', 'me'];
  setInterval(() => {
    if (auto && !document.hidden) setMode(cycle[(cycle.indexOf(mode) + 1) % cycle.length]);
  }, 4600);

  let visible = true, raf = 0;
  const loop = (time) => { frame(time); raf = visible ? requestAnimationFrame(loop) : 0; };
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible && !raf) raf = requestAnimationFrame(loop);
  }).observe(root);
}

/* ---- Toolbox: throwable stickers (mouse only; a wrapped list otherwise) - */
const pit = $('#pit');
if (pit && fine && !calm) onSeen(pit, () => initPit(pit).catch((err) => console.warn('Sticker physics disabled:', err)), 0.15);

async function initPit(root) {
  const mod = await import('https://cdn.jsdelivr.net/npm/matter-js@0.20.0/+esm');
  const { Engine, Runner, Bodies, Body, Composite, Events, Mouse, MouseConstraint } = mod.default || mod;

  const items = $$('.sticker', root).map((el) => ({ el, w: el.offsetWidth, h: el.offsetHeight }));
  root.classList.add('physics');
  let W = root.clientWidth;
  const H = root.clientHeight;
  const engine = Engine.create();

  const wall = (x, y, w, h) => Bodies.rectangle(x, y, w, h, { isStatic: true });
  const floor = wall(W / 2, H + 50, W * 3, 100);
  const left = wall(-50, -H, 100, H * 6);
  const right = wall(W + 50, -H, 100, H * 6);

  items.forEach((item, i) => {
    const x = item.w / 2 + Math.random() * Math.max(1, W - item.w);
    item.body = Bodies.rectangle(x, -60 - i * 46, item.w, item.h, {
      chamfer: { radius: item.h / 2 - 1 }, restitution: 0.4, friction: 0.35,
    });
    Body.setAngle(item.body, (Math.random() - 0.5) * 0.8);
  });

  const mouse = Mouse.create(root);
  // Matter captures the wheel by default, which would trap page scrolling.
  mouse.element.removeEventListener('wheel', mouse.mousewheel);
  const grab = MouseConstraint.create(engine, { mouse, constraint: { stiffness: 0.15 } });
  Composite.add(engine.world, [floor, left, right, grab, ...items.map((i) => i.body)]);
  root.addEventListener('mouseleave', () => { grab.body = null; mouse.button = -1; grab.constraint.bodyB = null; });

  const paint = () => items.forEach(({ el, body, w, h }) => {
    if (body.position.y > H + 200 || body.position.x < -200 || body.position.x > W + 200) {
      Body.setPosition(body, { x: W / 2, y: 40 });
      Body.setVelocity(body, { x: 0, y: 0 });
    }
    el.style.transform = `translate(${body.position.x - w / 2}px, ${body.position.y - h / 2}px) rotate(${body.angle}rad)`;
  });
  Events.on(engine, 'afterUpdate', paint);
  paint();

  const runner = Runner.create();
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting) Runner.run(runner, engine);
    else Runner.stop(runner);
  }).observe(root);

  addEventListener('resize', () => {
    W = root.clientWidth;
    Body.setPosition(floor, { x: W / 2, y: H + 50 });
    Body.setPosition(right, { x: W + 50, y: -H });
  });
}

/* ---- Voice UPI concept demo (no microphone, nothing sent) --------------- */
const upi = $('#upi-demo');
if (upi) {
  const steps = $$('[data-step]', upi);
  let timers = [];
  const show = (name) => steps.forEach((s) => { s.hidden = s.dataset.step !== name; });
  const clear = () => { timers.forEach(clearTimeout); timers = []; };
  upi.addEventListener('click', (e) => {
    const action = e.target.closest('[data-action]')?.dataset.action;
    if (!action) return;
    clear();
    if (action === 'speak') {
      show('listen');
      timers.push(setTimeout(() => show('heard'), 1900));
      timers.push(setTimeout(() => show('confirm'), 3900));
    } else if (action === 'approve') {
      show('done');
    } else {
      show('idle');
    }
  });
}

/* ---- Mood to Meal concept demo: a rule-based lookup --------------------- */
const mood = $('#mood-demo');
if (mood) {
  const rules = {
    comfort: [['Dal khichdi with ghee', 'warm · easy'], ['Rajma chawal', 'filling · familiar'], ['Butter paneer and naan', 'rich · classic']],
    light: [['Idli sambar', 'steamed · gentle'], ['Grilled paneer salad', 'fresh · protein'], ['Curd rice', 'cool · simple']],
    spicy: [['Chilli paneer', 'hot · indo-chinese'], ['Laal maas', 'fiery · Rajasthani'], ['Schezwan noodles', 'bold · quick']],
    celebrate: [['Hyderabadi biryani', 'shareable · festive'], ['Wood-fired pizza', 'group · crowd-pleaser'], ['Gulab jamun sundae', 'sweet · treat']],
  };
  const list = $('.picks', mood);
  const hint = $('.hint', mood);
  mood.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-mood]');
    if (!btn) return;
    $$('[data-mood]', mood).forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
    hint.hidden = true;
    list.replaceChildren(...rules[btn.dataset.mood].map(([dish, why], i) => {
      const li = document.createElement('li');
      li.style.setProperty('--i', i);
      const name = document.createElement('span');
      const note = document.createElement('small');
      name.textContent = dish;
      note.textContent = why;
      li.append(name, note);
      return li;
    }));
  });
}
