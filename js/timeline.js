/* MIDORI timeline (slides 5 and 6): one drawing, one moving camera.
   Slide 5: three lines run into the instrument tray (dataset collection). The camera goes into the open catalog on the
            middle line (tool classes), on into the tray, shows the labelling clip, then the external datasets.
   Slide 6: the camera comes out again, the lines split, the middle one runs through the models,
            they join again and the camera goes into the evaluation grid.
   TO EDIT: names, model types, colours and results are all in DATA. */
(() => {
  'use strict';
  const DATA = {
    members: { top: 'Jeewantha', middle: 'Desan', bottom: 'Dilshan' },
    /* text shown on the two other lines after the split; empty = only the name */
    after: { top: '', bottom: '' },
    dates: { classes: '1 December', dataset: '4 to 14 December', evaluation: '23 December' },
    /* the five colours are those of stains and antiseptics: methylene blue, acriflavine, gentian violet, eosin, iodine */
    types: {
      seg: { name: 'Segmentation', color: '#9FE3F9' },
      det: { name: 'Detection', color: '#F7D678' },
      map: { name: 'Heat map', color: '#9988CB' },
      spa: { name: 'Spatial reasoning', color: '#EEA5B4' },
      exa: { name: 'Example based', color: '#DB7B29' }
    },
    /* the words on the bridge to the sake brewery (last press of slide 6) */
    bridge: ['A camera that looks', 'A sensor that listens'],
    tools: ['Tweezers', 'Probes', 'Tongue depressors', 'Ring-handled forceps'],
    photos: [42, 54, 48, 6],   /* test photos per tool */
    /* exact = share of test photos (in %) with exactly the right count, one value per tool above; null = not run.
       YOLO11 is the best of its three versions, DINOv2 the best of its two. Keep models of one type next to each other. */
    models: [
      { name: 'SAM 3', type: 'seg', exact: [86, 89, 88, 0] },
      { name: 'RF-DETR', type: 'det', exact: [69, 80, 88, 0] },
      { name: 'YOLO11', type: 'det', exact: [43, 56, 73, 0] },
      { name: 'DINOv2', type: 'map', exact: [57, 65, 52, 17] },
      { name: 'CoLSR', type: 'spa', exact: [24, 24, 44, 33] },
      { name: 'CoDi', type: 'exa', exact: [43, 22, 29, null] },
      { name: 'GeCo2', type: 'exa', exact: [17, 20, 38, 0] }
    ],
    leaders: ['SAM 3', 'RF-DETR']
  };

  const NS = 'http://www.w3.org/2000/svg';
  const stageBox = document.getElementById('tl-stage'), world = document.getElementById('tl-world');
  if (!world) return;
  const svg = document.getElementById('tl-svg'), chart = document.getElementById('ev-chart');
  const cv = document.getElementById('tl-threads'), ctx = cv.getContext('2d');
  const CREAM = '#F5F5F3', MUTED = '#BFD6D1', DEEP = '#06322F';
  const el = (tag, attrs = {}, parent = svg, text) => {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (text != null) e.textContent = text;
    parent.appendChild(e); return e;
  };
  /* every word gets a thin dark edge, so threads or the room behind it never touch the letters */
  const label = (x, y, text, size, o = {}, parent = svg) => el('text', {
    x, y, 'font-size': size, 'font-weight': o.w || 700, fill: o.fill || CREAM, 'text-anchor': o.a || 'start', 'letter-spacing': o.ls || '-.01em',
    stroke: DEEP, 'stroke-opacity': .7, 'stroke-width': size > 60 ? 0 : size * .16, 'stroke-linejoin': 'round', 'paint-order': 'stroke'
  }, parent, text);

  /* ---------- places in the drawing ---------- */
  const BOOK = { x: 690, y: 540, w: 230 }, TRAY = { x: 1380, y: 540, w: 326 }, EVAL = { x: 3100, y: 540, w: 300 };
  const VIEW = {
    lines: { x: 960, y: 540, s: 1 },
    book: { x: BOOK.x, y: BOOK.y, s: 1920 / BOOK.w },
    tray: { x: TRAY.x, y: TRAY.y, s: 1920 / TRAY.w },
    models: { x: 2212, y: 540, s: .88 },
    grid: { x: EVAL.x, y: EVAL.y, s: 1920 / EVAL.w },
    bridge: { x: 4330, y: 540, s: 1 }
  };
  const best = m => Math.max(...m.exact.filter(v => v != null));

  /* ---------- camera and phases (js/world.js) ---------- */
  const glide = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  const back = t => 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2);
  let full = 1920;
  const W = makeWorld({ stageBox, world, room: 'room', views: VIEW, phases: 11, onLook: (v, moving) => draw(v, moving), onSize: w => { full = w; } });
  const { clamp, phases, tween, fade, fadeOut, camera } = W;
  const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };

  /* ---------- threads: every line is a bundle of fine threads, drawn on a canvas under the words ---------- */
  let seed = 20261224;
  const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const between2 = (a, b) => a + (b - a) * rnd();
  const mix = (a, b, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.substr(i, 2), 16) * (1 - k) + parseInt(b.substr(i, 2), 16) * k).toString(16).padStart(2, '0')).join('');
  const ramp = c => [mix(c, '#FFFFFF', .38), c, mix(c, '#0A4F4A', .22), mix(c, '#FFFFFF', .16), c, mix(c, '#0A4F4A', .4)];
  const IVORY = ['#FFF9EC', '#F1E6CF', '#DCCFB2', '#FFF4DC', '#C9C3A9', '#F7F1E4'];
  const SAGE = ['#B9DACF', '#93BDB2', '#D3E8E0', '#7FACA1', '#A7CFC3'], STEEL = ['#B4D0DA', '#8FB2C0', '#CFE2E9', '#7A9FAE', '#A3C4D1'];

  /* a soft curve through points (x always grows) */
  function curve(pts) {
    const n = pts.length, d = [], m = [];
    for (let i = 0; i < n - 1; i++) d.push((pts[i + 1][1] - pts[i][1]) / (pts[i + 1][0] - pts[i][0]));
    for (let i = 0; i < n; i++) m.push(i === 0 || i === n - 1 || d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]));
    return x => {
      let i = 0; while (i < n - 2 && x > pts[i + 1][0]) i++;
      const h = pts[i + 1][0] - pts[i][0], t = clamp((x - pts[i][0]) / h), a = t * t, b = a * t;
      return (2 * b - 3 * a + 1) * pts[i][1] + (b - 2 * a + t) * h * m[i] + (3 * a - 2 * b) * pts[i + 1][1] + (b - a) * h * m[i + 1];
    };
  }
  /* points along a centre line, moved sideways by off(x) */
  function trace(x0, x1, step, cy, off) {
    const n = Math.max(2, Math.ceil((x1 - x0) / step) + 1), p = new Float32Array(n * 2), L = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const x = x0 + (x1 - x0) * i / (n - 1), s = (cy(x + 1) - cy(x - 1)) / 2, q = Math.hypot(1, s), o = off ? off(x) : 0;
      p[2 * i] = x - s / q * o; p[2 * i + 1] = cy(x) + o / q;
      if (i) L[i] = L[i - 1] + Math.hypot(p[2 * i] - p[2 * i - 2], p[2 * i + 1] - p[2 * i - 1]);
    }
    return { p, L, n, path: null };
  }
  const bundles = [];
  let veil = 1, others = 1;   /* others: the lines that are not mine fade out on the bridge */
  /* o.lines: [{ line, color, w, a, d }], o.core: centre line, o.wide: width of the bundle, o.extras: small things that grow on it */
  function bundle(p, at, dur, o) {
    const b = Object.assign({ k: 0, p, extras: [], needle: 1 }, o);
    const all = o.lines.map(s => s.line).concat(b.core); b.x0 = Math.min(...all.map(l => l.p[0])); b.x1 = Math.max(...all.map(l => l.p[l.n * 2 - 2]));
    bundles.push(b); tween(p, at, dur, k => { b.k = k; }, glide);
    return b;
  }
  const LAG = .16;
  function stroke(ctx, line, k) {
    if (k >= 1) {
      if (!line.path) { line.path = new Path2D(); for (let i = 0; i < line.n; i++) line.path[i ? 'lineTo' : 'moveTo'](line.p[2 * i], line.p[2 * i + 1]); }
      ctx.stroke(line.path); return null;
    }
    const len = line.L[line.n - 1] * k; let i = 1;
    ctx.beginPath(); ctx.moveTo(line.p[0], line.p[1]);
    while (i < line.n - 1 && line.L[i] < len) { ctx.lineTo(line.p[2 * i], line.p[2 * i + 1]); i++; }
    const f = clamp((len - line.L[i - 1]) / (line.L[i] - line.L[i - 1])), ax = line.p[2 * i - 2], ay = line.p[2 * i - 1], bx = line.p[2 * i], by = line.p[2 * i + 1];
    const x = ax + (bx - ax) * f, y = ay + (by - ay) * f;
    ctx.lineTo(x, y); ctx.stroke();
    return { x, y, a: Math.atan2(by - ay, bx - ax) };
  }
  const NEEDLE = new Path2D('M12 0 C-8 -7 -44 -8 -60 -4 C-66 -2 -66 2 -60 4 C-44 8 -8 7 12 0Z M-57 0 L-42 -1.6 L-42 1.6Z');
  /* finished phases are kept as a picture while the camera stands still, so only the moving threads are drawn again */
  const still = document.createElement('canvas'), stillCtx = still.getContext('2d');
  let stillKey = '';
  function draw(v, moving) {
    const view = [v.x, v.y, v.s, full].join(), calm = !moving;
    const want = calm ? full : Math.round(full * .7);   /* a little coarser while the camera flies: nobody can see it, and it stays smooth */
    if (cv.width !== want) { cv.width = want; cv.height = Math.round(want * 9 / 16); }
    const box = 1920 / 2 / v.s, res = cv.width / 1920;
    const place = c => c.setTransform(res * v.s, 0, 0, res * v.s, res * (960 - v.x * v.s), res * (540 - v.y * v.s));
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.clearRect(0, 0, cv.width, cv.height);
    if (veil <= 0) return;
    const groups = phases.map((_, p) => bundles.filter(b => b.p === p && b.k > 0 && b.x1 > v.x - box - 80 && b.x0 < v.x + box + 80));
    let done = 0;
    if (calm) {
      while (done < phases.length && bundles.every(b => b.p !== done || b.k >= 1)) done++;
      const key = [view, veil, others, done].join();
      if (key !== stillKey) {
        still.width = cv.width; still.height = cv.height; place(stillCtx);
        for (let p = 0; p < done; p++) layer(stillCtx, groups[p]);
        stillKey = key;
      }
      ctx.drawImage(still, 0, 0);
    }
    place(ctx);
    for (let p = done; p < groups.length; p++) layer(ctx, groups[p]);
    ctx.globalAlpha = 1;
  }
  function layer(ctx, list) {
    ctx.lineCap = ctx.lineJoin = 'round';
    list.forEach(b => {   /* a dark bed under each bundle lifts it off the room */
      if (!b.wide) return;
      ctx.globalAlpha = .34 * veil * (b.mine ? 1 : others); ctx.strokeStyle = DEEP; ctx.lineWidth = b.wide + 16; ctx.lineCap = 'butt'; stroke(ctx, b.core, b.k);
    });
    ctx.lineCap = 'round';
    list.forEach(b => {
      let tip = null; const seen = veil * (b.mine ? 1 : others); if (seen <= 0) return;
      b.lines.forEach(s => {
        const k = clamp(b.k * (1 + LAG) - LAG * s.d); if (k <= 0) return;
        ctx.globalAlpha = s.a * seen; ctx.strokeStyle = s.color; ctx.lineWidth = s.w;
        const t = stroke(ctx, s.line, k); if (t && s.d === 0) tip = t;
      });
      b.extras.forEach(e => {
        const k = clamp((b.k - e.t * .9) / .1); if (k <= 0) return;
        ctx.strokeStyle = ctx.fillStyle = e.color; ctx.globalAlpha = e.a * seen;
        if (e.line) { ctx.lineWidth = e.w; stroke(ctx, e.line, k); }
        if (e.ties) { ctx.lineWidth = 2.2; e.ties.forEach(q => { ctx.beginPath(); ctx.moveTo(q[0], q[1]); ctx.quadraticCurveTo(q[2], q[3], q[0] + (q[4] - q[0]) * k, q[1] + (q[5] - q[1]) * k); ctx.stroke(); }); }
        if (e.r) { ctx.beginPath(); ctx.arc(e.x, e.y, e.r * (e.line ? clamp(k * 3 - 2) : k), 0, 7); ctx.fill(); }
      });
      if (tip && b.needle && b.k < .985) {
        ctx.save(); ctx.globalAlpha = seen; ctx.translate(tip.x, tip.y); ctx.rotate(tip.a); ctx.scale(b.needle, b.needle); ctx.fillStyle = CREAM; ctx.fill(NEEDLE, 'evenodd'); ctx.restore();
      }
    });
  }
  const at = (b, x) => clamp((x - b[0]) / (b[1] - b[0]));
  /* a thin side thread that leaves a line and ends in a dot */
  function sprig(x, y, dir, len, color, t, a = .6) {
    const bend = between2(.35, .8), n = 14, p = new Float32Array(n * 2), L = new Float32Array(n), curl = between2(.6, 1.6);
    for (let i = 0; i < n; i++) {
      const u = i / (n - 1); p[2 * i] = x + len * (u - .12 * Math.sin(u * Math.PI * curl)); p[2 * i + 1] = y + dir * len * bend * u * u;
      if (i) L[i] = L[i - 1] + Math.hypot(p[2 * i] - p[2 * i - 2], p[2 * i + 1] - p[2 * i - 1]);
    }
    return { line: { p, L, n, path: null }, x: p[2 * n - 2], y: p[2 * n - 1], r: between2(2.2, 4.6), w: 1.4, a, color, t: Math.min(.98, t) };
  }
  /* a knot: a few turns of thread around the bundle */
  function knot(x, cy, half, turns, color, t) {
    const ties = [];
    for (let i = 0; i < turns; i++) {
      const u = x + (i - (turns - 1) / 2) * 5, s = (cy(u + 1) - cy(u - 1)) / 2, q = Math.hypot(1, s), nx = -s / q, ny = 1 / q, y = cy(u);
      ties.push([u - nx * half - 2, y - ny * half, u + 5, y, u + nx * half + 2, y + ny * half]);
    }
    return { ties, a: .95, color, t: Math.min(.98, t) };
  }
  /* a loose bundle for one of the three people */
  function person(p, start, dur, pts, colors, o) {
    const cy = curve(pts), x0 = pts[0][0], x1 = pts[pts.length - 1][0], n = o.n, lines = [], extras = [];
    for (let i = 0; i < n; i++) {
      const lane = (i / (n - 1) - .5) * 2, f1 = between2(150, 330), f2 = between2(60, 120), a1 = between2(3, o.loose), a2 = between2(1, 3.2), q1 = rnd() * 7, q2 = rnd() * 7;
      const off = x => {
        const tight = Math.min(o.free0 ? 1 : smooth(x0, x0 + 190, x), o.free1 ? 1 : 1 - smooth(x1 - 190, x1, x));
        return lane * (o.slot + (o.wide / 2 - o.slot) * tight) + tight * (a1 * Math.sin(x / f1 * 6.283 + q1) + a2 * Math.sin(x / f2 * 6.283 + q2));
      };
      const mid = Math.abs(lane) < .12;
      lines.push({ line: trace(x0, x1, 12, cy, off), color: colors[i % colors.length], w: mid ? 3.4 : between2(1.2, 2.5), a: mid ? 1 : between2(.55, .95), d: i === Math.floor(n / 2) ? 0 : rnd() });
      if (rnd() < o.sprigs) for (let k = 0; k < 1; k++) {
        const x = between2(x0 + 40, x1 - 130); if ((o.skip || []).some(q => x > q[0] && x < q[1])) continue;
        const dir = rnd() < .5 ? -1 : 1; if (o.side && dir !== o.side) continue;
        extras.push(sprig(x, cy(x) + off(x), dir, between2(46, 110), colors[(i + k) % colors.length], at([x0, x1], x), between2(.3, .55)));
      }
    }
    (o.knots || []).forEach(x => extras.push(knot(x, cy, o.wide / 2 + 1, 4, colors[2], at([x0, x1], x))));
    return bundle(p, start, dur, { lines, extras, core: trace(x0, x1, 14, cy), wide: o.wide });
  }

  const gNodes = el('g'), defs = el('defs');

  /* very faint threads far behind everything */
  {
    const lines = [];
    for (let i = 0; i < 9; i++) {
      const y = between2(-40, 1120), a1 = between2(30, 120), a2 = between2(10, 34), f1 = between2(900, 1900), f2 = between2(300, 620), q1 = rnd() * 7, q2 = rnd() * 7;
      lines.push({ line: trace(-120, 3700, 34, x => y + a1 * Math.sin(x / f1 * 6.283 + q1) + a2 * Math.sin(x / f2 * 6.283 + q2)), color: '#BFE3D8', w: between2(1, 2), a: between2(.05, .13), d: 0 });
    }
    bundle(0, 0, 10, { lines, core: trace(-120, 3700, 3700, () => 540), wide: 0, needle: 0 });
  }

  /* ---------- phase 0: three bundles into the tray, the middle one through the catalog ---------- */
  const rim = { x: TRAY.x - TRAY.w / 2 - 14, y: TRAY.y - TRAY.w * 9 / 32 - 14, w: TRAY.w + 28, h: TRAY.w * 9 / 16 + 28 };
  const rx = rim.x + rim.w, into = rim.x + 3;
  person(0, 250, 1500, [[-80, 236], [190, 222], [430, 272], [670, 268], [980, 446], [into, 488]], SAGE, { n: 7, wide: 26, slot: 11, loose: 7, sprigs: .3, free0: 1, skip: [[90, 520]], knots: [770] });
  person(0, 500, 1500, [[-80, 846], [190, 860], [430, 812], [670, 816], [980, 636], [into, 592]], STEEL, { n: 7, wide: 26, slot: 11, loose: 7, sprigs: .3, free0: 1, skip: [[90, 520]], knots: [770] });
  const page = { x: BOOK.x - BOOK.w / 2 - 8, y: BOOK.y - BOOK.w * 9 / 32 - 8, w: BOOK.w + 16, h: BOOK.w * 9 / 16 + 16 };
  person(0, 0, 900, [[-80, 540], [240, 526], [430, 552], [page.x + 2, 540]], IVORY, { n: 11, wide: 36, slot: 15, loose: 8, sprigs: .25, free0: 1, skip: [[90, 460]], knots: [500] });
  person(0, 900, 900, [[page.x + page.w - 2, 540], [930, 548], [1060, 538], [into, 540]], IVORY, { n: 11, wide: 36, slot: 15, loose: 8, sprigs: .2, knots: [1050] });

  /* the catalog lies open on the middle line */
  const plate = el('g', { fill: 'none', stroke: CREAM }, gNodes);
  el('rect', { x: page.x, y: page.y, width: page.w, height: page.h, rx: 10, 'stroke-width': 8, stroke: '#9CC7BD', 'stroke-opacity': .5, fill: DEEP, 'fill-opacity': .62 }, plate);
  el('rect', { x: page.x, y: page.y, width: page.w, height: page.h, rx: 10, 'stroke-width': 3 }, plate);
  [page.x, page.x + page.w].forEach(x => { for (let i = 0; i < 9; i++) el('circle', { cx: x, cy: 540 + (i - 4) * 5.2, r: 2.1, fill: CREAM, stroke: 'none' }, plate); });
  plate.style.transformBox = 'fill-box'; plate.style.transformOrigin = 'center';
  tween(0, 700, 600, k => { plate.style.opacity = clamp(k * 1.6); plate.style.transform = `scale(${.8 + .2 * k})`; }, back);
  const bookPanel = document.getElementById('book-panel');
  tween(0, 900, 450, k => { bookPanel.style.opacity = k; });
  const bookName = label(BOOK.x, page.y + page.h + 62, 'Tool classes', 42, { a: 'middle', w: 800 }), bookDate = label(BOOK.x, page.y + page.h + 102, DATA.dates.classes, 30, { a: 'middle', w: 500, fill: MUTED });
  fade(0, 1100, bookName); fade(0, 1200, bookDate);
  [['top', 178, 650], ['middle', 472, 400], ['bottom', 796, 900]].forEach(([m, y, t]) =>
    fade(0, t, label(150, y, DATA.members[m], 60, { w: m === 'middle' ? 800 : 600, fill: m === 'middle' ? CREAM : '#D5E6E1' }), 500));

  /* the tray: a perforated steel basket with two grips */
  const tray = el('g', { fill: 'none', stroke: CREAM }, gNodes);
  const mesh = el('pattern', { id: 'tl-mesh', width: 9, height: 9, patternUnits: 'userSpaceOnUse', x: rim.x + 5, y: rim.y + 5 }, defs); el('circle', { cx: 4.5, cy: 4.5, r: 1.5, fill: '#9CC7BD' }, mesh);
  [-1, 1].forEach(s => {
    const y = s < 0 ? rim.y : rim.y + rim.h, grip = (w, o, c, a) => el('path', { d: `M${TRAY.x - w} ${y} v${s * 13} q0 ${s * 14} 14 ${s * 14} h${2 * w - 28} q14 0 14 ${s * -14} v${s * -13}`, 'stroke-width': o, stroke: c, opacity: a }, tray);
    grip(62, 9, '#9CC7BD', .55); grip(62, 3.5, CREAM, 1); grip(48, 1.5, '#9CC7BD', .8);
    for (let i = -3; i <= 3; i++) el('path', { d: `M${TRAY.x + i * 9} ${y + s * 22} v${s * 10}`, 'stroke-width': 2, stroke: '#9CC7BD' }, tray);
  });
  el('rect', { x: rim.x, y: rim.y, width: rim.w, height: rim.h, rx: 24, 'stroke-width': 9, stroke: '#9CC7BD', 'stroke-opacity': .5, fill: DEEP, 'fill-opacity': .62 }, tray);
  const holes = el('rect', { x: rim.x + 8, y: rim.y + 8, width: rim.w - 16, height: rim.h - 16, rx: 12, fill: 'url(#tl-mesh)', stroke: 'none' }, tray);
  el('rect', { x: rim.x, y: rim.y, width: rim.w, height: rim.h, rx: 24, 'stroke-width': 3.5 }, tray);
  el('rect', { x: rim.x + 9, y: rim.y + 9, width: rim.w - 18, height: rim.h - 18, rx: 11, 'stroke-width': 1.5, stroke: '#9CC7BD' }, tray);
  [[1, 1], [-1, 1], [1, -1], [-1, -1]].forEach(([a, b]) => { const x = TRAY.x + a * (rim.w / 2 - 8), y = TRAY.y + b * (rim.h / 2 - 8); el('circle', { cx: x, cy: y, r: 3.6, fill: CREAM, stroke: DEEP, 'stroke-width': 1.2 }, tray); });
  [[488, 7], [540, 9], [592, 7]].forEach(([y, n]) => [rim.x, rx].forEach(x => { for (let i = 0; i < n; i++) el('circle', { cx: x, cy: y + (i - (n - 1) / 2) * 5.2, r: 2.1, fill: CREAM, stroke: 'none' }, tray); }));
  tray.style.transformBox = 'fill-box'; tray.style.transformOrigin = 'center';
  tween(0, 1450, 650, k => { tray.style.opacity = clamp(k * 1.6); tray.style.transform = `scale(${.8 + .2 * k})`; }, back);
  tween(2, 500, 900, k => { holes.style.opacity = .5 * (1 - k); }); tween(5, 700, 900, k => { holes.style.opacity = .5 * k; });
  const trayName = label(TRAY.x, rim.y + rim.h + 96, 'Dataset collection', 50, { a: 'middle', w: 800 });
  const trayDate = label(TRAY.x, rim.y + rim.h + 146, DATA.dates.dataset, 32, { a: 'middle', w: 500, fill: MUTED });
  fade(0, 1800, trayName); fade(0, 1950, trayDate);
  world.querySelectorAll('.set-photo').forEach((e, i) => tween(0, 1750 + i * 130, 480, k => {
    e.style.opacity = clamp(k * 1.5); e.style.transform = `translateY(${(1 - k) * -260}px)`;
  }));

  /* ---------- phase 1: into the catalog, its pages turn until tweezers and ring-handled forceps lie side by side ---------- */
  camera(1, 'book', 1900);
  W.clip(1, document.getElementById('book-clip'), 1500);
  world.querySelectorAll('.book-text').forEach((e, i) => fade(1, 1300 + i * 220, e, 500, 14));
  world.querySelectorAll('.book-late').forEach((e, i) => fade(1, 4600 + i * 250, e, 500, 14));

  /* ---------- phase 2: along the line into the tray ---------- */
  camera(2, 'tray', 2300, 1.15);
  const panelText = [...world.querySelectorAll('.set-text')];
  panelText.forEach((e, i) => fade(2, 1650 + i * 90, e, 500, 16));

  /* ---------- phase 3: the first photo opens into the annotation tool, phase 4: back, and the external datasets ----------
     PHOTO = where the photo lies in the clip (1440 x 900), SMALL = where it lies on the slide, BIG = the size of the open clip */
  {
    const tool = document.getElementById('lab-clip'), PHOTO = { x: 472.25, y: 118.23, w: 445.5, h: 594 }, SMALL = { x: 120, y: 222, w: 290 }, BIG = { x: 120, y: 222, s: 1264 / 1440 };
    const s0 = SMALL.w / PHOTO.w, others = [...world.querySelectorAll('.set-text,.set:not(:nth-of-type(1)) .set-photo')], points = world.querySelector('.kps'), first = world.querySelector('.set-photo');
    const open = k => {
      const s = s0 + (BIG.s - s0) * k, x = (SMALL.x - PHOTO.x * s0) * (1 - k) + BIG.x * k, y = (SMALL.y - PHOTO.y * s0) * (1 - k) + BIG.y * k, c = 1 - k;
      tool.style.transform = `translate(${x}px,${y}px) scale(${s})`;
      tool.style.clipPath = `inset(${PHOTO.y * c}px ${(1440 - PHOTO.x - PHOTO.w) * c}px ${(900 - PHOTO.y - PHOTO.h) * c}px ${PHOTO.x * c}px round ${14 * k}px)`;
    };
    const turn = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    others.forEach(e => fadeOut(3, 0, e, 450));
    tween(3, 0, 160, k => { tool.style.opacity = k; }); tween(3, 160, 1100, open, turn);
    W.clip(3, tool, 1150);
    tween(3, 160, 10, k => { first.style.visibility = k > .5 ? 'hidden' : ''; }); tween(4, 890, 10, k => { first.style.visibility = k > .5 ? '' : 'hidden'; });   /* the still photo must not show behind the moving clip */
    world.querySelectorAll('.lab-text').forEach((e, i) => fade(3, 900 + i * 160, e, 500, 14));
    world.querySelectorAll('.lab-text').forEach(e => fadeOut(4, 0, e, 300));
    tween(4, 0, 900, k => open(1 - k), turn); tween(4, 0, 10, k => { points.style.opacity = k; });
    tween(4, 900, 300, k => { tool.style.opacity = 1 - k; });
    others.forEach(e => fade(4, 700, e, 500));
    world.querySelectorAll('.set-ext').forEach((e, i) => fade(4, 1100 + i * 140, e, 500, 16));
  }

  /* ---------- the threads of the models: one thread keeps its place from the tray to the evaluation ---------- */
  const N = DATA.models.length, PER = 3, SPLIT = 1716, EYE = 2284, ENDX = 2660, EX = EVAL.x - EVAL.w / 2, EH = EVAL.w * 9 / 16, EY = EVAL.y - EH / 2;
  const rowY = i => 540 + (i - (N - 1) / 2) * 124, typeIds = Object.keys(DATA.types).filter(id => DATA.models.some(m => m.type === id));
  const rows = DATA.models.map((m, i) => ({ ...m, i, y: rowY(i), color: DATA.types[m.type].color }));
  rows.forEach(r => {
    const mine = rows.filter(q => q.type === r.type); r.ty = mine.reduce((a, q) => a + q.y, 0) / mine.length; r.at = typeIds.indexOf(r.type) * 90; r.slot = mine.indexOf(r) - (mine.length - 1) / 2; r.shades = ramp(r.color);
  });
  const wide = 38, RAD = 34, slotsOut = [488, 540, 592];
  const model = r => Array.from({ length: PER }, (_, j) => {
    const id = r.i * PER + j, lane = (id / (N * PER - 1) - .5) * 2;
    const s0 = between2(-26, 30), s1 = between2(-16, 26), m0 = between2(-14, 8), m1 = between2(-8, 10), e0 = between2(-6, 40), e1 = between2(-30, 18);
    const f1 = between2(120, 210), f2 = between2(46, 84), a1 = between2(2, 6), a2 = between2(.8, 2.4), q1 = rnd() * 7, q2 = rnd() * 7;
    const cy = x => {
      const a = smooth(SPLIT + s0, 1884 + s1, x), b = smooth(2128 + m0, 2222 + m1, x), c = smooth(ENDX + e0, 2838 + e1, x), row = r.ty + (r.y - r.ty) * b;
      const y = 540 + (row - 540) * a; return y + (540 - y) * c;
    };
    const off = x => {
      const calm = smooth(RAD - 6, RAD + 60, Math.abs(x - EYE)), row = smooth(1760, 1890, x), tail = smooth(ENDX + 30, 2836, x), fan = 1 - .5 * smooth(2872, EX - 20, x), start = smooth(rx, rx + 90, x);
      const trunk = lane * (15 + (wide / 2 - 15) * start), mine = (r.slot * 9 * (1 - smooth(2120, 2190, x)) + (j - (PER - 1) / 2) * 3.4);
      const base = trunk * (1 - row) + mine * row, l = (base * (1 - tail) + lane * 14 * tail) * fan;
      return calm * (l + start * fan * (a1 * Math.sin(x / f1 * 6.283 + q1) + a2 * Math.sin(x / f2 * 6.283 + q2)));
    };
    return { id, cy, off, color: r.shades[j], w: [3.6, 2.2, 1.6][j], a: j ? .8 : 1, d: j === 0 ? 0 : rnd(), ivory: IVORY[id % IVORY.length] };
  });
  rows.forEach(r => { r.threads = model(r); });
  const paintAcross = (x0, x1, a, b) => { const g = ctx.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, a); g.addColorStop(1, b); return g; };

  /* ---------- phase 5: out of the tray, the three bundles split ---------- */
  camera(5, 'models', 2000);
  world.querySelectorAll('.set-text,.kps,.set-ext').forEach(e => fadeOut(5, 0, e));
  person(5, 1050, 1600, [[rx - 3, slotsOut[0]], [1630, 412], [1900, 24], [2350, 18], [2800, 44], [3200, 82], [3560, 98]], SAGE, { n: 7, wide: 26, slot: 11, loose: 7, sprigs: .3, side: 1, free1: 1, skip: [[1590, 1890], [2280, 2700]], knots: [1930] });
  person(5, 1050, 1600, [[rx - 3, slotsOut[2]], [1630, 668], [1900, 1058], [2350, 1062], [2800, 1030], [3200, 992], [3560, 976]], STEEL, { n: 7, wide: 26, slot: 11, loose: 7, sprigs: .3, side: -1, free1: 1, skip: [[1590, 2560]], knots: [1930] });
  bundle(5, 950, 800, {
    lines: rows.flatMap(r => r.threads.map(t => ({ line: trace(rx - 3, SPLIT, 9, () => 540, t.off), color: t.ivory, w: t.id === 10 ? 3.4 : 1.8, a: .9, d: t.id === 10 ? 0 : rnd() }))),
    extras: [knot(SPLIT - 14, () => 540, wide / 2 + 2, 3, '#FFF9EC', .98)], core: trace(rx - 3, SPLIT, 30, () => 540), wide
  });
  fade(5, 1500, label(rx + 34, 500, DATA.members.middle, 40, { w: 800 }));
  [['top', -20], ['bottom', 1022]].forEach(([m, y]) => {
    fade(5, 1900, label(1960, y, DATA.members[m], 40, { w: 600, fill: '#D5E6E1' }));
    if (DATA.after[m]) fade(5, 2100, label(2210, y, DATA.after[m], 34, { w: 500, fill: MUTED }));
  });

  /* ---------- phase 6: one colour per model type; the ring of a model is closed as far as its score ---------- */
  rows.forEach(r => {
    const lines = r.threads.map(t => ({ line: trace(SPLIT, ENDX, 7, t.cy, t.off), color: paintAcross(SPLIT, 1840, t.ivory, t.color), w: t.w, a: t.a, d: t.d }));
    bundle(6, r.at, 1700, { lines, core: trace(SPLIT + 70, ENDX, 10, x => { const a = smooth(SPLIT, 1890, x), b = smooth(2126, 2226, x); return 540 + (r.ty + (r.y - r.ty) * b - 540) * a; }), wide: 12, needle: .62 });
  });
  typeIds.forEach((id, ti) => fade(6, ti * 90 + 650, label(1896, rows.find(r => r.type === id).ty - 32, DATA.types[id].name, 32, { w: 700 })));
  rows.forEach((r, i) => {
    const g = el('g', { transform: `translate(${EYE} ${r.y})` }, gNodes), round = 2 * Math.PI * (RAD - 5);
    el('circle', { r: RAD, fill: DEEP }, g);
    el('circle', { r: RAD - 5, fill: 'none', stroke: r.color, 'stroke-opacity': .26, 'stroke-width': 9 }, g);
    const arc = el('circle', { r: RAD - 5, fill: 'none', stroke: r.color, 'stroke-width': 9, transform: 'rotate(-90)' }, g);
    const t = 1150 + i * 90;
    tween(6, t, 260, k => { g.style.opacity = k; });
    tween(6, t + 80, 800, k => { arc.setAttribute('stroke-dasharray', `${round * k * best(r) / 100} ${round}`); });
    fade(6, t + 180, label(2346, r.y - 22, r.name, 40, { w: 700 }));
    fade(6, t + 260, label(ENDX, r.y - 22, best(r) + '%', 40, { w: 800, a: 'end' }));
  });
  fade(6, 2300, label(ENDX, 84, 'Exact counts, best tool', 28, { w: 500, fill: MUTED, a: 'end' }));

  /* ---------- phase 7: all models join again and are woven into the evaluation ---------- */
  rows.forEach((r, i) => bundle(7, i * 50, 1450, {
    lines: r.threads.map(t => ({ line: trace(ENDX, EX, 7, t.cy, t.off), color: paintAcross(2740, 2890, t.color, mix(t.ivory, t.color.length === 7 ? t.color : r.color, .3)), w: t.w * .9, a: t.a, d: t.d })),
    extras: i === 3 ? [knot(2856, () => 540, 16, 3, '#FFF9EC', .8)] : [], core: trace(ENDX, 2872, 10, x => r.y + (540 - r.y) * smooth(ENDX, 2840, x)), wide: 12, needle: .62
  }));
  const node = el('g', { fill: 'none' }, gNodes), mini = el('g', { stroke: CREAM, 'stroke-width': 2, fill: 'none' }, gNodes);
  el('rect', { x: EX - 1, y: EY - 1, width: EVAL.w + 2, height: EH + 2, fill: DEEP, 'fill-opacity': .62 }, node);
  el('rect', { x: EX - 14, y: EY - 14, width: EVAL.w + 28, height: EH + 28, stroke: '#9CC7BD', 'stroke-width': 1.5 }, node);
  [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(([a, b]) => { const x = EX - 14 + a * (EVAL.w + 28), y = EY - 14 + b * (EH + 28), u = a ? -1 : 1, v = b ? -1 : 1; el('path', { d: `M${x + u * 34} ${y} H${x} V${y + v * 34}`, stroke: CREAM, 'stroke-width': 4 }, node); });
  for (let i = 0; i < 5; i++) el('path', { d: `M${EX} ${EY + EH * i / 4} h${EVAL.w}`, stroke: i % 2 ? '#E6DCC4' : CREAM }, mini);
  for (let i = 0; i <= 12; i++) el('path', { d: `M${EX + EVAL.w * i / 12} ${EY} v${EH}`, 'stroke-opacity': i % 2 ? .3 : .55 }, mini);
  tween(7, 1250, 500, k => { mini.style.opacity = node.style.opacity = k; });
  rows.forEach((r, i) => {
    const x = EX + EVAL.w * (i * 2) / 12, stem = el('path', { stroke: r.color, 'stroke-width': 4 }, mini), c = el('circle', { cx: x, r: 10, fill: r.color }, mini);
    tween(7, 1450 + i * 60, 500, k => { const y = EY + EH * (1 - k * best(r) / 100); c.setAttribute('cy', y); stem.setAttribute('d', `M${x} ${EY + EH} V${y}`); });
  });
  const evName = label(EVAL.x, EY + EH + 92, 'Evaluation', 50, { a: 'middle', w: 800 });
  const evDate = label(EVAL.x, EY + EH + 140, DATA.dates.evaluation, 32, { a: 'middle', w: 500, fill: MUTED });
  fade(7, 1600, evName); fade(7, 1700, evDate);

  /* ---------- phase 8: into the grid, the dots rise like the ones under the Eyes, JAPAN logo ---------- */
  camera(8, 'grid', 2000);
  const panel = document.getElementById('ev-panel');
  tween(8, 600, 650, k => { veil = 1 - k; });
  fadeOut(8, 900, mini, 500); fadeOut(8, 500, evName, 300); fadeOut(8, 500, evDate, 300);
  fade(8, 900, panel, 600);
  const G = { x: 210, y: 316, w: 354, h: 480, gap: 58 }, dim = [];
  const plain = (...a) => { const e = label(...a); e.setAttribute('stroke', 'none'); return e; };
  [100, 50, 0].forEach(v => plain(170, G.y + G.h * (1 - v / 100) + 10, v + '%', 30, { a: 'end', w: 500, fill: MUTED }, chart));
  DATA.tools.forEach((tool, t) => {
    const x0 = G.x + t * (G.w + G.gap), col = i => x0 + G.w * i / (N - 1), y = v => G.y + G.h * (1 - v / 100);
    const grid = el('g', { stroke: '#CFE6DF', 'stroke-width': 2 }, chart);
    for (let i = 0; i < 5; i++) el('path', { d: `M${x0} ${G.y + G.h * i / 4} h${G.w}`, opacity: i === 4 ? .8 : .34 }, grid);
    for (let i = 0; i < N; i++) el('path', { d: `M${col(i)} ${G.y} v${G.h}`, opacity: .2 }, grid);
    plain(x0 + G.w / 2, G.y + G.h + 64, tool, 34, { a: 'middle', w: 700 }, chart);
    plain(x0 + G.w / 2, G.y + G.h + 104, DATA.photos[t] + ' photos', 28, { a: 'middle', w: 500, fill: MUTED }, chart);
    const top = Math.max(...rows.map(r => r.exact[t] ?? -1)), who = rows.map((r, i) => r.exact[t] === top ? i : -1).filter(i => i >= 0);
    rows.forEach((r, i) => {
      const v = r.exact[t]; if (v == null) return;
      const g = el('g', {}, chart), stem = el('path', { stroke: r.color, 'stroke-width': 5 }, g), c = el('circle', { cx: col(i), r: 17, fill: r.color }, g);
      el('title', {}, c, `${r.name}, ${tool}: ${v}% of photos counted exactly`);
      tween(8, 1500 + t * 170 + i * 45, 900, k => { stem.setAttribute('d', `M${col(i)} ${y(0)} V${y(v * k)}`); c.setAttribute('cy', y(v * k)); });
      if (!DATA.leaders.includes(r.name) && t < DATA.tools.length - 1) dim.push(g);
    });
    const cx = who.reduce((a, i) => a + col(i), 0) / who.length;
    const num = label(who.length === 1 && who[0] === 0 ? cx - 16 : cx, y(top) - 38, top + '%', 40, { w: 800, a: who.length === 1 && who[0] === 0 ? 'start' : 'middle' }, chart);
    num.setAttribute('stroke-opacity', 1); num.setAttribute('stroke-width', 12);
    fade(8, 2500 + t * 170, num);
  });
  /* key: the same order as the lines on the timeline */
  let kx = 120;
  Object.entries(DATA.types).forEach(([id, t]) => {
    const names = DATA.models.filter(m => m.type === id).map(m => m.name).join(', ');
    if (!names) return;
    el('circle', { cx: kx + 14, cy: 990, r: 14, fill: t.color }, chart);
    const a = plain(kx + 42, 987, t.name, 28, { w: 700 }, chart), b = plain(kx + 42, 1023, names, 26, { w: 500, fill: MUTED }, chart);
    kx += 42 + Math.max(230, t.name.length * 15.5, names.length * 14.5) + 40;
    fade(8, 1300, a); fade(8, 1300, b);
  });

  /* ---------- phase 9: what stands out ---------- */
  dim.forEach(c => tween(9, 0, 500, k => { c.style.opacity = 1 - .64 * k; }));
  world.querySelectorAll('.ev-late').forEach(e => fade(9, 200, e, 500, 14));

  /* ---------- phase 10, the bridge to the sake brewery: the model threads leave the grid, twist into one line, and the line becomes sound ---------- */
  camera(10, 'bridge', 2600);
  tween(10, 500, 700, k => { veil = k; }); tween(10, 1100, 1100, k => { others = 1 - k; });
  fadeOut(10, 200, panel, 600); fade(10, 700, mini, 500); fade(10, 700, evName, 400); fade(10, 700, evDate, 400);
  {
    const x0 = EVAL.x + EVAL.w / 2 + 14, KNOT = 4210, END = VIEW.bridge.x + 960, GOLD = '#F2CB74', lines = [];
    rows.forEach((r, i) => [0, 1].forEach(j => {
      const lane = (i * 2 + j) / (2 * N - 1) * 2 - 1, turn = between2(300, 460), q = rnd() * 7;
      const off = x => { const open = 1 - smooth(x0 + 500, KNOT, x); return lane * (3 + 21 * open) * Math.cos((x - x0) / turn * (1 - .35 * j)) + open * 5 * Math.sin(x / 90 + q); };
      lines.push({ line: trace(x0, KNOT + 40, 9, () => 540, off), color: paintAcross(KNOT - 520, KNOT, r.shades[j], GOLD), w: j ? 1.8 : 3, a: j ? .8 : 1, d: i === 3 && !j ? 0 : rnd() });
    }));
    bundle(10, 900, 1500, { lines, extras: [knot(KNOT - 30, () => 540, 9, 3, '#FFF9EC', .95)], core: trace(x0, KNOT, 30, () => 540), wide: 40, needle: .8, mine: true });
    const b = []; for (let x = KNOT + 50; x < END - 60; x += between2(48, 110)) b.push([x, between2(9, 34) * smooth(KNOT - 60, KNOT + 420, x), between2(16, 36)]);
    const wave = x => b.reduce((s, [c, a, d]) => x < c || x > c + d * 5 ? s : s + a * Math.min(1, (x - c) / 4) * Math.exp(-(x - c) / d) * Math.sin((x - c) * .62), 0) * (1 - smooth(END - 40, END, x));
    const sound = trace(KNOT, END, 2, () => 540, wave);
    bundle(10, 2300, 1300, { lines: [{ line: sound, color: GOLD, w: 4, a: 1, d: 0 }], core: trace(KNOT, END, 30, () => 540), wide: 0, needle: 0, mine: true });
    fade(10, 1500, label(VIEW.bridge.x - 840, 430, DATA.bridge[0], 72, { w: 800, ls: '-.03em' }), 600);
    fade(10, 2700, label(VIEW.bridge.x + 840, 430, DATA.bridge[1], 72, { w: 800, ls: '-.03em', a: 'end' }), 600);
  }

  Deck.hooks.s5 = W.host(0, true);
  Deck.hooks.s6 = W.host(5);
  W.size(); W.set(0, false);
  window.Timeline = { set: W.set, DATA };
})();
