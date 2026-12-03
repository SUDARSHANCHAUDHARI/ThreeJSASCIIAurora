// Known-answer check for the timeline maths in ../index.html. It cuts the page's own activity timeline,
// shooting-star path and GLYPHS table out of the file (the block between "activity timeline" and "renderer")
// and runs them in Node. What must hold:
// 1. Quiet arcs: before the ramp (c <= 1.5 s) and after the fade (c >= 28 s) the strength is exactly 0.42,
//    so the HUD reads aurora 42%, kp 2. On the active plateau (4..21 s) it stays within 1.14 ± 0.17.
// 2. The breakup surge peaks at c = 3.6 s with value 1, at x = 0.81, and lifts kp to 7. Crowns peak at 9 s and
//    the pink lower edge at 12.5 s.
// 3. The loop is 32 s, also for negative times: activity(-1) is activity(31). JavaScript's % keeps the sign of
//    t, so this needs the double wrap ((t % LOOP) + LOOP) % LOOP.
// 4. A shooting star lives 0.9 s, starting 0.8 s into each 5.5 s slot; its fade peaks at 1 half-way, its head
//    moves at 0.55 scene units per second on a unit heading 0.35..0.70 rad below the horizontal, starting in
//    x = A·[0.2, 0.8], y = [0.80, 0.95].
// 5. GLYPHS has 8 brightness levels per class, and a class stored in an 8-bit alpha as (cls + 0.5) / NCLS reads
//    back as the same class (also one byte off), which is how the star count is read from the GPU.
// Usage: node timeline-check.mjs          (checks the page)
//        control: node control-timeline.mjs (single wrap t % LOOP; must fail)
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const html = readFileSync(fileURLToPath(new URL('../index.html', import.meta.url)), 'utf8');

export function pageTimelineCode() {
  const m = html.match(/\/\/ -+ activity timeline[\s\S]*?(?=\/\/ -+ renderer)/);
  assert.ok(m, 'activity timeline block not found in index.html');
  const g = html.match(/const GLYPHS = \[[\s\S]*?\];/);
  assert.ok(g, 'GLYPHS not found in index.html');
  return `${m[0]}\n${g[0]}`;
}

const near = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol;

export function check(code) {
  const { LOOP, SHOOT_EVERY, SHOOT_LIFE, activity, shootingStar, GLYPHS } =
    new Function(`${code}; return { LOOP, SHOOT_EVERY, SHOOT_LIFE, activity, shootingStar, GLYPHS };`)();
  assert.equal(LOOP, 32);

  // 1. quiet arcs and plateau
  for (const c of [0, 0.5, 1.5, 28, 30, 31.9]) {
    const a = activity(c);
    assert.ok(near(a.act, 0.42), `t=${c}: strength ${a.act}, expected 0.42`);
    assert.equal(a.pct, 42, `t=${c}: aurora ${a.pct}%`);
    assert.equal(a.kp, 2, `t=${c}: kp ${a.kp}`);
  }
  for (let c = 4; c <= 21; c += 0.25) {
    const a = activity(c);
    assert.ok(a.act >= 0.97 && a.act <= 1.31, `t=${c}: plateau strength ${a.act}`);
    assert.ok(a.pct >= 97, `t=${c}: plateau aurora ${a.pct}%`);
  }

  // 2. surge, crowns, pink edge
  const s = activity(3.6);
  assert.ok(near(s.surge, 1) && near(s.surgeX, 0.81), `surge ${s.surge} at x ${s.surgeX}`);
  assert.equal(s.kp, 7, `kp at the surge peak ${s.kp}`);
  assert.ok(near(activity(9).crown, 1, 1e-6), `crown at 9 s ${activity(9).crown}`);
  assert.ok(near(activity(12.5).pinkEdge, 1), `pink edge at 12.5 s ${activity(12.5).pinkEdge}`);

  // 3. loop, including negative time; ranges
  for (let t = -40; t <= 40; t += 0.37) {
    const a = activity(t), b = activity(t + LOOP), w = activity(((t % LOOP) + LOOP) % LOOP);
    for (const k of ['act', 'crown', 'pinkEdge', 'surge', 'pct', 'kp']) {
      assert.ok(near(a[k], b[k], 1e-6) && near(a[k], w[k], 1e-6), `t=${t.toFixed(2)}: ${k} ${a[k]} vs loop ${b[k]} / ${w[k]}`);
    }
    assert.ok(Number.isInteger(a.kp) && a.kp >= 0 && a.kp <= 9, `kp ${a.kp}`);
    assert.ok(Number.isInteger(a.pct) && a.pct >= 0 && a.pct <= 100, `pct ${a.pct}`);
  }

  // 4. shooting stars
  const A = 1.6;
  let seen = 0;
  for (let n = 0; n < 200; n++) {
    const t0 = n * SHOOT_EVERY + 0.8;
    for (const off of [-0.05, SHOOT_LIFE + 0.05]) assert.equal(shootingStar(t0 + off, A)[4], 0, `star ${n} visible outside its window`);
    const [x0, y0, dx, dy] = shootingStar(t0 + 1e-9, A);
    const mid = shootingStar(t0 + SHOOT_LIFE / 2, A);
    assert.ok(near(mid[4], 1, 1e-9), `star ${n}: fade ${mid[4]} half-way`);
    assert.ok(near(Math.hypot(dx, dy), 1) && dy <= -Math.sin(0.35) + 1e-12 && dy >= -Math.sin(0.70) - 1e-12, `star ${n}: heading ${dx}, ${dy}`);
    assert.ok(x0 >= 0.2 * A - 1e-6 && x0 <= 0.8 * A + 1e-6 && y0 >= 0.80 - 1e-6 && y0 <= 0.95 + 1e-6, `star ${n}: starts at ${x0}, ${y0}`);
    assert.ok(near(Math.hypot(mid[0] - x0, mid[1] - y0), 0.55 * SHOOT_LIFE / 2, 1e-6), `star ${n}: head speed`);
    seen++;
  }

  // 5. glyph table and the class stored in alpha
  assert.equal(GLYPHS.length, 10, 'ten cell classes');
  for (const row of GLYPHS) assert.equal([...row].length, 8, `glyph row "${row}" needs 8 levels`);
  const NCLS = GLYPHS.length;
  for (let cls = 0; cls < NCLS; cls++) {
    const byte = Math.round(((cls + 0.5) / NCLS) * 255);
    for (const b of [byte - 1, byte, byte + 1]) assert.equal(Math.floor((b / 255) * NCLS), cls, `class ${cls} reads back wrong from byte ${b}`);
  }
  return { surgeKp: s.kp, stars: seen, classes: NCLS };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const r = check(pageTimelineCode());
  console.log('quiet arcs 0.42 (aurora 42%, kp 2); plateau 0.97..1.31; surge peak 1 at 3.6 s, x 0.81, kp ' + r.surgeKp);
  console.log('32 s loop holds for -40..40 s, negative time included; kp 0..9, aurora 0..100%');
  console.log(`${r.stars} shooting stars: 0.9 s window, fade peak 1, unit heading 0.35..0.70 rad down, speed 0.55`);
  console.log(`GLYPHS: ${r.classes} classes x 8 levels; class in 8-bit alpha reads back exactly (±1 byte): ok`);
}
