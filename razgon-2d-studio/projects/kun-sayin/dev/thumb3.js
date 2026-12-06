// Thumbnails for 4 other channel videos, same look: hero «Сен», bold scene, huge 3D title at the bottom
import { E, alpha, rng } from '/engine/core.js';
import { drawPerson, POSES } from '/project/scenes/lib/_rig.js';
import { t3d, glowDot, flame, rays, vignette, POWER } from '/project/dev/thumb2.js';
const W = 1920, H = 1080, INK = '#0b0620', F = '"Montserrat","Inter",sans-serif';

function title3(g, a, b, c, cb, y0 = 650, rot = -0.05, o = {}) {
  const { g1 = 172, g2 = 345, bs = 236 } = o;
  t3d(g, a, 960, y0, 120, ['#ffffff', '#dfe6ff'], { rot, side: '#2a2a6a' });
  t3d(g, b, 960, y0 + g1, bs, cb, { rot, side: '#5a2a06' });
  t3d(g, c, 960, y0 + g2, 140, ['#ffb0a0', '#ff3a3a', '#c4101a'], { rot, side: '#5a0610' });
}
function sticker(g, x, y, str, bg, fg, rot = -0.1, size = 70) {
  g.save(); g.translate(x, y); g.rotate(rot); g.font = `900 ${size}px ${F}`; const w = g.measureText(str).width + size, h = size * 1.45;
  g.fillStyle = INK; g.beginPath(); g.roundRect(-w / 2 + 10, -h / 2 + 12, w, h, 20); g.fill();
  g.fillStyle = bg; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 20); g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke();
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(str, 0, size * 0.06); g.restore();
}
const hero = (g, x, y, s, expr, pose, colors, o = {}) => drawPerson(g, { who: o.who || 'hero', x, y, s, view: o.view || 'front', pose, expr, colors, rim: o.rim || '#fff2c8', rimW: 6, light: o.light || [0, -1], facing: o.facing });
function snow(g, n, seed, a = 0.9) { const r = rng(seed); g.save(); g.strokeStyle = alpha('#ffffff', a); g.lineCap = 'round'; for (let i = 0; i < n; i++) { const x = r() * W, y = r() * H, l = 10 + r() * 40; g.lineWidth = 2 + r() * 5; g.beginPath(); g.moveTo(x, y); g.lineTo(x - l * 0.6, y + l); g.stroke(); } g.restore(); }
function bill(g, x, y, s, rot) { g.save(); g.translate(x, y); g.rotate(rot); g.fillStyle = INK; g.fillRect(-s * 0.5 + 5, -s * 0.24 + 6, s, s * 0.48); g.fillStyle = '#5ab86a'; g.fillRect(-s * 0.5, -s * 0.24, s, s * 0.48); g.strokeStyle = '#2a6a3a'; g.lineWidth = s * 0.03; g.strokeRect(-s * 0.42, -s * 0.17, s * 0.84, s * 0.34); g.fillStyle = '#9ae0a0'; g.beginPath(); g.arc(0, 0, s * 0.12, 0, 7); g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.strokeRect(-s * 0.5, -s * 0.24, s, s * 0.48); g.restore(); }
function fan(g, x, y, s, rot) { for (let i = -3; i <= 3; i++) bill(g, x + Math.sin(rot + i * 0.18) * s * 0.25, y - Math.cos(rot + i * 0.18) * s * 0.25, s, rot + i * 0.18 + Math.PI / 2); }
function scan(g, a = 0.1) { g.save(); g.fillStyle = `rgba(0,0,0,${a})`; for (let y = 0; y < H; y += 6) g.fillRect(0, y, W, 2); g.restore(); }

