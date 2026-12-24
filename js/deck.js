/* Slide engine: keyboard slideshow. The slides lie next to each other, and the camera travels from one to the next.
   - Slides are <section class="slide"> in #stage (1920x1080, scaled to fit).
   - Elements with data-step="n" appear on the n-th key press inside the slide
     (data-step-out="m" hides them again at step m). data-steps="n" on a slide sets its number of
     presses when the steps are drawn by a script (the timeline and the sake brewery).
   - data-cut="s5" on a slide: both slides show the same drawing, whose own camera makes the move.
   - data-nocount on a slide: not numbered and not in the time plan (the slides for questions after the talk, js/appendix.js).
   The places behind the slides are in js/sky.js, per-slide behaviour is in js/slides.js via Deck.hooks. */
(() => {
  'use strict';
  const W = 1920, H = 1080, TRAVEL = 1600, EASE = 'cubic-bezier(.65,0,.3,1)';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const stage = $('#stage'), hud = $('#hud');
  const slides = $$('.slide', stage);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const STEP_MS = { s65: 2600 };   /* the bridge from MIDORI to the sake brewery takes longer */
  let cur = -1, step = 0, scale = 1, running = null, t0 = null;
  const hooks = {};
  /* slides marked data-nocount (the slides for questions after the talk) are not numbered and not counted in the total */
  const isCounted = s => !s.hasAttribute('data-nocount');
  const total = () => slides.filter(isCounted).length;
  const numOf = i => slides.slice(0, i + 1).filter(isCounted).length;
  const LAST = slides.map(isCounted).lastIndexOf(true), LIST = slides.findIndex((s, i) => i > LAST);   /* last slide of the talk, list of the slides for questions */
  const labelOf = i => isCounted(slides[i]) ? numOf(i) : slides[i].dataset.label || '–';
  const nthCounted = n => slides.findIndex((s, i) => isCounted(s) && numOf(i) === n);

  const budget = s => { const m = /^(\d+):(\d+)$/.exec(s.dataset.time || ''); return m ? +m[1] * 60 + +m[2] : 0; };
  const mmss = n => { n = Math.max(0, Math.round(n)); return Math.floor(n / 60) + ':' + String(n % 60).padStart(2, '0'); };
  const maxStep = s => $$('[data-step]', s).reduce((m, e) =>
    Math.max(m, +e.dataset.step || 0, e.dataset.stepOut != null ? +e.dataset.stepOut : 0), +s.dataset.steps || 0);

  /* ---------- layout ---------- */
  function fit() {
    scale = Math.min(innerWidth / W, innerHeight / H);
    const x = (innerWidth - W * scale) / 2, y = (innerHeight - H * scale) / 2;
    stage.style.transform = `translate(${x}px,${y}px) scale(${scale})`;
  }

  /* ---------- steps ---------- */
  function applyStep(s, n, instant) {
    if (instant) stage.classList.add('no-anim');
    $$('[data-step]', s).forEach(e => {
      const a = +e.dataset.step || 0;
      const o = e.dataset.stepOut != null ? +e.dataset.stepOut : Infinity;
      e.classList.toggle('on', n >= a && n < o);
    });
    if (instant) { void stage.offsetWidth; stage.classList.remove('no-anim'); }
  }
  const hook = (s, name, ...a) => { const h = hooks[s.id]; if (h && h[name]) { try { h[name](s, ...a); } catch (e) { console.error(e); } } };

  /* ---------- navigation ---------- */
  function go(i, opts = {}) {
    i = Math.max(0, Math.min(slides.length - 1, i));
    if (i === cur) return;
    if (running) running.finish();
    const dir = i > cur ? 1 : -1;
    const from = cur >= 0 ? slides[cur] : null, to = slides[i];
    const toStep = dir > 0 || !from ? 0 : maxStep(to);
    if (from && cur === 0 && t0 == null && dir > 0) t0 = performance.now();
    if (from) hook(from, 'leave', dir);
    /* data-cut="other": no transition between these two slides, their hooks carry the motion */
    const cut = from && (to.dataset.cut === from.id || from.dataset.cut === to.id);
    if (!from || reduce || opts.instant || cut) {
      if (from) from.classList.remove('is-active');
      to.classList.add('is-active');
      cur = i; step = toStep; applyStep(to, step, true);
      Sky.at(to.id, step, cut && !reduce ? TRAVEL : 0);
      hook(to, 'enter', dir, step, !!cut && !reduce && !opts.instant); hook(to, 'step', step, dir, true);
      refresh(); return;
    }
    travel(from, to, dir, toStep); Sky.at(to.id, toStep, TRAVEL);
    cur = i; step = toStep;
    hook(to, 'enter', dir, step, true);
    hook(to, 'step', step, dir, true);
    refresh();
  }

  /* the camera moves on by one slide: both slides pass by together, the place behind them blends (js/sky.js) */
  function travel(from, to, dir, toStep) {
    applyStep(to, toStep, true); to.classList.add('is-active');
    const move = (s, a, b) => s.animate([{ transform: `translateX(${a}px)` }, { transform: `translateX(${b}px)` }], { duration: TRAVEL, easing: EASE, fill: 'both' });
    const anims = [move(from, 0, -W * dir), move(to, W * dir, 0)];
    const timer = setTimeout(() => finish(), TRAVEL + 30);
    const finish = () => { clearTimeout(timer); from.classList.remove('is-active'); anims.forEach(a => a.cancel()); running = null; };
    running = { finish };
  }

  function setStep(n, dir) {
    const s = slides[cur]; step = n;
    applyStep(s, n, false); Sky.at(s.id, n, reduce ? 0 : STEP_MS[s.id + n] || 1200); hook(s, 'step', n, dir, false); refresh();
  }
  function next() { if (running) running.finish(); const s = slides[cur]; step < maxStep(s) ? setStep(step + 1, 1) : go(cur + 1); }
  function prev() { if (running) running.finish(); step > 0 ? setStep(step - 1, -1) : go(cur - 1); }

  /* ---------- HUD, notes, overview ---------- */
  const elCount = $('.count', hud), elProg = $('.prog > i', hud), hint = $('#hint'), notes = $('#notes');
  function refresh() {
    const s = slides[cur], N = LAST + 1;
    elCount.textContent = isCounted(s) ? numOf(cur) + ' / ' + total() : cur > LIST ? labelOf(cur) : '';
    elProg.style.width = (N > 1 ? Math.min(1, (cur + (step ? step / (maxStep(s) + 1) : 0)) / (N - 1)) * 100 : 100) + '%';
    try { history.replaceState(null, '', '#s' + (cur + 1)); } catch (e) { /* ignore */ }
    if (hint && (cur > 0 || step > 0)) hint.classList.add('gone');
    $$('#overview li').forEach((li, i) => li.classList.toggle('cur', i === cur));
    renderNotes();
  }
  const phLeft = s => $$('.ph', s).length + $$('.slot[data-src]:not(.has-media):not([data-quiet])', s).length;
  function renderNotes() {
    if (!document.body.classList.contains('show-notes')) return;
    const s = slides[cur];
    const total = slides.reduce((n, x) => n + budget(x), 0);
    const endAt = slides.slice(0, cur + 1).reduce((n, x) => n + budget(x), 0);
    const el = t0 == null ? 0 : (performance.now() - t0) / 1000;
    const diff = t0 == null ? null : endAt - el;
    const all = slides.reduce((n, x) => n + phLeft(x), 0);
    const a = $('aside.notes', s);
    notes.innerHTML = `<div class="row"><span class="t">${labelOf(cur)}. ${s.dataset.title || ''}</span>
      <span>step ${step}/${maxStep(s)}</span><span>slide budget ${mmss(budget(s))} · ends at ${mmss(endAt)} of ${mmss(total)}</span>
      <span class="tm">${t0 == null ? 'timer starts on the first advance' : 'elapsed ' + mmss(el) + (diff >= 0 ? ' · ' + mmss(diff) + ' to spare for this slide' : ' · <span class="bad">' + mmss(-diff) + ' over plan</span>')}</span>
      <span class="ph-left">placeholders left: ${phLeft(s)} here, ${all} in total</span></div>${a ? a.innerHTML : ''}`;
  }
  setInterval(renderNotes, 1000);
  function buildOverview() {
    const ol = $('#overview ol');
    slides.forEach((s, i) => {
      const li = document.createElement('li');
      li.innerHTML = `<b>${labelOf(i)}</b><span>${s.dataset.title || ''}</span><small>${s.dataset.time || ''}</small>`;
      li.addEventListener('click', () => { document.body.classList.remove('show-overview'); go(i); });
      ol.appendChild(li);
    });
  }

  /* ---------- media slots ---------- */
  function initSlots() {
    $$('.slot[data-src]').forEach(slot => {
      const vid = slot.dataset.kind === 'video';
      const el = document.createElement(vid ? 'video' : 'img');
      if (vid) { el.preload = 'auto'; el.playsInline = true; el.muted = slot.hasAttribute('data-muted'); el.loop = slot.hasAttribute('data-loop'); }
      el.alt = slot.dataset.alt || '';
      el.addEventListener(vid ? 'loadeddata' : 'load', () => slot.classList.add('has-media'));
      el.addEventListener('error', () => el.remove());
      if (slot.dataset.pos) el.style.objectPosition = slot.dataset.pos;
      el.src = slot.dataset.src; slot.prepend(el);
    });
  }
  /* a drawing knows which of its films is on screen, on the other slides it is the film that can be seen */
  const video = () => { const h = hooks[slides[cur].id]; return h && h.video ? h.video() : $$('video', slides[cur]).find(v => v.offsetParent) || null; };
  function toggleVideo() { const v = video(); if (v) v.paused ? v.play().catch(() => {}) : v.pause(); }

  /* ---------- input ---------- */
  const NEXT = new Set([' ', 'ArrowRight', 'ArrowDown', 'PageDown', 'Enter']);
  const PREV = new Set(['ArrowLeft', 'ArrowUp', 'PageUp', 'Backspace']);
  /* A: to the list of the slides for questions, and from there back to the talk */
  let back = null;
  function toList() {
    if (LIST < 0) return;
    if (cur !== LIST) { if (cur < LIST) back = { i: cur, step }; go(LIST); return; }
    const b = back || { i: LAST, step: maxStep(slides[LAST]) }; go(b.i); if (step !== b.step) setStep(b.step, -1);
  }
  const tog = c => document.body.classList.toggle(c);
  addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key;
    if (document.body.classList.contains('show-overview') && k !== 'Escape' && k !== 'o' && k !== 'O') return;
    let handled = true;
    if (document.body.classList.contains('show-big')) { document.body.classList.remove('show-big'); e.preventDefault(); return; }
    if ((k === 'Enter' || k === ' ') && document.activeElement && document.activeElement.matches('a,button')) return;   /* reached with the Tab key */
    if (NEXT.has(k)) next();
    else if (PREV.has(k)) prev();
    else if (k === 'Home') go(0);
    else if (k === 'End') go(LAST);
    else if (k === 'a' || k === 'A') toList();
    else if (/^[0-9]$/.test(k)) { const n = k === '0' ? 10 : +k, j = cur < LIST || LIST < 0 ? nthCounted(n) : LIST + n; if (j >= 0) go(j); }
    else if (k === 'f' || k === 'F') { const d = document; (d.fullscreenElement ? d.exitFullscreen() : d.documentElement.requestFullscreen()).catch?.(() => {}); }
    else if (k === 'n' || k === 'N') { tog('show-notes'); renderNotes(); }
    else if (k === 'o' || k === 'O') tog('show-overview');
    else if (k === 'p' || k === 'P') toggleVideo();
    else if (k === 'h' || k === 'H') tog('no-ph');
    else if (k === 'r' || k === 'R') { t0 = null; renderNotes(); }
    else if (k === 'b' || k === 'B' || k === '.') $('#black').classList.toggle('on');
    else if (k === '?') tog('show-help');
    else if (k === 'Escape') document.body.classList.remove('show-overview', 'show-help', 'show-notes');
    else handled = false;
    if (handled) e.preventDefault();
  });
  stage.addEventListener('click', e => {
    const link = e.target.closest('a,button'); if (link) { if (e.detail) link.blur(); return; }
    if (LIST >= 0 && cur >= LIST) return;   /* on the slides for questions a click only works on the list and the pictures */
    if (e.target.closest('video')) { toggleVideo(); return; }
    const r = stage.getBoundingClientRect();
    (e.clientX - r.left < r.width * .12) ? prev() : next();
  });
  let tx = null;
  addEventListener('touchstart', e => { tx = e.touches[0].clientX; }, { passive: true });
  addEventListener('touchend', e => { if (tx == null) return; const dx = e.changedTouches[0].clientX - tx; tx = null; if (Math.abs(dx) > 60) dx < 0 ? next() : prev(); });
  let idle; addEventListener('mousemove', () => { document.body.classList.remove('hide-cursor'); clearTimeout(idle); idle = setTimeout(() => document.body.classList.add('hide-cursor'), 2500); });
  addEventListener('resize', fit);
  addEventListener('hashchange', () => { const m = /^#s(\d+)$/.exec(location.hash); if (m && +m[1] - 1 !== cur) go(+m[1] - 1, { instant: true }); });

  /* ---------- start ---------- */
  Object.assign(window, { Deck: { hooks, go, next, prev, slides, toList, get index() { return cur; }, get step() { return step; } } });
  function boot() {
    fit(); initSlots(); buildOverview();
    const m = /^#s(\d+)$/.exec(location.hash);
    go(m ? Math.min(slides.length, +m[1]) - 1 : 0, { instant: true });
    document.documentElement.dataset.ready = '1';
  }
  document.readyState === 'loading' ? addEventListener('DOMContentLoaded', boot) : boot();
})();
