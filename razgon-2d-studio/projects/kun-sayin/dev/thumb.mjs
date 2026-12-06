// node projects/kun-sayin/dev/thumb.mjs  -> out/thumbnail_A.png, out/thumbnail_B.png (1920×1080 + 1280×720)
import http from 'http'; import fs from 'fs'; import path from 'path'; import { chromium } from 'playwright';
const PROJECT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..'), ROOT = path.resolve(PROJECT, '..', '..');
const T = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json' };
const server = http.createServer((req, res) => {
  const url = decodeURIComponent(req.url.split('?')[0]);
  if (url === '/thumb.html') { res.writeHead(200, { 'Content-Type': 'text/html' }); return res.end('<!doctype html><canvas id=c width=1920 height=1080></canvas><script type=module>const {draw} = await import("/project/dev/"+(new URLSearchParams(location.search).get("m")||"thumb.js")); window.DRAW=(v)=>{const g=document.getElementById("c").getContext("2d"); g.reset&&g.reset(); draw(g,v); return true}; window.READY=true;</script>'); }
  const p = url.startsWith('/project/') ? path.join(PROJECT, url.slice(9)) : path.join(ROOT, url);
  if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': T[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(res);
}).listen(0);
const browser = await chromium.launch({ executablePath: process.env.CHROME_BIN || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' }); const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
page.on('console', m => console.log('page:', m.text())); page.on('pageerror', e => console.log('ERR', e.message));
await page.goto(`http://localhost:${server.address().port}/thumb.html?m=${process.argv[2] || 'thumb.js'}`); await page.waitForFunction('window.READY');
await page.evaluate(() => document.fonts.ready);
fs.mkdirSync(path.join(PROJECT, 'out'), { recursive: true });
const VS = (process.argv[3] || 'A,B').split(','), PRE = process.argv[4] || 'thumbnail';
for (const v of VS) {
  await page.evaluate((v) => window.DRAW(v), v);
  const out = path.join(PROJECT, 'out', `${PRE}_${v}.png`); await page.locator('#c').screenshot({ path: out }); console.log('wrote', out);
}
await browser.close(); server.close();
