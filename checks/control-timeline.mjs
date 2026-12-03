// Control for timeline-check.mjs: the same check with the loop wrap reduced to t % LOOP (the easy mistake;
// JavaScript's % keeps the sign of t, so negative times leave the loop). It must fail.
import { check, pageTimelineCode } from './timeline-check.mjs';

const good = '((t % LOOP) + LOOP) % LOOP';
const code = pageTimelineCode();
if (!code.includes(good)) {
  console.error('control could not find the loop wrap in index.html; update the control');
  process.exit(2);
}
check(code.replace(good, 't % LOOP'));
console.log('control passed: timeline-check cannot tell a broken loop wrap');
