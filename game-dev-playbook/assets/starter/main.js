// main.js: everything you see and hear. It reads the run from sim.js and reacts to its events, and never changes the rules.
(function () {
  'use strict';
  const { clamp, lerp, wrap, damp } = KIT, S = SIM, $ = id => document.getElementById(id), TAU = Math.PI * 2, store = KIT.store('slide-rush');
  const cv = $('view'), g = cv.getContext('2d', { alpha: false }), calm = matchMedia('(prefers-reduced-motion: reduce)').matches, snd = KIT.audio({ on: !store.get('mute') });
  const input = KIT.input({ left: ['ArrowLeft', 'KeyA'], right: ['ArrowRight', 'KeyD'], gas: ['ArrowUp', 'KeyW'], brake: ['ArrowDown', 'KeyS'], slide: ['Space', 'ShiftLeft'] }, { gas: [7, 0], brake: [6], slide: [5, 1], left: [14], right: [15] });
  let mode = 'title', day = KIT.dayKey(), run, ghost = null, ghostIn = null, count = 0, W = 1, H = 1, dpr = 1, cap = 2, zoom = 1, cam = { x: S.W / 2, y: S.H / 2 }, shake = 0, kick = 0, shown = 0, t = 0;
  const bits = [], pops = [], skids = [];

  // ---------- picture ----------
  const fit = () => { dpr = Math.min(devicePixelRatio || 1, cap); W = innerWidth; H = innerHeight; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); zoom = Math.max(.52, Math.min(1.15, Math.max(W, H) / 1150)); };
  addEventListener('resize', fit); const tune = KIT.quality(store, [2, 1.5, 1], c => { cap = c; fit(); });

  // ---------- sounds: each is two or three layers, varied a little so repeats don't grate ----------
  const r = (a, b) => a + Math.random() * (b - a), SCALE = [523, 587, 659, 784, 880, 1047, 1175, 1319, 1568];
  const FX = { gem: n => { snd.tone(SCALE[clamp(n - 1, 0, 8)], .22, { v: .16 }); snd.tone(SCALE[clamp(n - 1, 0, 8)] * 2, .12, { v: .05, at: .03 }); }, hit: v => { snd.noise(.16, { f: 700, to: 160, v: .3 + v * .3, q: .6 }); snd.tone(r(100, 125), .2, { to: 45, v: .3, w: 'sine' }); }, boost: () => { snd.noise(.45, { f: 400, to: 3400, v: .22, q: .7 }); snd.tone(180, .3, { to: 520, v: .09, w: 'sawtooth' }); }, beep: () => snd.tone(440, .12, { v: .14 }), go: () => snd.tone(880, .35, { v: .16 }), over: () => snd.arp([523, 659, 784, 1047], .09, .35, { v: .13 }), best: () => snd.arp([523, 659, 784, 1047, 1319, 1568], .08, .5, { v: .13 }) };
  const engine = snd.hum('sawtooth', 55), tyres = snd.hum('noise', 1500);

  // ---------- events from the rules become things you see, hear and feel ----------
  const burst = (x, y, n, col, sp) => { for (let i = 0; i < n && bits.length < 260; i++) { const a = Math.random() * TAU, v = r(.3, 1) * sp; bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, d: r(.3, .7), s: r(3, 8), col }); } };
  function react(e) {
    if (e.k === 'gem') { burst(e.x, e.y, 14, '#ffc53a', 380); pops.push({ x: e.x, y: e.y, s: '+' + e.amt, t: 0, big: e.n > 3 }); snd.play('gem', () => FX.gem(e.n)); kick = Math.max(kick, .3); }
    else if (e.k === 'hit') { const v = clamp(e.v / 500, 0, 1); shake = Math.max(shake, .35 + v * .65); if (!calm) loop.freeze = .04 + v * .05; burst(run.x, run.y, 18, '#fff4dd', 420); snd.play('hit', () => FX.hit(v), .1); try { input.kind === 'touch' && navigator.vibrate && navigator.vibrate(30); } catch { } }
    else if (e.k === 'boost') { kick = 1; snd.play('boost', FX.boost); }
    else if (e.k === 'over') finish();
  }

  // ---------- flow: title, 3-2-1, play, results, and one press back into the next try ----------
  const show = id => { for (const k of ['title', 'end']) $(k).hidden = k !== id; $('hud').hidden = !!id; $('touch').hidden = !!id || input.kind !== 'touch'; $('mute').hidden = !id; };
  function start() { mode = 'count'; count = 2.4; run = S.newRun(S.level(day)); const b = store.get('best:' + day); ghostIn = b && b.v === S.VERSION ? KIT.unpack(b.rep) : null; ghost = ghostIn && S.newRun(S.level(day)); bits.length = pops.length = skids.length = 0; shown = 0; cam.x = run.x; cam.y = run.y; loop.acc = 0; input.release(); show(null); document.activeElement && document.activeElement.blur(); }
  function finish() {
    mode = 'end'; const old = store.get('best:' + day), better = !old || old.v !== S.VERSION || run.score > old.score; if (better) store.set('best:' + day, { score: run.score, v: S.VERSION, rep: KIT.pack(run.inputs) });
    $('final').textContent = run.score.toLocaleString(); $('delta').textContent = !old ? 'Your first score today. Your ghost will race you now.' : better ? `New best! ${(run.score - old.score).toLocaleString()} more than before` : `${(old.score - run.score).toLocaleString()} short of your best`; snd.play('end', better && old ? FX.best : FX.over);
    setTimeout(() => { if (mode === 'end') { show('end'); $('again').focus({ preventScroll: true }); } }, 650);   // a beat to see how it ended before the menu covers it
  }
  function home() { mode = 'title'; run = S.newRun(S.level(day)); ghost = null; show('title'); }
  $('go').onclick = $('again').onclick = start; $('home').onclick = home; $('mute').onclick = () => { snd.start(); snd.mute(snd.on); store.set('mute', !snd.on); $('mute').textContent = snd.on ? 'Sound on' : 'Sound off'; };
  if (!snd.on) $('mute').textContent = 'Sound off';
  addEventListener('keydown', e => { if (e.code === 'KeyR' && !e.repeat && (mode === 'play' || mode === 'end')) start(); if (e.code === 'Escape' && mode !== 'title') home(); });
  input.button($('bGas'), 'gas'); input.button($('bSlide'), 'slide'); input.stick($('zone'), $('knob'));
  const how = () => { $('how').innerHTML = input.kind === 'touch' ? 'Slide your left thumb to steer. Hold <b>GAS</b>, hold <b>SLIDE</b> in corners, let go for a boost.' : input.kind === 'pad' ? 'Stick steers, <kbd>RT</kbd> is gas. Hold <kbd>RB</kbd> to slide, let go for a boost.' : '<kbd>W A S D</kbd> or arrows to drive. Hold <kbd>Space</kbd> to slide, let go for a boost.'; if (mode === 'play' || mode === 'count') $('touch').hidden = input.kind !== 'touch'; }; input.on = how;

  let part = 0;
  function buttons() {   // turn whatever the player is using into the rules' buttons
    const ax = input.axis(), i = { left: input.down('left'), right: input.down('right'), gas: input.down('gas'), brake: input.down('brake'), slide: input.down('slide') };
    if (!i.left && !i.right && Math.abs(ax.x) > .12) { part += Math.min(1, Math.abs(ax.x) * 1.25); if (part >= 1) { part -= 1; if (ax.x < 0) i.left = true; else i.right = true; } } else part = 0;   // a half-tilted stick pulses the steering, so on/off rules still feel analog
    return S.enc(i);
  }
  function step() {
    if (mode === 'title') { if (run.over) run = S.newRun(S.level(day)); S.step(run, S.bot(run, 1)); run.ev.length = 0; return; }   // the bot plays behind the menu
    if (mode === 'count') { const a = Math.ceil(count / .8); count -= S.DT; const b = Math.ceil(count / .8); if (a !== b || !$('msg').textContent) { $('msg').textContent = b > 0 ? b : 'GO!'; snd.play('c' + b, b > 0 ? FX.beep : FX.go); } if (count <= 0) { mode = 'play'; setTimeout(() => $('msg').textContent = '', 500); } return; }
    if (mode !== 'play') return;
    S.step(run, buttons()); if (ghost && !ghost.over) { S.step(ghost, ghostIn[run.t - 1] || 0); ghost.ev.length = 0; }
    if (Math.abs(run.slip) > 90 && run.t % 2 === 0) { skids.push([run.x, run.y, run.h]); if (skids.length > 260) skids.shift(); }
    const ev = run.ev; run.ev = []; for (const e of ev) react(e);
  }

  // ---------- drawing ----------
  const disc = (x, y, q, col) => { g.fillStyle = col; g.beginPath(); g.arc(x, y, q, 0, TAU); g.fill(); };
  function car(c, a, col, alpha) {
    const x = lerp(c.px, c.x, a), y = lerp(c.py, c.y, a), h = c.ph + wrap(c.h - c.ph) * a; g.save(); g.globalAlpha = alpha; g.translate(x, y); g.rotate(h); if (alpha === 1) { g.fillStyle = '#0005'; g.fillRect(-24, -11, 50, 30); }
    g.fillStyle = '#17131f'; for (const [i, j] of [[-15, -16], [13, -16], [-15, 12], [13, 12]]) g.fillRect(i - 6, j - 1, 13, 6);
    g.fillStyle = '#17131f'; g.beginPath(); g.roundRect(-27, -15, 54, 30, 9); g.fill(); g.fillStyle = col; g.beginPath(); g.roundRect(-24, -12, 48, 24, 7); g.fill(); g.fillStyle = '#fff4dd'; g.fillRect(-20, -3, 40, 6); g.fillStyle = '#2a3450'; g.beginPath(); g.roundRect(-8, -9, 17, 18, 4); g.fill();
    if (c.charge > .3 && alpha === 1) { g.fillStyle = c.charge > .75 ? '#ff5a3c' : '#ffc53a'; for (const j of [-10, 10]) g.fillRect(-34 - Math.random() * 12, j - 3, 10, 6); } if (c.boost > 0) { g.fillStyle = '#ffc53a'; g.beginPath(); g.moveTo(-27, -8); g.lineTo(-48 - Math.random() * 22, 0); g.lineTo(-27, 8); g.fill(); } g.restore(); return [x, y];
  }
  function draw(a, dt) {
    t += dt; input.poll(); shake = Math.max(0, shake - dt * 2.4); kick = Math.max(0, kick - dt * 2);
    const px = lerp(run.px, run.x, a), py = lerp(run.py, run.y, a), z = zoom * (1 - kick * .05), vw = W / z, vh = H / z;
    // the camera looks ahead of the car, and stops at the edge of the arena
    const look = (p, v, size, view) => view >= size + 80 ? size / 2 : clamp(p + v * .32, view / 2 - 40, size - view / 2 + 40); cam.x = damp(cam.x, look(px, run.vx, S.W, vw), 5, dt); cam.y = damp(cam.y, look(py, run.vy, S.H, vh), 5, dt);
    const q = calm ? 0 : shake * shake * 16; g.setTransform(dpr, 0, 0, dpr, 0, 0); g.fillStyle = '#17131f'; g.fillRect(0, 0, W, H); g.translate(W / 2, H / 2); g.scale(z, z); g.translate(-cam.x + Math.sin(t * 71) * q, -cam.y + Math.sin(t * 89) * q);
    g.fillStyle = '#4a5a7a'; g.fillRect(0, 0, S.W, S.H); g.fillStyle = '#52648a'; for (let x = 0; x < S.W; x += 200) for (let y = (x / 200 % 2) * 200; y < S.H; y += 400) g.fillRect(x, y, 200, 200); g.lineWidth = 14; g.strokeStyle = '#fff4dd'; g.strokeRect(-7, -7, S.W + 14, S.H + 14);
    g.fillStyle = '#17131f'; skids.forEach(([x, y, h], i) => { g.globalAlpha = .32 * i / skids.length; const c = Math.cos(h), s = Math.sin(h); for (const j of [-11, 11]) g.fillRect(x - c * 16 - s * j - 3, y - s * 16 + c * j - 3, 7, 7); }); g.globalAlpha = 1;
    for (const p of run.level.posts) { disc(p.x + 5, p.y + 9, p.r, '#0004'); disc(p.x, p.y, p.r, '#17131f'); disc(p.x, p.y, p.r - 5, '#ff5a3c'); disc(p.x, p.y, p.r * .55, '#fff4dd'); disc(p.x, p.y, p.r * .28, '#ff5a3c'); }
    for (const o of run.gem) { const b = 1 + Math.sin(t * 5 + o.id) * .08; g.save(); g.translate(o.x, o.y); disc(0, 8, 15, '#0004'); g.scale(b, b); g.rotate(Math.PI / 4); g.fillStyle = '#17131f'; g.fillRect(-17, -17, 34, 34); g.fillStyle = '#ffc53a'; g.fillRect(-12, -12, 24, 24); g.fillStyle = '#fff4dd'; g.fillRect(-12, -12, 10, 10); g.restore(); }
    if (ghost && mode !== 'title') car(ghost, a, '#9ecbff', .35); car(run, a, '#2fb4a0', 1);
    for (let i = bits.length - 1; i >= 0; i--) { const b = bits[i]; b.t += dt; if (b.t > b.d) { bits.splice(i, 1); continue; } b.x += b.vx * dt; b.y += b.vy * dt; b.vx *= .94; b.vy *= .94; const s = b.s * (1 - b.t / b.d); g.fillStyle = b.col; g.fillRect(b.x - s, b.y - s, s * 2, s * 2); }
    g.textAlign = 'center'; for (let i = pops.length - 1; i >= 0; i--) { const p = pops[i]; p.t += dt; if (p.t > .8) { pops.splice(i, 1); continue; } g.globalAlpha = Math.min(1, (0.8 - p.t) * 4); g.font = `900 ${(p.big ? 44 : 32) * (1 + Math.max(0, .12 - p.t) * 4)}px system-ui`; g.lineWidth = 8; g.strokeStyle = '#17131f'; g.strokeText(p.s, p.x, p.y - 30 - p.t * 50); g.fillStyle = '#ffc53a'; g.fillText(p.s, p.x, p.y - 30 - p.t * 50); } g.globalAlpha = 1;
    // an arrow at the edge of the screen for every gem you can't see
    g.setTransform(dpr, 0, 0, dpr, 0, 0); for (const o of run.gem) { const x = (o.x - cam.x) * z + W / 2, y = (o.y - cam.y) * z + H / 2; if (x > 0 && y > 0 && x < W && y < H) continue; const an = Math.atan2(y - H / 2, x - W / 2), k = Math.min((W / 2 - 26) / Math.abs(Math.cos(an) || 1e-6), (H / 2 - 26) / Math.abs(Math.sin(an) || 1e-6)); g.save(); g.translate(W / 2 + Math.cos(an) * k, H / 2 + Math.sin(an) * k); g.rotate(an); g.fillStyle = '#17131f'; g.beginPath(); g.moveTo(18, 0); g.lineTo(-13, 16); g.lineTo(-13, -16); g.fill(); g.fillStyle = '#ffc53a'; g.beginPath(); g.moveTo(12, 0); g.lineTo(-9, 10); g.lineTo(-9, -10); g.fill(); g.restore(); }
    const live = mode === 'play', v = Math.hypot(run.vx, run.vy); engine.set(live ? .05 + v / 9000 : 0, 1 + v / 230 + (run.boost > 0 ? .5 : 0)); tyres.set(live ? clamp((Math.abs(run.slip) - 60) / 1400, 0, .16) : 0, 1 + Math.sin(t * 9) * .06); if (mode !== 'title') hud(dt); tune(dt, loop.avg);
  }
  const text = (id, s) => { const e = $(id); if (e._s !== s) { e._s = s; e.textContent = s; } };   // only touch the page when something changed
  function hud(dt) { shown = Math.ceil(damp(shown, run.score, 14, dt)); text('score', Math.min(shown, run.score).toLocaleString()); const left = Math.ceil(S.TIME - run.t / 60); text('time', String(left)); $('time').classList.toggle('low', left <= 10); const c = $('combo'); c.hidden = run.combo < 2; if (!c.hidden) { const s = 'x' + run.combo; if (c.firstChild.textContent !== s) c.firstChild.textContent = s; c.lastChild.style.transform = `scaleX(${clamp(run.comboT / S.TUNE.comboTime, 0, 1)})`; } }

  const loop = KIT.loop({ step, draw }); home(); how();
  setInterval(() => { const s = Math.floor(KIT.msToNextDay() / 1000), p = n => String(n).padStart(2, '0'); text('next', `New level in ${p(s / 3600 | 0)}:${p((s / 60 | 0) % 60)}:${p(s % 60)}`); if (mode === 'title' && KIT.dayKey() !== day) { day = KIT.dayKey(); home(); } }, 1000);
  // a handle for tests and for tuning from the browser console, e.g. SIM.TUNE.top = 700
  window.__game = { start, home, loop, input, get mode() { return mode; }, get run() { return run; }, skipCount() { count = 0; }, fast(sec, drive) { const n = Math.round(sec * 60); for (let i = 0; i < n && mode === 'play'; i++) { S.step(run, (drive || S.bot)(run)); const ev = run.ev; run.ev = []; for (const e of ev) react(e); } loop.freeze = 0; cam.x = run.x; cam.y = run.y; shown = run.score; } };
})();
