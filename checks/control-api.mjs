// Control for api-check.mjs: the page script plus one line from the r160 era, using THREE.sRGBEncoding
// (removed in r162). It must fail.
import { check, pageModuleScript } from './api-check.mjs';

check(`${pageModuleScript()}\nrenderer.outputEncoding = THREE.sRGBEncoding;\n`);
console.log('control passed: api-check cannot tell a removed three.js API');
