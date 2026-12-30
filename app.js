import { orbit, ecosystem, wave } from './sim.js';
import { initAssistant } from './assistant.js';
const $ = id => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fit = c => { const s = Math.round(c.clientWidth*Math.min(devicePixelRatio,2)); if(c.width !== s) c.width = c.height = s;
  const g = c.getContext('2d'); g.setTransform(s/600,0,0,s/600,0,0); return g; };
const dot = (g,x,y,r,color) => { g.fillStyle = color; g.beginPath(); g.arc(x,y,r,0,7); g.fill(); };

// ---- avatar ----
let state = 'idle', look = [0,0];
addEventListener('pointermove', e => look = [e.clientX/innerWidth-.5, e.clientY/innerHeight-.5]);
const skin = Array.from({length:1100}, () => { const a = Math.random()*6.283, r = Math.sqrt(Math.random());
  const y = Math.sin(a)*r*185; return [Math.cos(a)*r*135*(y>0 ? 1-y/420 : 1), y, Math.random()]; });
function face(t){
  const g = fit($('face')); g.clearRect(0,0,600,600);
  const pace = state === 'thinking' ? 5 : 1;
  for(let i=0;i<420;i++){                       // spiral crown
    const a = i*2.39996 + t*.05*pace, r = 190 + (i%90);
    dot(g, 300+Math.cos(a)*r, 290+Math.sin(a)*r, i%11 ? 1 : 2.5, i%3 ? '#8ea6ff66' : '#e7b565aa');
  }
  g.strokeStyle = '#e7b56555';
  for(let i=0;i<24;i++){ const a = Math.PI*(1+i/23), len = 250 + (i%2 ? 18 : 42) + (state==='listening' ? Math.sin(t*6+i)*14 : 0);
    g.beginPath(); g.moveTo(300+Math.cos(a)*205, 290+Math.sin(a)*205); g.lineTo(300+Math.cos(a)*len, 290+Math.sin(a)*len); g.stroke(); }
  for(const [x,y,p] of skin) dot(g, 300+x, 300+y, .6+p*1.2, `rgba(190,205,255,${.15+.35*p+.1*Math.sin(t*2+p*9)})`);
  const blink = t%5 < .15 ? .1 : 1;
  for(const side of [-1,1]){
    const x = 300+side*55, y = 270;
    g.save(); g.translate(x,y); g.scale(1,blink);
    g.strokeStyle = '#e7b565'; g.lineWidth = 2; g.beginPath(); g.moveTo(-32,0); g.quadraticCurveTo(0,-24,32,0); g.quadraticCurveTo(0,17,-32,0); g.stroke();
    g.shadowColor = '#ffcf75'; g.shadowBlur = 20;
    dot(g, look[0]*18, state==='thinking' ? -6 : look[1]*9, state==='listening' ? 10 : 8, '#ffd890'); g.restore();
  }
  dot(g,300,205,5+Math.sin(t*2),'#fff');
  const open = state === 'speaking' ? Math.abs(Math.sin(t*11))*15 : 1;
  g.strokeStyle = '#e7b565'; g.beginPath(); g.moveTo(264,385); g.quadraticCurveTo(300,393-open/2,336,385); g.quadraticCurveTo(300,395+open,264,385); g.stroke();
}
for(const b of $('states').children) b.onclick = () => state = b.textContent;
$('speak').onclick = () => {
  if(!window.speechSynthesis){ $('speak').textContent = 'Voice is not available on this device'; return; }
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance('I am AHAM, a research project by ANVRITAI. I am not yet connected to an AI model.');
  u.onstart = () => state = 'speaking'; u.onend = u.onerror = () => state = 'idle';
  speechSynthesis.speak(u);
};

// ---- simulations ----
const info = {
  orbit:['Central mass','Simplified Newtonian model in arbitrary units. Planets feel only the central mass, not each other.'],
  eco:['Prey birth rate','Simplified Lotka–Volterra model. Gold: prey. Blue: predators. Faint lines show the previous setting.'],
  wave:['Wave frequency','Illustrative interference of two sources, without loss of strength over distance.']
};
let frames, previous, playing = false, direction = 1, frame = 0;
function build(keep){
  const k = $('kind').value, p = +$('param').value;
  previous = keep ? frames : null;
  frames = k === 'orbit' ? orbit(p) : k === 'eco' ? ecosystem(p) : null;
  $('pname').textContent = info[k][0]; $('note').textContent = info[k][1]; $('pval').textContent = p;
}
function world(){
  const g = fit($('world')), k = $('kind').value, i = Math.floor(frame);
  g.fillStyle = '#06060f'; g.fillRect(0,0,600,600);
  if(k === 'orbit'){
    dot(g,300,300,12,'#ffcf75');
    frames[i].forEach((b,n) => {
      for(let j=Math.max(0,i-250); j<=i; j+=3) dot(g, 300+frames[j][n][0]*80, 300+frames[j][n][1]*80, 1, '#8ea6ff55');
      dot(g, 300+b[0]*80, 300+b[1]*80, 7, ['#7fd1ff','#e58b6b','#c6a8ff'][n]);
    });
  } else if(k === 'eco'){
    const top = Math.max(...frames.flat(), ...(previous || []).flat());
    for(const [data,alpha] of [[previous,'44'],[frames,'ff']]) if(data) [0,1].forEach(s => {
      g.strokeStyle = ['#e7b565','#7fa8ff'][s] + alpha; g.lineWidth = 2; g.beginPath();
      data.forEach((v,j) => g.lineTo(j/10, 580-v[s]/top*540)); g.stroke(); });
    g.fillStyle = '#fff'; g.fillRect(i/10,0,1,600);
    g.font = '20px system-ui'; g.fillText(`Prey ${frames[i][0].toFixed(1)}   Predators ${frames[i][1].toFixed(1)}`, 16, 28);
  } else for(let x=0;x<600;x+=8) for(let y=0;y<600;y+=8){
    const v = wave((x-300)/100, (y-300)/100, i*.01, 8*+$('param').value);
    g.fillStyle = v > 0 ? `rgba(231,181,101,${v})` : `rgba(110,140,255,${-v})`; g.fillRect(x,y,8,8);
  }
}
$('kind').onchange = () => { $('param').value = 1; frame = 0; build(false); };
$('param').onchange = () => build(true);
$('play').onclick = () => { playing = !playing; $('play').textContent = playing ? 'Pause' : 'Play'; };
$('dir').onclick = () => { direction *= -1; $('dir').textContent = 'Direction: ' + (direction > 0 ? 'forward' : 'backward'); };
$('time').oninput = () => frame = +$('time').value;
build(false);
initAssistant(s => state = s);
(function loop(ms){
  if(playing){ frame = (frame + direction*+$('speed').value + 6000) % 6000; $('time').value = Math.floor(frame); }
  face(calm ? 1 : (ms || 0)/1000); world();
  requestAnimationFrame(loop);
})();