// ---------------- 1) 90s mafia ----------------
function mafia(g) {
  let gr = g.createRadialGradient(960, 360, 50, 960, 500, 1300); gr.addColorStop(0, '#ffe08a'); gr.addColorStop(0.2, '#e0a030'); gr.addColorStop(0.45, '#7a2a3a'); gr.addColorStop(1, '#120818'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.globalCompositeOperation = 'overlay'; rays(g, 960, 360, 30, 0.22); g.globalCompositeOperation = 'source-over';
  // tear-off calendar «1998» and a cassette — the time-travel cue
  g.save(); g.translate(330, 215); g.rotate(-0.12); g.fillStyle = INK; g.fillRect(-150, -170, 310, 360); g.fillStyle = '#fff6e6'; g.fillRect(-160, -180, 310, 360); g.fillStyle = '#d4202a'; g.fillRect(-160, -180, 310, 90); g.lineWidth = 8; g.strokeStyle = INK; g.strokeRect(-160, -180, 310, 360);
  g.fillStyle = '#fff'; g.font = `900 56px ${F}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('ЖЫЛ', -5, -135); g.fillStyle = INK; g.font = `900 120px ${F}`; g.fillText('1998', -5, 40); g.restore();
  g.save(); g.translate(1680, 220); g.rotate(0.14); g.fillStyle = INK; g.beginPath(); g.roundRect(-160, -100, 330, 210, 20); g.fill(); g.fillStyle = '#2a2a34'; g.beginPath(); g.roundRect(-170, -110, 330, 210, 20); g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke();
  g.fillStyle = '#ffcf3a'; g.fillRect(-140, -85, 270, 70); g.fillStyle = INK; g.font = `900 40px ${F}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('ХИТ 98', -5, -50);
  for (const cx of [-70, 60]) { g.fillStyle = '#eee'; g.beginPath(); g.arc(cx, 25, 38, 0, 7); g.fill(); g.lineWidth = 7; g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(cx, 25, 12, 0, 7); g.fill(); } g.restore();
  // falling money
  const r = rng(4); for (let i = 0; i < 18; i++) bill(g, r() * W, r() * 560, 90 + r() * 70, r() * 6);
  glowDot(g, 960, 330, 560, '#ffd27a', 0.5);
  // hero in a black leather jacket, sly grin, money fans in both hands, gold chain
  hero(g, 960, 1830, 4.6, 'sly', POWER, { top: '#222026', topHi: '#55505e', topLo: '#0c0a10', string: '#222026', band: '#141126', bandGlow: '#ffd23a' });
  g.save(); g.lineWidth = 16; g.strokeStyle = '#ffcf3a'; g.setLineDash([22, 10]); g.beginPath(); g.arc(960, 420, 150, 0.25 * Math.PI, 0.75 * Math.PI); g.stroke(); g.restore();
  fan(g, 120, 330, 200, -0.6); fan(g, 1800, 330, 200, 0.6);
  scan(g, 0.08);
  title3(g, '90-ЖЫЛДАРҒА ТҮСІП', 'МАФИЯ', 'БАСТЫҒЫ БОЛДЫМ?!', ['#fff7a0', '#ffd21a', '#ff8a10']);
}
// ---------------- 2) zombies at a Kazakh wedding ----------------
function chandelier(g, x, y, s) { g.save(); g.strokeStyle = '#ffd88a'; g.lineWidth = 6; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, y - s * 0.4); g.stroke(); glowDot(g, x, y, s * 2.2, '#ffe2a0', 0.6);
  for (let i = -3; i <= 3; i++) { g.fillStyle = '#ffe9b0'; g.beginPath(); g.ellipse(x + i * s * 0.32, y + Math.abs(i) * -s * 0.08, s * 0.08, s * 0.22, 0, 0, 7); g.fill(); glowDot(g, x + i * s * 0.32, y - s * 0.25, s * 0.25, '#fff2c0', 0.8); }
  g.strokeStyle = '#d9a030'; g.lineWidth = 10; g.beginPath(); g.ellipse(x, y + s * 0.1, s, s * 0.22, 0, 0, Math.PI); g.stroke(); g.restore(); }
