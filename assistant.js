import { parse } from './commands.js';
import { PASSAGES, search } from './knowledge.js';
const $ = id => document.getElementById(id);
const VOICE = { en:'en-IN', hi:'hi-IN', mr:'mr-IN' };

export function initAssistant(setState){
  let lang = 'en', recog = null, pending = false;
  const notes = () => { try { return JSON.parse(localStorage.getItem('aham-notes')) || []; } catch { return []; } };
  const store = list => { try { localStorage.setItem('aham-notes', JSON.stringify(list)); return true; } catch { return false; } };
  function reply(text, spoken = text, voice = VOICE.en){
    $('reply').textContent = text;
    if(!$('aloud').checked || !window.speechSynthesis) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(spoken); u.lang = voice; u.rate = +$('rate').value;
    u.onstart = () => setState('speaking'); u.onend = u.onerror = () => setState('idle');
    speechSynthesis.speak(u);
  }
  let history = [], busy = null;
  try { history = JSON.parse(localStorage.getItem('aham-chat')) || []; } catch {}
  const save = () => { try { localStorage.setItem('aham-chat', JSON.stringify(history.slice(-30))); } catch {} };
  const transcript = () => { $('chat').textContent = history.map(m => (m.role === 'user' ? 'You: ' : 'AHAM: ') + m.content).join('\n\n'); };
  transcript();
  $('clear').onclick = () => { busy?.abort(); history = []; save(); transcript(); };
  fetch('./api/chat', { headers: { accept: 'application/json' } })
    .then(async r => {
      const data = await r.json().catch(() => ({}));
      $('health').textContent = r.ok && data.ready
        ? 'AI is ready.'
        : (data.error || 'AI is not available on this deployment.');
    })
    .catch(() => { $('health').textContent = 'AI health check failed.'; });
  async function chat(text){
    busy?.abort(); const mine = busy = new AbortController();
    window.speechSynthesis?.cancel(); setState('thinking'); $('reply').textContent = '';
    const messages = [...history, { role:'user', content:text }];
    try {
      const r = await fetch('./api/chat', { method:'POST', signal:mine.signal, body:JSON.stringify({ messages }),
        headers:{ 'content-type':'application/json', 'x-access-code':encodeURIComponent($('code').value) } });
      if(!r.ok) throw new Error((await r.json().catch(() => ({}))).error || 'AI is not available here.');
      const reader = r.body.getReader(), decoder = new TextDecoder(); let answer = '';
      for(;;){ const { done, value } = await reader.read(); if(done) break; answer += decoder.decode(value, { stream:true }); $('reply').textContent = answer; }
      if(!answer) throw new Error('No answer was received. Try again.');
      history = [...messages, { role:'assistant', content:answer }]; save(); transcript(); setState('idle');
      reply(answer, answer, VOICE[/[\u0900-\u097f]/.test(answer) && lang === 'en' ? 'hi' : lang]);
    } catch(e){ if(e.name !== 'AbortError'){ $('reply').textContent = e.message; setState('idle'); } }
  }
  const show = p => `${p.ref}\n${p.sa}\n${p.iast}\n${p[lang]}`;
  const press = (id, ok) => { if(ok) $(id).click(); };
  const sim = kind => { $('kind').value = kind; $('kind').onchange(); $('sim').scrollIntoView(); press('play', $('play').textContent === 'Play'); };
  const speed = step => { const s = $('speed'); s.selectedIndex = Math.max(0, Math.min(s.options.length-1, s.selectedIndex+step)); reply('Speed: ' + s.selectedOptions[0].text); };
  const run = {
    stop: () => { busy?.abort(); window.speechSynthesis?.cancel(); recog?.abort(); setState('idle'); $('reply').textContent = 'Stopped.'; },
    introduce: () => reply('I am AHAM, a research project by ANVRITAI. I follow a fixed set of commands; turn on Ask AI to chat.'),
    language: a => { lang = /mar|मरा/.test(a) ? 'mr' : /hin|हिं|हिन्/.test(a) ? 'hi' : 'en'; reply('Passage meanings and microphone language: ' + VOICE[lang]); },
    orbit: () => { sim('orbit'); reply('Showing a simplified gravity and orbit model.'); },
    eco: () => { sim('eco'); reply('Showing a simplified predator and prey model.'); },
    wave: () => { sim('wave'); reply('Showing an illustrative wave model.'); },
    pause: () => { press('play', $('play').textContent === 'Pause'); reply('Simulation paused.'); },
    play: () => { press('play', $('play').textContent === 'Play'); reply('Simulation running.'); },
    faster: () => speed(1), slower: () => speed(-1),
    back: () => { press('dir', $('dir').textContent.endsWith('forward')); reply('Time now runs backward.'); },
    forward: () => { press('dir', $('dir').textContent.endsWith('backward')); reply('Time now runs forward.'); },
    saveNote: a => reply(store([...notes(), a]) ? 'Note saved on this device.' : 'The note could not be saved.'),
    showNotes: () => reply(notes().join('\n') || 'No saved notes.'),
    deleteNotes: () => { pending = true; $('confirm').hidden = false; reply('Delete all notes? Press Confirm delete.'); },
    knowledge: a => { const hits = search(a); reply(hits.map(show).join('\n\n') || 'I have no sourced passage on that in this small library.',
      hits[0]?.[lang] || 'I have no sourced passage on that.', hits.length ? VOICE[lang] : VOICE.en); }
  };
  function handle(text){
    pending = false; $('confirm').hidden = true;
    const c = parse(text);
    if($('ai').checked && c?.id !== 'stop') chat(text);
    else if(c) run[c.id](c.arg); else reply('I cannot do that yet. Try “show orbits”, “explain karma” or “save note: …”.');
    const li = document.createElement('li'); li.textContent = `${text} → ${c?.id || 'unsupported'}`; $('log').prepend(li);
  }
  $('send').onclick = () => { if($('cmd').value.trim()) handle($('cmd').value); $('cmd').value = ''; };
  $('cmd').onkeydown = e => { if(e.key === 'Enter') $('send').onclick(); };
  $('confirm').onclick = () => { if(pending) reply(store([]) ? 'All notes deleted.' : 'Delete failed.'); pending = false; $('confirm').hidden = true; };
  const Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
  if(!Rec){ $('mic').disabled = true; $('mic').textContent = 'Voice input not supported here'; }
  $('mic').onclick = () => {
    if(recog){ recog.abort(); return; }
    window.speechSynthesis?.cancel();
    recog = new Rec(); recog.lang = VOICE[lang];
    recog.onstart = () => { setState('listening'); $('mic').textContent = '● Listening — press to stop'; };
    recog.onresult = e => handle(e.results[0][0].transcript);
    recog.onerror = e => { if(e.error !== 'aborted') $('reply').textContent = 'Microphone problem: ' + e.error; };
    recog.onend = () => { recog = null; $('mic').textContent = '🎙 Push to talk'; if(!window.speechSynthesis?.speaking) setState('idle'); };
    recog.start();
  };
  for(const p of PASSAGES){ const b = document.createElement('button'); b.textContent = p.ref; b.onclick = () => { $('reply').textContent = show(p); $('talk').scrollIntoView(); }; $('library').append(b); }
}
