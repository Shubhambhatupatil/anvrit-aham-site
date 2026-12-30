import { parse } from './commands.js';
import { search } from './knowledge.js';
let failed = 0;
const check = (name, got, want) => { if(got !== want) failed++; console.log(got === want ? 'PASS' : 'FAIL', name, got); };
for(const [text,id] of [['AHAM, show the solar system','orbit'],['aham switch to marathi','language'],['Pause the simulation','pause'],
  ['increase simulation speed','faster'],['go back','back'],['explain atman','knowledge'],['delete my notes','deleteNotes'],
  ['save note: read Gita','saveNote'],['stop speaking','stop']]) check(text, parse(text)?.id, id);
check('unsupported is refused', parse('buy me a phone'), null);
check('delete needs confirmation', parse('clear notes').level, 4);
check('retrieves cited passage', search('karma')[0]?.ref, 'Bhagavad Gita 2.47');
check('no invented result', search('quantum').length, 0);
process.exitCode = failed ? 1 : 0;