function plate(g, x, y, s) { g.save(); g.fillStyle = INK; g.beginPath(); g.ellipse(x + 8, y + 12, s, s * 0.42, 0, 0, 7); g.fill(); g.fillStyle = '#f6f2ea'; g.beginPath(); g.ellipse(x, y, s, s * 0.42, 0, 0, 7); g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke(); g.strokeStyle = '#2a6ad0'; g.lineWidth = 6; g.beginPath(); g.ellipse(x, y, s * 0.86, s * 0.34, 0, 0, 7); g.stroke();
  const r = rng(9); g.fillStyle = '#f2e0b0'; for (let i = 0; i < 14; i++) { g.save(); g.translate(x + (r() - 0.5) * s * 1.2, y + (r() - 0.5) * s * 0.4); g.rotate(r()); g.fillRect(-s * 0.18, -s * 0.06, s * 0.36, s * 0.12); g.restore(); }
  for (let i = 0; i < 7; i++) { g.fillStyle = i % 2 ? '#a4583a' : '#c4704a'; g.beginPath(); g.ellipse(x + (r() - 0.5) * s * 0.8, y - s * 0.08 + (r() - 0.5) * s * 0.18, s * 0.17, s * 0.1, r(), 0, 7); g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke(); } g.restore(); }
