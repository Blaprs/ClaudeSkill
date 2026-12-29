// node test.mjs : plays the game without a screen. Run it after every change to sim.js.
import './kit.js'; import './sim.js';
const { SIM: S, KIT: K } = globalThis; let bad = 0; const ok = (name, pass, note = '') => { console.log(`${pass ? 'ok  ' : 'FAIL'} ${name}${note ? '  ' + note : ''}`); if (!pass) bad++; };
const play = (seed, drive) => { const run = S.newRun(S.level(seed)); while (!run.over) { S.step(run, drive(run)); run.ev.length = 0; } return run; };
const inside = r => r.x >= S.R - 1 && r.x <= S.W - S.R + 1 && r.y >= S.R - 1 && r.y <= S.H - S.R + 1 && [r.x, r.y, r.h, r.vx, r.vy].every(Number.isFinite);

const days = Array.from({ length: 30 }, (_, i) => `2030-01-${String(i + 1).padStart(2, '0')}`), runs = days.map(d => play(d, r => S.bot(r)));
ok('every day can be played well', runs.every(r => r.gems >= 12), `gems ${Math.min(...runs.map(r => r.gems))} to ${Math.max(...runs.map(r => r.gems))}`);
const sc = runs.map(r => r.score).sort((a, b) => a - b); ok('days are about equally hard', sc.at(-3) / sc[2] < 4, `scores ${sc[0]} / ${sc[15]} / ${sc.at(-1)}`);
ok('a replay gives the same run', runs.every((r, i) => { const b = S.replay(days[i], K.unpack(K.pack(r.inputs))); return b.score === r.score && b.x === r.x && b.y === r.y; }), `${K.pack(runs[0].inputs).length} characters for a whole run`);

const rnd = K.rng(7); let out = 0; for (let k = 0; k < 40; k++) { let b = 0; const run = S.newRun(S.level('monkey' + k)); while (!run.over) { if (rnd() < .08) b = Math.floor(rnd() * 32); S.step(run, b); if (!inside(run)) { out++; break; } } }
ok('random button mashing never breaks it', out === 0);
const idle = play(days[0], () => 0), circle = play(days[0], () => S.enc({ gas: 1, right: 1, slide: 1 })), good = runs[0];
ok('doing nothing scores nothing', idle.score === 0); ok('circling in place is not a strategy', circle.score < good.score * .5, `${circle.score} against ${good.score}`);
process.exit(bad ? 1 : 0);
