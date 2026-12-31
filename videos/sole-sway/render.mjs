// node render.mjs avatar <out.png>   |   node render.mjs still <outdir> t1 t2 ...   |   node render.mjs video <out.mkv> [workers] [t0] [t1]
import http from 'http'; import fs from 'fs'; import path from 'path'; import { spawn, execFileSync } from 'child_process'; import { createRequire } from 'module';
const require=createRequire(import.meta.url); const { chromium }=require(process.env.PLAYWRIGHT||'/opt/node22/lib/node_modules/playwright');
const DIR=path.dirname(new URL(import.meta.url).pathname), THREE_DIR=process.env.THREE_DIR, SONG=process.env.SONG||'side-to-side', FPS=60, W=216, H=384;
const mime={'.js':'text/javascript','.html':'text/html'}, enc={};
const srv=http.createServer((q,r)=>{ const u=new URL(q.url,'http://x').pathname;
  if(q.method==='POST'){ const e=enc[u.split('/').pop()]; const b=[]; q.on('data',d=>b.push(d)); q.on('end',()=>{ const ok=e.stdin.write(Buffer.concat(b)); const done=()=>{r.end('ok')}; ok?done():e.stdin.once('drain',done); }); return; }
  const f=u.startsWith('/three/')?path.join(THREE_DIR,path.basename(u)):path.join(DIR,path.normalize(u==='/'?'/index.html':u));
  fs.readFile(f,(e,d)=>{ if(e){r.writeHead(404);r.end();return;} r.writeHead(200,{'content-type':mime[path.extname(f)]||'application/octet-stream'}); r.end(d); }); }).listen(0);
const base=`http://127.0.0.1:${srv.address().port}/${process.argv[2]==='avatar'?'avatar.html':''}?song=${SONG}`;
const open=async()=>{ const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}); const p=await b.newPage(); p.on('console',m=>{ if(['error','warning'].includes(m.type())&&!/GPU stall|swiftshader/i.test(m.text())) console.log('[page]',m.text().slice(0,600)); }); p.on('pageerror',e=>console.log('[err]',e.message)); await p.goto(base); await p.waitForFunction('window.ready',null,{timeout:60000}); return [b,p]; };
const [,,mode,out,...rest]=process.argv;
if(mode==='avatar'){ const [b,p]=await open(); fs.writeFileSync(out,Buffer.from((await p.evaluate(()=>window.shot())).split(',')[1],'base64')); await b.close(); }
else if(mode==='still'){ fs.mkdirSync(out,{recursive:true}); const [b,p]=await open(); for(const t of rest){ const d=await p.evaluate(t=>window.shot(t),+t); fs.writeFileSync(path.join(out,`s_${(+t).toFixed(3).padStart(7,'0')}.png`),Buffer.from(d.split(',')[1],'base64')); } await b.close(); }
else { const n=+(rest[0]||4), song=(await import(`./songs/${SONG}.js`)).default, t0=+(rest[1]||0), t1=+(rest[2]||song.duration), F0=Math.round(t0*FPS), F1=Math.round(t1*FPS), parts=[], T=Date.now();
  await Promise.all([...Array(n).keys()].map(async i=>{ const a=F0+Math.round((F1-F0)*i/n), z=F0+Math.round((F1-F0)*(i+1)/n), f=`${out}.${i}.mkv`; parts[i]=f; enc[i]=spawn('ffmpeg',['-y','-v','error','-f','rawvideo','-pix_fmt','rgba','-s',`${W}x${H}`,'-r',FPS,'-i','-','-c:v','ffv1','-pix_fmt','bgr0',f],{stdio:['pipe','inherit','inherit']}); const done=new Promise(r=>enc[i].on('close',r)); const [b,p]=await open(); p.setDefaultTimeout(0); await p.evaluate(([i,a,z,f])=>window.chunk(i,a,z,f),[i,a,z,FPS]); enc[i].stdin.end(); await done; await b.close(); console.log('part',i,z-a,'frames',((Date.now()-T)/1000).toFixed(0)+'s'); }));
  fs.writeFileSync(out+'.txt',parts.map(f=>`file '${path.resolve(f)}'`).join('\n')); execFileSync('ffmpeg',['-y','-v','error','-f','concat','-safe','0','-i',out+'.txt','-c','copy',out]); parts.forEach(f=>fs.unlinkSync(f)); fs.unlinkSync(out+'.txt'); }
srv.close();
