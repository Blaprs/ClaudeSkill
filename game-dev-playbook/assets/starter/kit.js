// kit.js: the parts every small browser game needs. No dependencies, no build step.
// Loads with a plain <script> tag, by double-clicking the page, or in Node through import('./kit.js').
(function (G) {
  'use strict';
  const K = G.KIT = {}, has = typeof window !== 'undefined';

  // ---------- maths ----------
  K.clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  K.lerp = (a, b, t) => a + (b - a) * t;
  K.wrap = a => Math.atan2(Math.sin(a), Math.cos(a));                       // any angle to -PI..PI
  K.damp = (a, b, rate, dt) => a + (b - a) * (1 - Math.exp(-rate * dt));    // smoothing that is the same at 30 and 144 fps

  // ---------- seeded randomness: same seed, same game, for everybody ----------
  K.hash = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
  K.rng = a => () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

  // ---------- one worldwide day ----------
  K.dayKey = (tz = 'America/Los_Angeles', ms = Date.now()) => new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(ms));
  // binary search instead of "midnight minus now", because a day is 23 or 25 hours long when the clocks change
  K.msToNextDay = (tz, now = Date.now()) => { const day = K.dayKey(tz, now); let lo = now, hi = now + 26 * 3600e3; while (hi - lo > 500) { const mid = (lo + hi) / 2; if (K.dayKey(tz, mid) === day) lo = mid; else hi = mid; } return hi - now; };

  // ---------- replays: one byte of buttons per tick, run-length packed ----------
  K.pack = a => { let s = ''; for (let i = 0; i < a.length;) { let n = 1; while (i + n < a.length && a[i + n] === a[i] && n < 255) n++; s += String.fromCharCode(a[i], n); i += n; } return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
  K.unpack = s => { const b = atob(s.replace(/-/g, '+').replace(/_/g, '/')), out = []; for (let i = 0; i + 1 < b.length; i += 2) for (let k = b.charCodeAt(i + 1); k > 0; k--) out.push(b.charCodeAt(i)); return out; };

  // ---------- saves: storage can be missing, full, blocked or edited, so every access is guarded ----------
  K.store = name => ({
    get(k, d = null) { try { const v = JSON.parse(localStorage.getItem(name + ':' + k)); return v ?? d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(name + ':' + k, JSON.stringify(v)); return true; } catch { return false; } }
  });
  if (!has) return;

  // ---------- the loop: fixed steps for the rules, free frame rate for the picture ----------
  // step() always runs at 60 per second. draw(alpha, dt) gets how far we are into the next step, to blend positions.
  K.loop = ({ step, draw, dt = 1 / 60, error }) => {
    const L = { acc: 0, scale: 1, freeze: 0, held: false, last: performance.now(), avg: 16 }; let bad = 0;
    const turn = now => {
      const real = Math.max(0, Math.min(.1, (now - L.last) / 1000)); L.last = now;   // a background tab must not cause a giant catch-up
      if (real > 0 && real < .09) L.avg += (real * 1000 - L.avg) * .02;
      let d = real * L.scale; if (L.freeze > 0) { L.freeze -= real; d = 0; }          // freeze = hit-stop
      if (!L.held) { L.acc += d; let n = 0; while (L.acc >= dt && n++ < 6) { L.acc -= dt; step(dt); if (L.held) { L.acc = 0; break; } } if (n > 6) L.acc = 0; }
      draw(K.clamp(L.acc / dt, 0, 1), real);
    };
    const frame = now => { requestAnimationFrame(frame); try { turn(now); bad = 0; } catch (e) { if (++bad === 1) { console.error(e); error && error(e); } } };   // one broken frame must not end the game
    document.addEventListener('visibilitychange', () => { L.last = performance.now(); L.acc = 0; });
    requestAnimationFrame(frame); return L;
  };

  // ---------- input: keyboard, gamepad and touch all end up in the same few flags ----------
  // binds: { left: ['ArrowLeft','KeyA'], ... }. Touch: call input.button(el, 'gas') and input.stick(el).
  K.input = (binds, pad = {}) => {
    const keys = new Set(), held = {}, I = { ax: 0, ay: 0, kind: matchMedia('(pointer: coarse)').matches ? 'touch' : 'keys', on: null }, padOn = {}; let pax = 0, pay = 0, stickId = null;
    const typing = e => /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName || ''), all = new Set(Object.values(binds).flat());
    const kind = k => { if (I.kind !== k) { I.kind = k; I.on && I.on(k); } };
    addEventListener('keydown', e => { if (typing(e) || e.ctrlKey || e.metaKey) return; if (all.has(e.code) && e.target.tagName !== 'BUTTON') e.preventDefault(); keys.add(e.code); kind('keys'); });   // e.code = position, so WASD works on AZERTY
    addEventListener('keyup', e => keys.delete(e.code));
    const drop = id => { for (const k in held) held[k].delete(id); if (id === stickId) { stickId = null; I.ax = I.ay = 0; } };
    I.release = () => { keys.clear(); for (const k in held) held[k].clear(); stickId = null; I.ax = I.ay = 0; };
    for (const n of ['blur', 'pagehide', 'orientationchange']) addEventListener(n, I.release);
    document.addEventListener('visibilitychange', () => document.hidden && I.release());
    for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => drop(e.pointerId), true);
    addEventListener('touchend', e => { if (!e.touches.length) { for (const k in held) held[k].clear(); stickId = null; I.ax = I.ay = 0; } }, { capture: true, passive: true });   // no finger on the glass = nothing can be held
    I.button = (el, k) => { held[k] = held[k] || new Set(); el.addEventListener('pointerdown', e => { e.preventDefault(); kind('touch'); held[k].add(e.pointerId); el.classList.add('on'); }); for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => setTimeout(() => el.classList.toggle('on', held[k].size > 0)), true); };
    // the stick appears wherever the thumb lands inside el; the thumb may wander off and still steer
    I.stick = (el, knob, R = 52) => { let x0 = 0, y0 = 0; el.addEventListener('pointerdown', e => { e.preventDefault(); kind('touch'); stickId = e.pointerId; x0 = e.clientX; y0 = e.clientY; knob && (knob.style.cssText = `left:${x0}px;top:${y0}px;opacity:1`); });
      addEventListener('pointermove', e => { if (e.pointerId !== stickId) return; const dx = e.clientX - x0, dy = e.clientY - y0, m = Math.hypot(dx, dy) || 1, k = Math.min(1, m / R); I.ax = dx / m * k; I.ay = dy / m * k; knob && knob.style.setProperty('--k', `translate(${I.ax * R}px,${I.ay * R}px)`); });
      for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => { if (stickId === null && knob) { knob.style.opacity = 0; knob.style.setProperty('--k', 'none'); } }); };
    I.poll = () => { let p = null; try { p = [...navigator.getGamepads()].find(q => q && q.connected && q.mapping === 'standard'); } catch { } for (const k in pad) padOn[k] = !!p && pad[k].some(b => p.buttons[b] && p.buttons[b].pressed); const dz = v => Math.abs(v) < .2 ? 0 : (v - Math.sign(v) * .2) / .8; pax = p ? dz(p.axes[0]) : 0; pay = p ? dz(p.axes[1]) : 0; if (p && (pax || pay || Object.values(padOn).some(Boolean))) kind('pad'); };
    I.down = k => (binds[k] || []).some(c => keys.has(c)) || !!padOn[k] || !!(held[k] && held[k].size);
    I.axis = () => ({ x: I.ax || pax, y: I.ay || pay });
    return I;
  };

  // ---------- sound: synthesised, so there is nothing to download ----------
  K.audio = (opt = {}) => {
    const A = { ctx: null, on: opt.on !== false }, last = {}; let out, nb;
    A.start = () => { try { if (!A.ctx) { const c = A.ctx = new (window.AudioContext || window.webkitAudioContext)(), comp = c.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 5; comp.connect(c.destination); out = c.createGain(); out.gain.value = A.on ? .7 : 0; out.connect(comp); nb = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } if (A.ctx.state !== 'running') A.ctx.resume(); } catch { A.ctx = null; } };
    for (const n of ['touchend', 'click', 'keydown']) addEventListener(n, () => A.start(), { capture: true, passive: true });   // iPhones only allow sound to start inside touchend or click
    document.addEventListener('visibilitychange', () => { if (A.ctx) document.hidden ? A.ctx.suspend() : A.ctx.resume(); });
    A.mute = m => { A.on = !m; if (out) out.gain.value = m ? 0 : .7; };
    const env = (g, t, d, v, a) => { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0008, t + d); };
    A.tone = (f, d, o = {}) => { const c = A.ctx; if (!c || !A.on) return; const t = c.currentTime + (o.at || 0), s = c.createOscillator(), g = c.createGain(); s.type = o.w || 'triangle'; s.frequency.setValueAtTime(f, t); if (o.to) s.frequency.exponentialRampToValueAtTime(o.to, t + d); env(g, t, d, o.v ?? .15, o.a || .006); s.connect(g); g.connect(out); s.start(t); s.stop(t + d + .02); };
    A.noise = (d, o = {}) => { const c = A.ctx; if (!c || !A.on) return; const t = c.currentTime + (o.at || 0), s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = nb; s.loop = true; f.type = o.t || 'bandpass'; f.frequency.setValueAtTime(o.f || 1200, t); if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, t + d); f.Q.value = o.q || .8; env(g, t, d, o.v ?? .2, o.a || .004); s.connect(f); f.connect(g); g.connect(out); s.start(t, Math.random()); s.stop(t + d + .02); };
    A.arp = (n, gap, d, o = {}) => n.forEach((f, i) => A.tone(f, d, { ...o, at: (o.at || 0) + i * gap }));
    // a sound that keeps playing (engine, tyres, wind): call set(volume, pitch) every frame
    A.hum = (type, f0) => { let s, g, f; return { set(v, k = 1) { const c = A.ctx; if (!c) return; if (!s) { g = c.createGain(); g.gain.value = 0; f = c.createBiquadFilter(); if (type === 'noise') { s = c.createBufferSource(); s.buffer = nb; s.loop = true; f.type = 'bandpass'; f.Q.value = 1.2; } else { s = c.createOscillator(); s.type = type; f.type = 'lowpass'; f.frequency.value = 900; } s.connect(f); f.connect(g); g.connect(out); s.start(); } const t = c.currentTime; g.gain.setTargetAtTime(v, t, .04); (type === 'noise' ? f.frequency : s.frequency).setTargetAtTime(f0 * k, t, .04); } }; };
    A.play = (n, fx, gap = .03) => { const c = A.ctx; if (!c || !A.on || (last[n] && c.currentTime - last[n] < gap)) return; last[n] = c.currentTime; fx(); };   // stops ten identical hits in one frame from clipping
    return A;
  };

  // ---------- picture quality: only lower it when the device is really struggling, and remember ----------
  // steps: best first. A step that did not help is undone, going back up is tried once, and the choice is kept for a week.
  K.quality = (store, steps, apply) => {
    const q = store.get('quality'); let lev = q && Date.now() - q[1] < 6048e5 ? K.clamp(q[0] | 0, 0, steps.length - 1) : 0, t = 0, was = 0, good = 0, stop = 0;
    const set = n => { lev = n; store.set('quality', [n, Date.now()]); apply(steps[n], n); }; apply(steps[lev], lev);
    return (dt, avg) => {                                             // call every frame with the average frame time in ms
      if ((t += dt) < 4) return; t = 0;
      if (was && avg > was * .93) { was = 0; stop++; set(lev - 1); }
      else if (avg > 23 && lev < steps.length - 1 && stop < 2) { was = avg; good = 0; set(lev + 1); }
      else { was = 0; good = avg < 17.5 ? good + 1 : 0; if (good > 7 && lev > 0 && stop < 1) { good = 0; stop++; set(lev - 1); } }
    };
  };

  // ---------- crash notes ----------
  K.report = send => { let n = 0; const f = m => { if (n++ < 5) try { send(String(m).slice(0, 400)); } catch { } }; addEventListener('error', e => e.message && f(e.message + ' @' + (e.filename || '').split('/').pop() + ':' + e.lineno)); addEventListener('unhandledrejection', e => f('promise: ' + (e.reason && (e.reason.stack || e.reason.message) || e.reason))); return f; };
})(typeof globalThis !== 'undefined' ? globalThis : this);