const ZOMBIE = { skin: '#7fae6a', skinLo: '#4a7a4a', blush: '#6a9a5a', top: '#5a4a6e', topHi: '#7a6a90', topLo: '#2a2240', pants: '#2a2236', eye: '#d4ff3a', mouth: '#3a1010', hair: '#2a2a22' };
function zombieToi(g) {
  let gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#5a1838'); gr.addColorStop(0.5, '#c0506a'); gr.addColorStop(1, '#2a0a20'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  // curtains + bunting
  for (const sx of [0, W]) for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? '#8a1a3a' : '#a8284a'; g.beginPath(); const x = sx === 0 ? i * 70 : W - i * 70; g.moveTo(x, 0); g.quadraticCurveTo(x + (sx ? -60 : 60), H / 2, x, H); g.lineTo(sx === 0 ? 0 : W, H); g.lineTo(sx === 0 ? 0 : W, 0); g.fill(); }
  chandelier(g, 960, 150, 300);
  glowDot(g, 960, 420, 700, '#7aff6a', 0.25);
  // zombies reaching in from both sides
  const reach = { ...POSES.reach, sF: [95, 20], sB: [85, 25] };
  hero(g, 400, 1560, 3.9, 'angry', reach, ZOMBIE, { who: 'extra', view: 'side', facing: 1, rim: '#9aff6a' });
  hero(g, 1520, 1560, 3.9, 'angry', reach, { ...ZOMBIE, top: '#3a5a7a', topHi: '#5a7a9a' }, { who: 'extra', view: 'side', facing: -1, rim: '#9aff6a' });
  // hero in a wedding suit, terrified, hands up
  hero(g, 960, 1830, 4.4, 'scream', POSES.handsHead, { top: '#24305a', topHi: '#3a4a80', topLo: '#141a36', string: '#ffffff' });
  plate(g, 1600, 1000, 260);
  t3d(g, 'ШЫН ТОЙ!', 260, 120, 70, ['#fff', '#ffe0a0'], { rot: -0.12, side: '#6a3a06' });
  title3(g, 'ЕГЕР ТОЙДА', 'ЗОМБИ', 'БАСТАЛСА ШЕ?', ['#e8ffb0', '#8aff3a', '#2ab010']);
}
// ---------------- 3) three days on the tower (golden sphere, -30°, blizzard) ----------------
function tower(g, x, base, top, sr) {
  g.save(); g.lineJoin = 'round';
  // trunk: bundle of white beams flaring at the top into a crown holding the sphere
  for (let i = -4; i <= 4; i++) { const xb = x + i * 10, xt = x + i * 46; g.strokeStyle = INK; g.lineWidth = 22; g.beginPath(); g.moveTo(xb, base); g.bezierCurveTo(xb, top + 380, xt * 0.6 + x * 0.4, top + 140, xt + i * 18, top - sr * 0.15); g.stroke();
    g.strokeStyle = i % 2 ? '#f4f6ff' : '#cfd6f0'; g.lineWidth = 13; g.stroke(); }
  // sphere
  glowDot(g, x, top - sr * 0.1, sr * 2.6, '#ffc94a', 0.75);
  const sg = g.createRadialGradient(x - sr * 0.35, top - sr * 0.45, sr * 0.1, x, top - sr * 0.1, sr); sg.addColorStop(0, '#fff8d0'); sg.addColorStop(0.35, '#ffd24a'); sg.addColorStop(1, '#b8700a');
  g.fillStyle = sg; g.beginPath(); g.arc(x, top - sr * 0.1, sr, 0, 7); g.fill(); g.lineWidth = 10; g.strokeStyle = INK; g.stroke();
  g.strokeStyle = alpha('#7a4a06', 0.6); g.lineWidth = 4; for (let k = -2; k <= 2; k++) { g.beginPath(); g.ellipse(x, top - sr * 0.1, sr * Math.abs(Math.cos(k * 0.5)) , sr, 0, 0, 7); g.stroke(); g.beginPath(); g.ellipse(x, top - sr * 0.1 + k * sr * 0.38, sr * Math.sqrt(1 - (k * 0.38) ** 2), sr * 0.12, 0, 0, 7); g.stroke(); }
  // crown branches over the sphere
  for (let i = -4; i <= 4; i++) { const a = -Math.PI / 2 + i * 0.32; g.strokeStyle = INK; g.lineWidth = 18; g.beginPath(); g.moveTo(x + i * 64, top + sr * 0.1); g.quadraticCurveTo(x + Math.cos(a) * sr * 1.25, top - sr * 0.1 + Math.sin(a) * sr * 0.6, x + Math.cos(a) * sr * 0.95, top - sr * 0.1 + Math.sin(a) * sr * 1.15); g.stroke(); g.strokeStyle = '#f4f6ff'; g.lineWidth = 10; g.stroke(); }
  g.restore();
}
function tower3(g) {
  let gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#060a2a'); gr.addColorStop(0.6, '#1a3a7a'); gr.addColorStop(1, '#4a7ac0'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  // city lights far below
  const r = rng(12); g.fillStyle = alpha('#ffd27a', 0.7); for (let i = 0; i < 260; i++) g.fillRect(r() * W, 900 + r() * 180, 4, 4);
  tower(g, 1390, H + 50, 330, 210);
  snow(g, 170, 3, 0.85);
  // hero clinging, freezing: frosty colours, scared
  hero(g, 640, 1800, 4.4, 'scared', POSES.scared, { skin: '#d0a090', skinLo: '#8a6a7a', blush: '#9ab8ff', top: '#ef8a2c', topHi: '#ffd0a0' }, { rim: '#bfeaff' });
  // frost + icicles on the hoodie hood line
  g.save(); g.fillStyle = '#e8f6ff'; for (let i = 0; i < 9; i++) { const x = 420 + i * 52, l = 30 + (i * 23 % 40); g.beginPath(); g.moveTo(x, 640); g.lineTo(x + 16, 640); g.lineTo(x + 8, 640 + l); g.closePath(); g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke(); } g.restore();
  sticker(g, 300, 150, '−30°', '#4ad0ff', INK, -0.12, 90);
  sticker(g, 1700, 120, '97 М', '#ffffff', INK, 0.1, 70);
  // altitude arrow from sphere to the ground
  g.save(); g.strokeStyle = '#ffffff'; g.lineWidth = 8; g.setLineDash([24, 14]); g.beginPath(); g.moveTo(1700, 200); g.lineTo(1700, 600); g.stroke(); g.setLineDash([]); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(1675, 600); g.lineTo(1725, 600); g.lineTo(1700, 640); g.fill(); g.restore();
  title3(g, 'БӘЙТЕРЕКТЕ', '3 КҮН', 'ТІРІ ҚАЛУ МҮМКІН БЕ?', ['#fff7a0', '#ffd21a', '#ff8a10']);
}
// ---------------- 4) the secret archive: where is Kenesary Khan's head? ----------------
function folder(g, x, y, w, h, rot, stamp) { g.save(); g.translate(x, y); g.rotate(rot); g.fillStyle = INK; g.fillRect(-w / 2 + 8, -h / 2 + 10, w, h); g.fillStyle = '#d8b878'; g.fillRect(-w / 2, -h / 2, w, h); g.fillStyle = '#c8a462'; g.fillRect(-w / 2, -h / 2, w * 0.4, -h * 0.08); g.lineWidth = 6; g.strokeStyle = INK; g.strokeRect(-w / 2, -h / 2, w, h);
  g.fillStyle = alpha('#5a3a1a', 0.6); for (let i = 0; i < 5; i++) g.fillRect(-w * 0.38, -h * 0.25 + i * h * 0.1, w * (0.5 + (i % 2) * 0.2), h * 0.03);
  if (stamp) { g.save(); g.rotate(-0.2); g.strokeStyle = '#d4202a'; g.lineWidth = 10; g.strokeRect(-w * 0.38, h * 0.12, w * 0.76, h * 0.22); g.fillStyle = '#d4202a'; g.font = `900 ${h * 0.15}px ${F}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(stamp, 0, h * 0.235); g.restore(); }
  g.restore(); }
function helmet(g, x, y, s) {               // a khan's pointed helmet as a dark silhouette — no face, just the legend
  g.save(); g.translate(x, y); g.fillStyle = '#140a08'; g.beginPath(); g.moveTo(0, -s * 1.6); g.lineTo(s * 0.12, -s * 0.95); g.quadraticCurveTo(s * 0.75, -s * 0.8, s * 0.82, 0); g.lineTo(s * 1.05, s * 0.9); g.lineTo(-s * 1.05, s * 0.9); g.lineTo(-s * 0.82, 0); g.quadraticCurveTo(-s * 0.75, -s * 0.8, -s * 0.12, -s * 0.95); g.closePath(); g.fill();
  g.strokeStyle = '#ffb04a'; g.lineWidth = 12; g.stroke(); g.restore(); }
function archive(g) {
  let gr = g.createRadialGradient(960, 420, 50, 960, 500, 1300); gr.addColorStop(0, '#ffcf7a'); gr.addColorStop(0.25, '#a0581a'); gr.addColorStop(0.6, '#3a1a0e'); gr.addColorStop(1, '#0c0604'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  // shelves of files
  g.fillStyle = alpha('#1a0c06', 0.7); for (let row = 0; row < 3; row++) { g.fillRect(0, 140 + row * 230, W, 18); for (let i = 0; i < 40; i++) { const x = (i * 53) % W, h = 120 + (i * 37 % 60); g.fillRect(x, 140 + row * 230 - h, 36, h); } }
  helmet(g, 960, 520, 330); glowDot(g, 960, 280, 600, '#ffb04a', 0.35);
  t3d(g, '?', 960, 330, 330, ['#fff6c0', '#ffd24a', '#ff8a10'], { rot: 0.08, side: '#6a3a06' });
  // hero with a torch, shocked; light beam
  g.save(); g.globalCompositeOperation = 'lighter'; const bm = g.createLinearGradient(1600, 360, 1250, 900); bm.addColorStop(0, 'rgba(255,240,180,.55)'); bm.addColorStop(1, 'rgba(255,240,180,0)'); g.fillStyle = bm; g.beginPath(); g.moveTo(1760, 330); g.lineTo(1150, 760); g.lineTo(1400, 1000); g.closePath(); g.fill(); g.restore();
  hero(g, 1480, 1830, 4.3, 'shock', { ...POSES.stand, sB: [20, 20], sF: [150, 30], handF: 'grip', handB: 'open' });
  folder(g, 300, 330, 300, 380, -0.15, 'ҚҰПИЯ'); folder(g, 460, 470, 260, 330, 0.1, null);
  sticker(g, 640, 130, '1847', '#fff6e6', INK, -0.08, 66);
  title3(g, 'КЕНЕСАРЫ ХАННЫҢ', 'БАСЫ ҚАЙДА', 'ЖАСЫРЫЛҒАН?', ['#fff7a0', '#ffd21a', '#ff8a10'], 625, -0.05, { g1: 190, g2: 365, bs: 210 });
}
export function draw(g, v = '1') {
  E.PX = 1; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  ({ 1: mafia, 2: zombieToi, 3: tower3, 4: archive })[v](g);
  vignette(g, 0.42);
}
