/* Smoke test: buka setiap rute di Chromium, pastikan tidak ada galat
   konsol dan setiap halaman benar-benar merender isi. */
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_PATH || 'playwright');
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';

const ROOT = new URL('../web/', import.meta.url).pathname;
const MIME = { '.html':'text/html', '.js':'text/javascript', '.css':'text/css', '.json':'application/json' };

const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://x');
    let p = normalize(decodeURIComponent(url.pathname));
    if (p === '/' ) p = '/index.html';
    const file = join(ROOT, p);
    if (!file.startsWith(ROOT)) { res.writeHead(403).end(); return; }
    const buf = await readFile(file);
    res.writeHead(200, { 'content-type': MIME[extname(file)] || 'application/octet-stream' });
    res.end(buf);
  } catch { res.writeHead(404).end('not found'); }
});
await new Promise(r => server.listen(0, r));
const base = `http://127.0.0.1:${server.address().port}`;

/* Daftar rute diturunkan dari registry, bukan ditulis tangan: menambah
   lesson otomatis menambah rutenya ke pengujian ini. */
async function allRoutes() {
  const { READY_LESSONS } = await import('../web/content/registry.js');
  const { PROJECT_INDEX } = await import('../web/content/loader.js');
  const ids = READY_LESSONS.map((l) => l.id);
  return [
    'dashboard', 'curriculum', 'diagnostic', 'labs', 'projects', 'progress', 'about',
    'lab/gd', 'lab/eigen',
    ...ids.map((id) => `lesson/${id}`),
    ...ids.map((id) => `quiz/${id}`),
    ...ids.map((id) => `lab/python/${id}`),
    ...PROJECT_INDEX.map((p) => `project/${p.id}`)
  ];
}

const ROUTES = process.argv[2] ? process.argv[2].split(',') : await allRoutes();

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
const errors = [];
page.on('console', m => { if (m.type() === 'error') errors.push(`[console] ${m.text()}`); });
page.on('pageerror', e => errors.push(`[pageerror] ${e.message}`));

let fail = 0;
for (const r of ROUTES) {
  errors.length = 0;
  await page.goto(`${base}/#${r}`, { waitUntil: 'load' });
  await page.waitForTimeout(450);
  // paksa render ulang untuk rute yang hanya berganti hash
  await page.evaluate(() => window.dispatchEvent(new HashChangeEvent('hashchange')));
  await page.waitForTimeout(550);
  const info = await page.evaluate(() => {
    const v = document.querySelector('#view');
    return { len: v ? v.innerHTML.length : 0,
             h1: (document.querySelector('#view h1') || {}).textContent || '',
             empty: !!document.querySelector('#view .empty') };
  });
  // ERR_TUNNEL_CONNECTION_FAILED = CDN diblokir oleh jaringan sandbox ini
  // (KaTeX dan Pyodide), bukan bug halaman.
  const bad = errors.filter(e => !/favicon|katex|fonts\.googleapis|cdn\.jsdelivr|unpkg|ERR_TUNNEL_CONNECTION_FAILED|ERR_BLOCKED|status of 404/i.test(e));
  const ok = info.len > 400 && !bad.length;
  if (!ok) fail++;
  console.log(`${ok ? 'ok  ' : 'FAIL'} #${r.padEnd(42)} ${String(info.len).padStart(6)}b  h1="${info.h1.trim().slice(0,52)}"${info.empty ? '  [empty-state]' : ''}`);
  bad.forEach(e => console.log('        ' + e.slice(0, 200)));
}

await browser.close();
server.close();
console.log(fail ? `\n${fail} rute gagal` : `\nsemua ${ROUTES.length} rute lulus`);
process.exit(fail ? 1 : 0);
