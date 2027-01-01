// node dump-notes.mjs <song> > notes.json   (same parser rules as game.js, for the audio script)
import {beatAt} from './beat.js';
const song=(await import(`./songs/${process.argv[2]||'side-to-side'}.js`)).default; const notes=[];
song.chart.forEach((bar,bi)=>[...bar].forEach((ch,i)=>{ const beat=song.groove?bi*4+(i>>2)*2+song.groove[i%4]:bi*4+i*4/bar.length; let len=0; if(ch==='l'||ch==='r'){ let k=i+1; while(bar[k]==='=')k++; len=(k-i)*4/bar.length-.5; }
  if('LlB'.includes(ch)) notes.push({beat,lane:-1,len}); if('RrB'.includes(ch)) notes.push({beat,lane:1,len}); }));
for(const [t,foot,hold] of song.sung||[]){ const beat=beatAt(song,t); notes.push({beat,lane:foot==='L'?-1:1,len:hold?beatAt(song,t+hold)-beat:0}); } notes.sort((a,b)=>a.beat-b.beat);
console.log(JSON.stringify({id:song.id,bpm:song.bpm,offset:song.offset,beats:song.beats,duration:song.duration,sections:song.sections,notes}));
// playability report
const bars=song.chart.length, bad=[]; for(const l of [-1,1]){ const n=notes.filter(x=>x.lane===l); for(let i=1;i<n.length;i++) if(n[i].beat-n[i-1].beat-n[i-1].len<1) bad.push([l,n[i].beat]); }
console.error('bars',bars,'bad length',song.chart.filter(b=>b.length!==8&&b.length!==16).length,'| notes',notes.length,'| avg steps/s',(notes.length/((song.endBeat-8)*60/song.bpm)).toFixed(2),'| same foot faster than a quarter:',bad.length);
