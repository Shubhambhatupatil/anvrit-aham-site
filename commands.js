// Rule-based intent matching. Only registered actions can run. Level 4 needs confirmation.
export const COMMANDS = [
 { id:'stop', level:1, match:/\b(stop|chup|quiet)\b|रुको|थांब/ },
 { id:'deleteNotes', level:4, match:/(delete|clear|erase).*notes?/ },
 { id:'saveNote', level:2, match:/(?:save|take)(?: this| a)? note[:\s]+(.+)/ },
 { id:'showNotes', level:1, match:/(show|open).*notes/ },
 { id:'language', level:1, match:/(english|hindi|marathi|हिंदी|हिन्दी|मराठी)/ },
 { id:'introduce', level:0, match:/introduce|hello|namaste|नमस्ते|नमस्कार/ },
 { id:'orbit', level:1, match:/orbit|gravity|solar|planet|गुरुत्व|ग्रह/ },
 { id:'eco', level:1, match:/predator|prey|ecosystem/ },
 { id:'wave', level:1, match:/wave|interference|तरंग|लहरी/ },
 { id:'pause', level:1, match:/pause/ },
 { id:'play', level:1, match:/\b(play|start|resume)\b/ },
 { id:'faster', level:1, match:/faster|speed up|increase.*speed/ },
 { id:'slower', level:1, match:/slower|slow down|decrease.*speed/ },
 { id:'back', level:1, match:/backward|go back|rewind/ },
 { id:'forward', level:1, match:/forward/ },
 { id:'knowledge', level:0, match:/(?:explain|search|find|what is|compare|read)\s+(.+)|(गीता|योग|आत्मा|वेद|कर्म)/ }
];
export function parse(text){
  const t = String(text).toLowerCase().trim().replace(/^(hey )?aham[,!\s]*/, '').slice(0, 300);
  for(const c of COMMANDS){
    const m = t.match(c.match);
    if(m) return { id:c.id, level:c.level, arg:(m[1] || m[2] || '').trim() };
  }
  return null;
}
