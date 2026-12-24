/* The places behind the slides, drawn on one canvas (#sky): each is a photo under a translucent colour.
   While the camera travels, the next place moves in from the right with a wide soft edge, so one blends into the other.
   js/deck.js calls Sky.at() for every slide and every key press, js/world.js calls Sky.look() when a drawing moves. */
(() => {
  'use strict';
  /* TO EDIT: strength = how much of the colour lies over the photo (0 = photo only, 1 = colour only), title = the same on titles and on the bridge, quiet = behind the tables after the talk */
  const PLACES = {
    aizu: { photo: 'media/aizu.jpg', width: 2400, color: '18,27,33', strength: .74, title: .58, quiet: .93 },
    room: { photo: 'media/operating_room.jpg', width: 1920, color: '6,56,52', strength: .7, title: .56 },
    brewery: { photo: 'media/sake_brewery.jpg', width: 1920, color: '16,27,58', strength: .76, title: .56 }
  };
  PLACES.end = PLACES.aizu;
  const ORDER = ['aizu', 'room', 'brewery', 'end'], SOFT = 900, W = 1920, H = 1080;
  /* how far each place has moved in (0 = not there, 1 = fills the slide), which one is clearer, and where the wide photo stands */
  function plan(id, step) {
    const bridge = id === 's6' && step >= 5, after = /^s\d\d$/.test(id) && id !== 's10';   /* after = the slides for questions */
    return {
      room: /^s([4-9]|\d\d)$/.test(id) ? 1 : 0, brewery: bridge ? .5 : /^s([7-9]|\d\d)$/.test(id) ? 1 : 0, end: after || id === 's10' ? 1 : 0,
      aizu_c: id === 's1' || (id === 's3' && !step) ? PLACES.aizu.title : PLACES.aizu.strength,
      room_c: bridge ? PLACES.room.title : PLACES.room.strength,
      brewery_c: bridge || (id === 's7' && !step) ? PLACES.brewery.title : PLACES.brewery.strength,
      end_c: after ? PLACES.aizu.quiet : PLACES.aizu.strength, shift: { s1: 0, s2: -160 }[id] ?? (id === 's3' ? [-320, -320, -320, -380, -440][step] ?? -440 : -480)
    };
  }

  const cv = document.getElementById('sky'), ctx = cv.getContext('2d'), tmp = document.createElement('canvas'), tctx = tmp.getContext('2d');
  const now = { ...plan('s1', 0) }, view = { room: [0, 1], brewery: [0, 1] };
  let from = now, to = now, t0 = 0, dur = 0, raf = 0, calm = 0;
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2, clamp = v => Math.max(0, Math.min(1, v));
  Object.values(PLACES).forEach(p => {
    if (p.img) return; p.img = new Image(); p.small = document.createElement('canvas');
    p.img.onload = () => { p.small.width = p.width / 2; p.small.height = H / 2; p.small.getContext('2d').drawImage(p.img, 0, 0, p.width / 2, H / 2); p.ready = true; ask(); };
    p.img.src = p.photo;
  });
  function scene(c, name, small) {
    const p = PLACES[name], [x, z] = view[name] || [0, 1];
    c.fillStyle = `rgb(${p.color})`; c.fillRect(0, 0, W, H); if (!p.ready) return;
    c.save(); c.translate(W / 2 + x, H / 2); c.scale(z, z); c.translate(-W / 2, -H / 2);
    c.drawImage(small ? p.small : p.img, name === 'aizu' ? now.shift : name === 'end' ? -240 : 0, 0, p.width, H); c.restore();
    c.fillStyle = `rgba(${p.color},${now[name + '_c']})`; c.fillRect(0, 0, W, H);
  }
  function draw(small) {
    /* half size while something moves (nobody can see it under the colour, and it stays smooth), full size at rest */
    const w = small ? W / 2 : Math.round(W * Math.max(.5, Math.min(1.34, cv.getBoundingClientRect().width * (window.devicePixelRatio || 1) / W))), h = Math.round(w * 9 / 16);
    if (cv.width !== w) { cv.width = w; cv.height = h; }
    const edge = ORDER.map((n, i) => i ? now[n] : 1), base = edge.lastIndexOf(1);
    ctx.setTransform(w / W, 0, 0, w / W, 0, 0); scene(ctx, ORDER[base], small);
    for (let i = base + 1; i < ORDER.length; i++) {
      if (edge[i] <= 0) continue;
      if (tmp.width !== w) { tmp.width = w; tmp.height = h; }
      const x = (1 - edge[i]) * (W + SOFT) - SOFT, g = tctx.createLinearGradient(x, 0, x + SOFT, 0); g.addColorStop(0, 'transparent'); g.addColorStop(.5, 'rgba(0,0,0,.5)'); g.addColorStop(1, '#000');
      tctx.setTransform(w / W, 0, 0, w / W, 0, 0); tctx.globalCompositeOperation = 'source-over'; scene(tctx, ORDER[i], small);
      tctx.globalCompositeOperation = 'destination-in'; tctx.fillStyle = g; tctx.fillRect(0, 0, W, H);
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(tmp, 0, 0);
    }
  }
  function ask() { if (!raf) raf = requestAnimationFrame(frame); }
  function frame(t) {
    raf = 0; const k = dur ? clamp((t - t0) / dur) : 1, e = ease(k);
    for (const n in to) now[n] = k >= 1 ? to[n] : from[n] + (to[n] - from[n]) * e;
    clearTimeout(calm);
    if (k < 1) { draw(true); ask(); } else if (moving) { moving = false; draw(true); calm = setTimeout(() => draw(false), 140); } else draw(false);
  }
  let moving = false;
  function at(id, step, ms) { from = { ...now }; to = plan(id, step); dur = ms || 0; t0 = performance.now(); ask(); }
  function look(name, x, z) { const v = view[name]; if (v[0] === x && v[1] === z) return; v[0] = x; v[1] = z; moving = true; ask(); }
  addEventListener('resize', ask);
  /* the same colours inside the titles of slides 3, 4 and 7 */
  document.querySelectorAll('.tint').forEach(r => { const p = PLACES[r.dataset.place]; r.setAttribute('fill', `rgb(${p.color})`); r.setAttribute('fill-opacity', r.dataset.place === 'room' ? p.strength : p.title); });
  window.Sky = { at, look, get now() { return { ...now }; } };
})();
