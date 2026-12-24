/* A drawing larger than the slide, with one moving camera. Used by js/timeline.js (MIDORI) and js/sake.js (sake brewery).
   makeWorld({ stageBox, world, room, views, phases, onLook })
     stageBox   element that is moved into the slide that shows it
     world      element inside it that is moved and scaled by the camera
     room       name of the place behind the drawing (js/sky.js), it moves a little with the camera
     views      camera positions { name: { x, y, s } }, x and y are the centre, s is the zoom
     phases     number of phases; every key press goes one phase further
     onLook     (view, moving) => {}   called on every frame, for things drawn on a canvas
   Returns the tools to fill the phases (tween, fade, fadeOut, camera, clip) and host(id, first phase) for Deck.hooks. */
window.makeWorld = ({ stageBox, world, room, views, phases: count, onLook, onSize }) => {
  const clamp = v => Math.max(0, Math.min(1, v));
  const inOut = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const out = t => 1 - Math.pow(1 - t, 3);
  const phases = Array.from({ length: count }, () => ({ tw: [], cam: null, camDur: 0, dip: 0 }));
  const tween = (p, at, dur, fn, ease = out) => phases[p].tw.push({ at, dur, fn: k => fn(ease(k)) });
  const fade = (p, at, e, dur = 450, dy = 0) => tween(p, at, dur, k => {
    e.style.opacity = k; if (dy) e.style.transform = `translateY(${(1 - k) * dy}px)`;
  });
  const fadeOut = (p, at, e, dur = 350) => tween(p, at, dur, k => { e.style.opacity = 1 - k; });
  const camera = (p, view, dur, dip = 0) => { Object.assign(phases[p], { cam: view, camDur: dur, dip }); };   /* dip: the camera pulls back on the way */
  /* a film that belongs to phase p: it starts when the phase is played, rests on its last picture afterwards and on its first one before */
  const clips = [];
  const clip = (p, box, at = 0) => clips.push({ p, video: box.tagName === 'VIDEO' ? box : box.querySelector('video'), at, timer: 0 });
  const seek = (v, end) => { const f = () => { v.currentTime = end ? Math.max(0, v.duration - .04) : 0; }; if (v.readyState) f(); else v.addEventListener('loadedmetadata', f, { once: true }); };
  const hush = () => clips.forEach(c => { clearTimeout(c.timer); c.video.pause(); });
  function film(p, playing) {
    hush();
    clips.forEach(c => {
      if (c.p !== p || !playing) { seek(c.video, c.p <= p); return; }
      seek(c.video, false); c.timer = setTimeout(() => c.video.play().catch(() => { c.video.muted = true; c.video.play().catch(() => {}); }), c.at);
    });
  }

  const first = Object.keys(views)[0];
  let cam = { ...views[first] }, phase = -1, raf = 0, finish = null, moving = false;
  const viewAt = p => { let v = first; for (let i = 0; i <= p; i++) if (phases[i].cam) v = phases[i].cam; return views[v]; };
  function look(v) {
    cam = { ...v }; world.style.transform = `translate(${960 - v.x * v.s}px,${540 - v.y * v.s}px) scale(${v.s})`; onLook(v, moving);
    /* the room moves a little with the camera, for depth */
    const z = 1 + Math.abs(v.x - 960) * .00005 + Math.max(0, Math.log(v.s)) * .06;
    Sky.look(room, (960 - v.x) * .02, z);
  }
  /* the canvas follows the real size of the window, so the lines stay sharp */
  let full = 0;
  function size() {
    const w = Math.round(1920 * Math.max(.5, Math.min(2, document.getElementById('stage').getBoundingClientRect().width * (window.devicePixelRatio || 1) / 1920)));
    if (full !== w) { full = w; onSize(w); onLook(cam, moving); }
  }
  addEventListener('resize', () => requestAnimationFrame(size));
  function between(a, b, k, dip) {
    if (dip) return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, s: Math.exp(Math.log(a.s) + (Math.log(b.s) - Math.log(a.s)) * k - dip * Math.sin(Math.PI * k)) };
    const s = Math.exp(Math.log(a.s) + (Math.log(b.s) - Math.log(a.s)) * k);
    const u = Math.abs(a.s - b.s) < 1e-4 ? k : (1 / a.s - 1 / s) / (1 / a.s - 1 / b.s);
    return { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u, s };
  }
  const len = p => Math.max(phases[p].camDur, ...phases[p].tw.map(t => t.at + t.dur));
  const paint = (p, ms) => phases[p].tw.forEach(t => t.fn(clamp((ms - t.at) / t.dur)));
  function snap(p) {
    for (let i = phases.length - 1; i > p; i--) [...phases[i].tw].reverse().forEach(t => t.fn(0));
    for (let i = 0; i <= p; i++) phases[i].tw.forEach(t => t.fn(1));
  }
  function stop() { cancelAnimationFrame(raf); if (finish) { const f = finish; finish = null; f(); } }
  function play(dur, frame, done) {
    const t0 = performance.now(); finish = done;
    const tick = now => {
      const ms = Math.max(0, now - t0);
      if (ms >= dur) { stop(); return; }
      frame(ms); raf = requestAnimationFrame(tick);
    };
    frame(0); raf = requestAnimationFrame(tick);
  }
  /* go to phase p: forwards it plays, one phase back it rewinds quickly, anything else jumps */
  function set(p, animate) {
    const from = { ...cam }; stop();
    const old = phase, to = viewAt(p); phase = p;
    moving = false; film(p, animate && p > old);
    if (!animate) { snap(p); look(to); return; }
    if (p > old || old < 0 || p === 0) {
      snap(p - 1); if (p === 0) look(to);
      const start = p === 0 ? { ...to } : from, cd = phases[p].camDur || 600;
      play(len(p), ms => { moving = !!phases[p].cam && ms < cd; paint(p, ms); look(between(start, to, inOut(clamp(ms / cd)), phases[p].dip)); }, () => { moving = false; snap(p); look(to); });
    } else {
      const L = len(p + 1), cd = phases[p + 1].camDur ? 1200 : 450;
      play(cd, ms => { moving = !!phases[p + 1].cam; paint(p + 1, L * (1 - clamp(ms / cd))); look(between(from, to, inOut(ms / cd), phases[p + 1].dip)); }, () => { moving = false; snap(p); look(to); });
    }
  }
  /* first = the phase of step 0 on this slide; playFirst = also play step 0 when the slide is entered from the one before */
  const host = (base, playFirst) => ({
    enter(sl, dir, step, animate) {
      const near = Math.abs(base + step - phase) === 1 && !sl.contains(stageBox);
      sl.querySelector('.tl-host').appendChild(stageBox); size();
      set(base + step, animate && (near || (playFirst && dir > 0)));
    },
    step(sl, n, dir, instant) { if (!instant) set(base + n, true); },
    leave() { stop(); hush(); },
    video() { const c = clips.find(c => c.p === phase); return c ? c.video : null; }
  });
  return { clamp, inOut, out, phases, tween, fade, fadeOut, camera, clip, set, size, host, phase: () => phase, cam: () => cam };
};
