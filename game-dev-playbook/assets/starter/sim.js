// sim.js: the rules of the game and nothing else. No drawing, no sound, no clock, no Math.random().
// Same seed + same inputs = same run, on any device. That one property gives you replays, ghosts,
// score checking, automatic testing and fair daily levels almost for free.
(function (G) {
  'use strict';
  const { clamp, rng, hash } = G.KIT, S = G.SIM = {};
  S.VERSION = 1;                                     // raise this when the handling or scoring changes; store it with every replay
  const DT = S.DT = 1 / 60, W = S.W = 1600, H = S.H = 1000, R = S.R = 20, TIME = S.TIME = 45;
  const Q = 8192, q = v => Math.round(v * Q) / Q;    // rounding the state hides tiny differences between browsers' sin/cos

  // every number you will want to tune, in one place
  S.TUNE = { accel: 760, top: 520, brake: 1100, turn: 3.5, grip: 7.5, slideGrip: 1.5, slideTurn: 1.4, boost: 260, boostTime: .7, wallKeep: .35, hardHit: 230, comboTime: 2.6 };

  // buttons as bits, so a whole run is one small number per tick
  S.enc = i => (i.left ? 1 : 0) | (i.right ? 2 : 0) | (i.gas ? 4 : 0) | (i.brake ? 8 : 0) | (i.slide ? 16 : 0);
  S.dec = v => ({ left: !!(v & 1), right: !!(v & 2), gas: !!(v & 4), brake: !!(v & 8), slide: !!(v & 16) });

  S.level = seedText => {
    const r = rng(hash(seedText)), posts = [];
    for (let k = 0; k < 400 && posts.length < 11; k++) {
      const p = { x: 140 + r() * (W - 280), y: 140 + r() * (H - 280), r: 26 + r() * 38 };
      if (Math.hypot(p.x - W / 2, p.y - H / 2) < 190) continue;                                  // keep the start clear
      if (posts.every(o => Math.hypot(o.x - p.x, o.y - p.y) > o.r + p.r + R * 5)) posts.push(p); // always leave room to drive between
    }
    return { seed: seedText, posts };
  };

  S.newRun = level => {
    const run = { level, r: rng(hash(level.seed + '/gems')), t: 0, over: false, score: 0, combo: 0, comboT: 0, best: 0, gems: 0, hits: 0, ev: [], inputs: [], gem: [],
      x: W / 2, y: H / 2, h: -Math.PI / 2, vx: 0, vy: 0, px: W / 2, py: H / 2, ph: -Math.PI / 2, yaw: 0, slip: 0, charge: 0, boost: 0, hitCd: 0 };
    for (let i = 0; i < 3; i++) addGem(run); return run;
  };
  function addGem(run) {
    for (let k = 0; k < 200; k++) {
      const x = 70 + run.r() * (W - 140), y = 70 + run.r() * (H - 140);
      if (Math.hypot(x - run.x, y - run.y) < 260 || run.gem.some(g => Math.hypot(g.x - x, g.y - y) < 220) || run.level.posts.some(p => Math.hypot(p.x - x, p.y - y) < p.r + R * 2.4)) continue;
      run.gem.push({ x, y, id: run.gems + run.gem.length }); return;
    }
  }

  S.step = (run, bits) => {
    if (run.over) return; const c = run, i = S.dec(bits), T = S.TUNE; run.inputs.push(bits); run.t++;
    c.px = c.x; c.py = c.y; c.ph = c.h; c.hitCd -= DT; c.boost = Math.max(0, c.boost - DT);
    // arcade handling: split the velocity into along-the-nose and sideways, and let grip eat the sideways part
    const fx = Math.cos(c.h), fy = Math.sin(c.h); let f = c.vx * fx + c.vy * fy, s = -c.vx * fy + c.vy * fx;
    const steer = (i.right ? 1 : 0) - (i.left ? 1 : 0), slide = i.slide && f > 120, top = T.top + (c.boost > 0 ? T.boost : 0);
    if (i.gas || c.boost > 0) f += T.accel * (c.boost > 0 ? 1.8 : 1) * Math.max(0, 1 - Math.max(0, f) / top) * DT;
    if (i.brake) f -= (f > 0 ? T.brake : f > -170 ? 420 : 0) * DT; else if (!i.gas) f -= f * .9 * DT;
    const want = steer * T.turn * (slide ? T.slideTurn : 1) * clamp(Math.abs(f) / 130, 0, 1) * (f < 0 ? -1 : 1);
    c.yaw += (want - c.yaw) * Math.min(1, DT * 12); c.h += c.yaw * DT;
    const keep = Math.exp(-(slide ? T.slideGrip : T.grip) * DT), lost = Math.abs(s) * (1 - keep); s *= keep; f += Math.sign(f) * lost * .55;   // give some of the slide back as speed, so sliding feels good and not like braking
    c.slip = s; if (slide && Math.abs(s) > 60) c.charge = Math.min(1, c.charge + DT * .9);
    if (!i.slide) { if (c.charge > .3) { c.boost = T.boostTime * c.charge + .15; run.ev.push({ k: 'boost', v: c.charge }); } c.charge = 0; }
    c.vx = fx * f - fy * s; c.vy = fy * f + fx * s; c.x += c.vx * DT; c.y += c.vy * DT;
    // walls and posts: push out along the normal, drop the inward speed, keep the rest
    const hit = (nx, ny, d) => { c.x += nx * d; c.y += ny * d; const vn = c.vx * nx + c.vy * ny; if (vn >= 0) return; c.vx -= nx * vn * (1 + T.wallKeep); c.vy -= ny * vn * (1 + T.wallKeep); if (-vn > T.hardHit && c.hitCd <= 0) { c.hitCd = .5; run.hits++; run.combo = 0; run.comboT = 0; run.ev.push({ k: 'hit', v: -vn }); } };
    if (c.x < R) hit(1, 0, R - c.x); if (c.x > W - R) hit(-1, 0, c.x - W + R); if (c.y < R) hit(0, 1, R - c.y); if (c.y > H - R) hit(0, -1, c.y - H + R);
    for (const p of run.level.posts) { const dx = c.x - p.x, dy = c.y - p.y, d = Math.hypot(dx, dy) || 1e-6; if (d < p.r + R) hit(dx / d, dy / d, p.r + R - d); }
    // gems and the combo
    if (run.comboT > 0 && (run.comboT -= DT) <= 0) { run.combo = 0; run.ev.push({ k: 'drop' }); }
    for (let k = run.gem.length - 1; k >= 0; k--) { const g = run.gem[k]; if (Math.hypot(g.x - c.x, g.y - c.y) > R + 24) continue; run.gem.splice(k, 1); run.gems++; run.combo = Math.min(9, run.combo + 1); run.best = Math.max(run.best, run.combo); run.comboT = T.comboTime; const amt = 100 * run.combo; run.score += amt; run.ev.push({ k: 'gem', x: g.x, y: g.y, amt, n: run.combo }); addGem(run); }
    for (const k of ['x', 'y', 'h', 'vx', 'vy', 'yaw', 'charge', 'boost', 'comboT']) c[k] = q(c[k]);
    if (run.t >= TIME * 60) { run.over = true; run.ev.push({ k: 'over' }); }
  };

  // play recorded inputs back: used for ghosts, for "watch run", and on a server to check a score
  S.replay = (seedText, inputs) => { const run = S.newRun(S.level(seedText)); for (const b of inputs) { S.step(run, b); run.ev.length = 0; if (run.over) break; } return run; };

  // a computer driver. It is the menu demo, the difficulty meter and the "is this level beatable" test in one
  S.bot = (run, skill = 1) => {
    let g = null, bd = 1e9; for (const o of run.gem) { const d = Math.hypot(o.x - run.x, o.y - run.y); if (d < bd) { bd = d; g = o; } } if (!g) return 4;
    let tx = g.x - run.x, ty = g.y - run.y; const m = Math.hypot(tx, ty) || 1; tx /= m; ty /= m;
    for (const p of run.level.posts) { const dx = p.x - run.x, dy = p.y - run.y, along = dx * tx + dy * ty, side = -dx * ty + dy * tx, room = p.r + R + 26; if (along > 0 && along < Math.min(bd, 300) && Math.abs(side) < room) { const k = (room - Math.abs(side)) / room * 1.5 * (side > 0 ? -1 : 1); tx += -ty * k; ty += tx * k; } }
    const e = G.KIT.wrap(Math.atan2(ty, tx) - run.h), v = Math.hypot(run.vx, run.vy);
    return S.enc({ left: e < -.07, right: e > .07, gas: Math.abs(e) < 1.7 || v < 140, brake: Math.abs(e) > 1.2 && v > 330 * skill, slide: Math.abs(e) > .6 && v > 250 && bd > 130 });
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
