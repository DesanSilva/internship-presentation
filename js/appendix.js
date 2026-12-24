/* The slides for questions after the talk: a list, and behind each entry one slide with several views.
   Words are in index.html (sections marked data-nocount), numbers in js/results.js. T shows the next view, a click enlarges a picture. */
(() => {
  'use strict';
  const all = [...document.querySelectorAll('.apx')], $$ = (s, r) => [...r.querySelectorAll(s)];
  /* TO EDIT: order and names of the models; colours as in the MIDORI slides */
  const RUNS = [['sam3', 'SAM 3', '#9FE3F9'], ['rfdetr', 'RF-DETR', '#F7D678'], ['yolo_obb', 'YOLO11, turned boxes', '#F7D678'], ['yolo_detect', 'YOLO11, upright boxes', '#F7D678'], ['yolo_pose', 'YOLO11, points', '#F7D678'],
    ['dino_dpt', 'DINOv2, DPT head', '#9988CB'], ['dino_conv', 'DINOv2, small head', '#9988CB'], ['colsr', 'CoLSR', '#EEA5B4'], ['codi', 'CoDi', '#DB7B29'], ['geco2', 'GeCo2', '#DB7B29'], ['median count', 'Median count', '']];
  const TOOLS = [['thumb', 'Tweezers', '42 photos'], ['probes', 'Probes', '54 photos'], ['depressors', 'Tongue depressors', '48 photos'], ['ring', 'Ring-handled', '6 photos']];
  const KIND = { mae: 'low', bias: 'zero', exact: 'high', precision: 'high', recall: 'high', f1: 'high', ap: 'high', roc_auc: 'high', ms_per_image: 'low' };
  const show = (k, v) => v == null ? '–' : k === 'exact' ? Math.round(v * 100) + '%' : k === 'ms_per_image' ? Math.round(v) : (k === 'bias' && v > 0 ? '+' : '') + v.toFixed(2).replace('-', '−');

  /* all results: best value per tool in bold, values that do not beat the median count in grey */
  document.querySelectorAll('.study').forEach(box => {
    const k = box.dataset.k, i = RESULTS.keys.indexOf(k), val = (run, tool) => RESULTS.study[run + '|' + tool][i];
    const score = v => KIND[k] === 'low' ? -v : KIND[k] === 'zero' ? -Math.abs(v) : v;
    const best = Object.fromEntries(TOOLS.map(([t]) => [t, Math.max(...RUNS.slice(0, -1).map(r => val(r[0], t)).filter(v => v != null).map(score))]));
    const cell = (run, t) => {
      const v = val(run, t), base = val('median count', t); if (v == null) return '<td class="off">–</td>';
      const c = run === 'median count' ? '' : score(v) === best[t] ? 'best' : base != null && k !== 'bias' && score(v) <= score(base) ? 'off' : '';
      return `<td class="${c}">${show(k, v)}</td>`;
    };
    box.innerHTML = '<table class="tb"><tr><th class="l"></th>' + TOOLS.map(t => `<th>${t[1]}<small>${t[2]}</small></th>`).join('') + '</tr>' +
      RUNS.filter(r => r[0] !== 'median count' || TOOLS.some(t => val(r[0], t[0]) != null))
        .map(([run, name, c]) => `<tr${c ? '' : ' class="base"'}><td class="l">${c ? `<i style="background:${c}"></i>` : ''}${name}</td>` + TOOLS.map(t => cell(run, t[0])).join('') + '</tr>').join('') + '</table>';
  });

  /* stirring against rest: twelve descriptions of the signal, seven models; the fuller the blue, the better */
  const HEAD = ['Logistic<br>regression', 'Gradient<br>boosting', 'Mini-<br>Rocket', 'TCN', 'WaveNet', 'Hidden<br>Markov', 'Gaussian<br>process'];
  document.querySelectorAll('.sakegrid').forEach(box => {
    const g = RESULTS.sake[box.dataset.k], name = s => (s[0].toUpperCase() + s.slice(1)).replaceAll('_', ' ').replace('Raw', 'Raw signal').replace('Combined', 'All ten together');
    box.innerHTML = '<table class="tb heat"><tr><th class="l"></th>' + HEAD.map(h => `<th>${h}</th>`).join('') + '</tr>' + Object.entries(g).map(([f, v]) => `<tr><td class="l">${name(f)}</td>` +
      v.map(x => x == null ? '<td class="off">–</td>' : `<td style="background:rgba(157,184,232,${(.04 + .42 * Math.max(0, (x - .75) / .25) ** 2).toFixed(3)})">${x.toFixed(3)}</td>`).join('') + '</tr>').join('') + '</table>';
  });

  /* views */
  function pick(s, v) {
    s.dataset.at = v; $$('[data-v]', s).forEach(e => e.classList.toggle('on', e.dataset.v === String(v)));
    $$('video', s).forEach(f => { if (s.classList.contains('is-active') && f.closest('.view').classList.contains('on')) f.play().catch(() => {}); else f.pause(); });
  }
  const tool = (s, t) => $$('[data-t]', s).forEach(e => e.classList.toggle('on', e.dataset.t === t));
  all.forEach(s => {
    if (s.querySelector('.view')) pick(s, 0); if (s.querySelector('.tools')) tool(s, 'thumb');
    s.addEventListener('click', e => {
      const b = e.target.closest('button'), big = e.target.closest('[data-big]');
      if (big) { enlarge(big); return; } if (!b) return;
      if (b.dataset.v) pick(s, b.dataset.v); else if (b.dataset.t) tool(s, b.dataset.t); else if (b.dataset.go) Deck.go(Deck.slides.findIndex(x => x.id === b.dataset.go));
    });
    Deck.hooks[s.id] = { enter: () => { if (s.querySelector('.view')) pick(s, s.dataset.at); }, leave: () => { $$('video', s).forEach(f => f.pause()); document.body.classList.remove('show-big'); } };
  });
  addEventListener('keydown', e => {
    const s = Deck.slides[Deck.index]; if (!/^t$/i.test(e.key) || e.ctrlKey || e.metaKey || e.altKey || !s.classList.contains('apx')) return;
    const n = $$('.view', s).length; if (n > 1) pick(s, (+s.dataset.at + (e.shiftKey ? n - 1 : 1)) % n);
  });

  /* a picture as wide as the window; when it is higher than the window it follows the mouse */
  const box = document.createElement('div'); box.id = 'big'; box.innerHTML = '<img alt="">'; document.body.append(box); const im = box.firstChild;
  const pan = y => { im.style.top = Math.min(0, innerHeight - im.offsetHeight) * Math.max(0, Math.min(1, (y / innerHeight - .1) / .8)) + 'px'; };
  function enlarge(i) { im.src = i.currentSrc || i.src; im.alt = i.alt; im.style.background = i.style.background; document.body.classList.add('show-big'); im.style.top = '0px'; }
  box.addEventListener('mousemove', e => pan(e.clientY)); box.addEventListener('click', () => document.body.classList.remove('show-big'));
})();
