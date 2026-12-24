/* The line that runs through the whole talk. On slides 1, 2, 3 and 10 and in the titles it is drawn here,
   on the MIDORI slides by js/timeline.js and on the sake slides by js/sake.js.
   It always crosses the edge of a slide at half height (y = 540), so it goes on without a break. */
(() => {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg', IVORY = ['#FFF9EC', '#F1E6CF', '#DCCFB2', '#FFF4DC', '#C9C3A9'], GOLD = '#F2CB74', TAU = Math.PI * 2;
  const el = (tag, attrs, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); parent.appendChild(e); return e; };
  const path = (to, step, f) => { let d = ''; for (let x = 0; x <= to; x += step) d += (x ? 'L' : 'M') + x + ' ' + f(x).toFixed(1); return d; };
  /* five fine threads, the same as Desan's line on the timeline; everything repeats after one slide, so the ends always meet */
  const thread = (j, loose) => x => {
    const u = x / 1920 * TAU, open = (1 - Math.cos(u)) / 2, lane = (j - 2) / 2;
    return 540 + lane * (5 + 6 * open * loose) + open * loose * (7 * Math.sin(u * (3 + j) + j * 1.7) + 2.4 * Math.sin(u * (9 + 2 * j) + j)) + 9 * open * (loose > .7) * Math.sin(u * 2);
  };
  function threads(g, to, loose) {
    el('path', { d: path(to, 24, thread(2, loose)), class: 'bed', 'stroke-width': 30 * Math.max(.7, loose), pathLength: 1 }, g);
    IVORY.forEach((c, j) => el('path', { d: path(to, 12, thread(j, loose)), stroke: c, 'stroke-width': j === 2 ? 3.4 : 1.9, opacity: j === 2 ? 1 : .85, pathLength: 1 }, g));
  }
  /* bursts that ring down, as on the sake slides; still at both edges */
  function sound(g) {
    const b = []; let q = 7; const rnd = () => { q = q * 16807 % 2147483647; return q / 2147483647; };
    for (let x = 70; x < 1820; x += 52 + rnd() * 76) b.push([x, 8 + 19 * rnd(), 16 + rnd() * 18]);
    const f = x => 540 + b.reduce((s, [c, a, d]) => x < c || x > c + d * 5 ? s : s + a * Math.min(1, (x - c) / 4) * Math.exp(-(x - c) / d) * Math.sin((x - c) * .62), 0) * Math.min(1, x / 40, (1920 - x) / 40);
    const d = path(1920, 2, f);
    el('path', { d, class: 'bed', 'stroke-width': 13 }, g); el('path', { d, stroke: GOLD, 'stroke-width': 4 }, g);
  }
  document.querySelectorAll('svg.way').forEach(s => { const to = +s.dataset.to; s.setAttribute('viewBox', `0 0 ${to} 1080`); s.style.width = to + 'px'; threads(s, to, 1); });
  document.querySelectorAll('.zline').forEach(g => g.dataset.kind === 'sound' ? sound(g) : threads(g, 1920, .55));
})();
