// r170 check for ../index.html, against three.js r170 itself (./vendor/three.module.js).
// 1. The import map pins both entries to three@0.170.0, and the vendored module is revision 170.
// 2. Every THREE.<name> the page's module script uses is exported by r170 (catches APIs removed after r160,
//    such as the old texture encodings).
// 3. The page's two fragment shaders are written with gl_FragColor and texture2D; r170 still maps those for a
//    ShaderMaterial (its GLSL3 prefix), read from the r170 source rather than restated here.
// Usage: node api-check.mjs           (checks the page)
//        control: node control-api.mjs (adds a reference to THREE.sRGBEncoding, removed in r162; must fail)
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import * as THREE from './vendor/three.module.js';

const here = (p) => fileURLToPath(new URL(p, import.meta.url));
const html = readFileSync(here('../index.html'), 'utf8');

export function pageModuleScript() {
  const m = html.match(/<script type="module">([\s\S]*?)<\/script>/);
  assert.ok(m, 'module script not found in index.html');
  return m[1];
}

export function check(script) {
  assert.equal(THREE.REVISION, '170', `vendor is r${THREE.REVISION}; fetch three@0.170.0`);
  const map = JSON.parse(html.match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]).imports;
  assert.equal(map.three, 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js', 'import map "three" not pinned to r170');
  assert.equal(map['three/addons/'], 'https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/', 'import map "three/addons/" not pinned to r170');

  const used = [...new Set([...script.matchAll(/THREE\.([A-Za-z_$][\w$]*)/g)].map((m) => m[1]))].sort();
  assert.ok(used.length > 0, 'no THREE.* references found');
  const missing = used.filter((name) => !(name in THREE));
  assert.deepEqual(missing, [], `not exported by three.js r170: ${missing.join(', ')}`);

  const three = readFileSync(here('./vendor/three.module.js'), 'utf8');
  assert.ok(three.includes("'#define gl_FragColor pc_fragColor'") && three.includes("'#define texture2D texture',"),
    'r170 no longer maps gl_FragColor / texture2D for ShaderMaterial; port the page shaders to GLSL 3');
  assert.ok(/gl_FragColor/.test(script) && /texture2D/.test(script), 'page shaders changed; re-check what this test should assert');
  return used;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const used = check(pageModuleScript());
  console.log('import map pinned to three@0.170.0; vendor REVISION 170');
  console.log(`${used.length} THREE names used by the page, all exported by r170: ${used.join(' ')}`);
  console.log('r170 ShaderMaterial prefix still maps gl_FragColor and texture2D: ok');
}
