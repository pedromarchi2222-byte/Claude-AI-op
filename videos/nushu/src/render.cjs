// uso: node render.cjs <config.json> <pasta> [quadros "0,30,60" | "todos" | "capa"] [processos]
const fs = require('fs'), path = require('path'); let pw; try { pw = require('playwright'); } catch { pw = require(require('child_process').execSync('npm root -g').toString().trim() + '/playwright'); }
(async () => {
  const [, , cfgp, dir, sel = 'todos', np = '4'] = process.argv, cfg = JSON.parse(fs.readFileSync(cfgp)); fs.mkdirSync(dir, { recursive: true });
  const N = Math.round(cfg.cena[cfg.cena.length - 1].fim * cfg.video.fps); const fila = sel === 'capa' ? [-1] : sel === 'todos' ? [...Array(N).keys()] : sel.split(',').map(s => +s); let feito = 0; const tot = fila.length;
  await Promise.all([...Array(Math.min(+np, tot))].map(async () => {
    const b = await pw.chromium.launch({ args: ['--allow-file-access-from-files'] }), p = await b.newPage({ viewport: { width: 400, height: 300 } }); let erro; p.on('pageerror', e => { erro = e; });
    await p.goto('file://' + path.join(__dirname, 'palco.html')); if (erro) throw erro; await p.evaluate(c => iniciar(c), cfg);
    while (fila.length) { const n = fila.shift(); const d = await p.evaluate(async n => { if (n < 0) { capa(); return png(); } quadro(n); return jpeg(); }, n); fs.writeFileSync(n < 0 ? path.join(dir, 'capa.png') : path.join(dir, `q${String(n).padStart(5, '0')}.jpg`), Buffer.from(d, 'base64')); if (++feito % 200 === 0) console.log(`  ${feito}/${tot} quadros`); }
    await b.close(); }));
})().catch(e => { console.error('ERRO:', e.message || e); process.exit(1); });
