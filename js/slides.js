/* Per-slide behaviour. Hooks: enter(slide, dir, step), leave(slide, dir), step(slide, n, dir, instant). */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const H = Deck.hooks;

  /* Zoom-in titles: the camera dives through one letter into the place or the logo behind it.
     Slide 3: step 1 = zoom and logo. Slide 4: step 1 = zoom into the photos. Slide 7: step 1 = zoom into the brewery.
     The title is an outline path (not live text) so that the 80x zoom stays sharp in every browser.
     At rest and while the camera travels only the letters are drawn ("flat"); during the dive the cover hides the slide. */
  const DIVE = 3000, SURFACE = 1500;
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const makeZoom = (id, onDive = () => {}) => {
    const cover = $('#' + id + '-cover'), glyphs = $('#' + id + '-zt'), letters = $('.letters', cover), line = $('.zline', cover), veil = $('.veil', cover);
    const cx = +glyphs.dataset.cx, cy = +glyphs.dataset.cy, Z = +glyphs.dataset.z;
    let raf = 0, timer = 0;
    const cancel = () => { cancelAnimationFrame(raf); clearTimeout(timer); };
    function place(k) {
      const sc = Math.exp(Math.log(Z) * k), t = `translate(${cx + (960 - cx) * k} ${cy + (540 - cy) * k}) scale(${sc}) translate(${-cx} ${-cy})`;
      glyphs.setAttribute('transform', t); line.setAttribute('transform', t); line.style.opacity = Math.max(0, 1 - k * 5);
      /* the plain colour inside the letters gives way to what is behind them */
      veil.style.opacity = Math.max(0, Math.min(1, (.8 - k) / .4));
    }
    function rest(s) { place(0); cover.style.display = ''; cover.classList.add('flat'); s.classList.add('at-title'); }
    function open(s) { cover.style.display = 'none'; cover.classList.remove('flat'); s.classList.remove('at-title'); }
    function fly(s, from, to, dur, done) {
      cover.style.display = ''; cover.classList.remove('flat'); s.classList.remove('at-title');
      const t0 = performance.now(), frame = now => {
        const t = Math.min(1, (now - t0) / dur); place(from + (to - from) * ease(t));
        if (t < 1) raf = requestAnimationFrame(frame); else done(s);
      };
      frame(t0);
    }
    return {
      step(s, n, dir, instant) {
        cancel();
        if (n === 0) { if (instant || dir > 0) rest(s); else fly(s, 1, 0, SURFACE, rest); }
        else if (n === 1 && !instant && dir > 0) { fly(s, 0, 1, DIVE, open); timer = setTimeout(onDive, DIVE * .5); }
        else open(s);
      },
      leave(s) { cancel(); if (Deck.step === 0) rest(s); else open(s); }
    };
  };
  H.s4 = makeZoom('s4');
  H.s4.enter = () => { Sky.look('room', 0, 1); };   /* the picture in the title and the one behind it must match */
  H.s7 = makeZoom('s7');   /* js/sake.js adds the drawing to this hook */

  /* Slide 3: the logo draws itself, then moves to the corner; at steps 3 and 4 the photos move on along the line. */
  const logo = $('#s3-logo'), strip = $('#s3 .strip');
  const zoom = makeZoom('s3', () => logo.classList.add('go'));
  H.s3 = {
    step(s, n, dir, instant) {
      zoom.step(s, n, dir, instant);
      const quick = instant || n === 0;
      [logo, strip].forEach(e => e.classList.toggle('no-tr', quick));
      if (n !== 1 || instant || dir < 0) logo.classList.toggle('go', n > 0); else logo.classList.remove('go');
      logo.classList.toggle('docked', n >= 2); strip.classList.toggle('on-2', n === 3); strip.classList.toggle('on-3', n >= 4);
      if (quick) { void logo.getBoundingClientRect(); [logo, strip].forEach(e => e.classList.remove('no-tr')); }
    },
    leave(s) { zoom.leave(s); }
  };
})();
