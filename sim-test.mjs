import { orbit, energy, ecosystem, invariant, wave } from './sim.js';
let failed = 0;
const check = (name, ok) => { if(!ok) failed++; console.log(ok ? 'PASS' : 'FAIL', name); };
const o = orbit(); check('orbit energy drift under 0.1%', Math.abs(energy(o.at(-1)[0]) / energy(o[0][0]) - 1) < .001);
const e = ecosystem(); check('predator-prey invariant held', Math.abs(invariant(e.at(-1)) - invariant(e[0])) < 1e-5);
check('wave symmetric about centre', Math.abs(wave(.4,.7,2,8) - wave(-.4,.7,2,8)) < 1e-12);
process.exitCode = failed ? 1 : 0;
