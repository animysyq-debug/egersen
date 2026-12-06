// Thumbnails v2: the hero using every power at once + huge 3D title «ЕГЕР КҮН САЙЫН ЖАҢА ҚАБІЛЕТ БОЛСА ШЕ?»
import { E, alpha, rng } from '/engine/core.js';
import { drawPerson, bigHead, POSES } from '/project/scenes/lib/_rig.js';
const W = 1920, H = 1080, F = '"Montserrat","Inter",sans-serif', INK = '#0b0620';

// ---------- type: 3D extruded, outlined, gradient, glossy ----------
function t3d(g, str, x, y, size, stops, o = {}) {
  const { rot = -0.06, depth = Math.round(size * 0.09), side = '#5a1a08', maxW = 1840, sp = 0 } = o;
  g.save(); g.font = `900 ${size}px ${F}`; if ('letterSpacing' in g) g.letterSpacing = `${sp}px`;
  let w = g.measureText(str).width; if (w > maxW) { size *= maxW / w; g.font = `900 ${size}px ${F}`; w = maxW; }
  g.translate(x, y); g.rotate(rot); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  const d = Math.round(size * 0.09);
  g.lineWidth = size * 0.22; g.strokeStyle = INK;                                    // outer outline, extruded
  for (let i = d; i >= 0; i--) { g.strokeText(str, i * 0.5, i); }
  g.fillStyle = side; for (let i = d; i >= 1; i--) g.fillText(str, i * 0.5, i);     // side faces
  const gr = g.createLinearGradient(0, -size * 0.45, 0, size * 0.45); stops.forEach((c, i) => gr.addColorStop(i / (stops.length - 1), c));
  g.lineWidth = size * 0.07; g.strokeStyle = '#ffffff'; g.strokeText(str, 0, 0);       // thin white inner rim
  g.fillStyle = gr; g.fillText(str, 0, 0);
  g.save(); g.globalCompositeOperation = 'source-atop'; g.restore();
  // gloss on the upper half
  g.save(); g.beginPath(); g.rect(-w, -size, w * 2, size * 0.42); g.clip(); g.fillStyle = 'rgba(255,255,255,.28)'; g.fillText(str, 0, 0); g.restore();
  g.restore(); return size;
}
// ---------- effects ----------
function glowDot(g, x, y, r, col, a = 1) { g.save(); g.globalCompositeOperation = 'lighter'; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, alpha(col, a)); gr.addColorStop(0.4, alpha(col, a * 0.35)); gr.addColorStop(1, alpha(col, 0)); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.restore(); }
function boltPts(x0, y0, x1, y1, r, rough = 0.28, depth = 6) {
  let pts = [[x0, y0], [x1, y1]];
  for (let d = 0; d < depth; d++) { const np = []; for (let i = 0; i < pts.length - 1; i++) { const [a, b] = [pts[i], pts[i + 1]], len = Math.hypot(b[0] - a[0], b[1] - a[1]); const nx = -(b[1] - a[1]) / len, ny = (b[0] - a[0]) / len, off = (r() - 0.5) * len * rough; np.push(a, [(a[0] + b[0]) / 2 + nx * off, (a[1] + b[1]) / 2 + ny * off]); } np.push(pts[pts.length - 1]); pts = np; }
  return pts;
}
function bolt(g, x0, y0, x1, y1, seed, col = '#8fe8ff', w = 10) {
  const r = rng(seed), pts = boltPts(x0, y0, x1, y1, r);
  const path = () => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); };
  g.save(); g.lineJoin = 'round'; g.lineCap = 'round'; g.globalCompositeOperation = 'lighter';
  path(); g.strokeStyle = alpha(col, 0.25); g.lineWidth = w * 4; g.stroke();
  path(); g.strokeStyle = alpha(col, 0.7); g.lineWidth = w * 1.6; g.stroke();
  path(); g.strokeStyle = '#ffffff'; g.lineWidth = w * 0.6; g.stroke(); g.restore();
  // a branch
  const k = Math.floor(pts.length * (0.3 + r() * 0.3)), [bx, by] = pts[k];
  if (w > 4) bolt(g, bx, by, bx + (r() - 0.5) * 400, by + (y1 > y0 ? 1 : -1) * (120 + r() * 200), seed + 9, col, w * 0.5);
}
function flame(g, x, y, s, rot = 0, cols = ['#fff6b0', '#ffc22a', '#ff6a1a', '#d4180c']) {
  g.save(); g.translate(x, y); g.rotate(rot);
  cols.slice().reverse().forEach((c, i) => { const k = 1 - i * 0.2; g.fillStyle = c; g.beginPath(); g.moveTo(0, -s * k * 1.25); g.bezierCurveTo(s * 0.62 * k, -s * 0.35 * k, s * 0.55 * k, s * 0.5 * k, 0, s * 0.55 * k); g.bezierCurveTo(-s * 0.55 * k, s * 0.5 * k, -s * 0.62 * k, -s * 0.35 * k, 0, -s * k * 1.25); g.fill(); });
  g.restore();
}
function flameO(g, x, y, s, rot = 0) { g.save(); g.translate(x, y); g.rotate(rot); g.beginPath(); g.moveTo(0, -s * 1.25); g.bezierCurveTo(s * 0.62, -s * 0.35, s * 0.55, s * 0.5, 0, s * 0.55); g.bezierCurveTo(-s * 0.55, s * 0.5, -s * 0.62, -s * 0.35, 0, -s * 1.25); g.lineWidth = 10; g.strokeStyle = INK; g.stroke(); g.restore(); flame(g, x, y, s, rot); }
function fireball(g, x, y, R, seed = 3) {
  const r = rng(seed); glowDot(g, x, y, R * 3.2, '#ff7a1a', 0.9);
  for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (r() - 0.5) * 1.7; flame(g, x + Math.cos(a) * R * 0.35, y + Math.sin(a) * R * 0.35, R * (0.55 + r() * 0.45), a + Math.PI / 2 + (r() - 0.5) * 0.3); }
  const gr = g.createRadialGradient(x, y, 0, x, y, R); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.35, '#fff3a0'); gr.addColorStop(0.75, '#ffaa22'); gr.addColorStop(1, 'rgba(255,90,20,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, R, 0, 7); g.fill();
  for (let i = 0; i < 40; i++) { const a = r() * 7, d = R * (1 + r() * 2.6); glowDot(g, x + Math.cos(a) * d, y + Math.sin(a) * d - r() * 120, 6 + r() * 10, '#ffb040', 0.9); }
}
function plasma(g, x, y, R, seed = 5) {
  glowDot(g, x, y, R * 3.4, '#3ad0ff', 0.9);
  for (let i = 0; i < 7; i++) { const a = i / 7 * 7 + seed, l = R * (1.6 + (i % 3) * 0.5); bolt(g, x, y, x + Math.cos(a) * l, y + Math.sin(a) * l, seed * 13 + i, '#8fe8ff', 5); }
  const gr = g.createRadialGradient(x, y, 0, x, y, R); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.45, '#bff6ff'); gr.addColorStop(1, 'rgba(60,200,255,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, R, 0, 7); g.fill();
}
function shard(g, x, y, s, rot, col = '#bfeaff') {
  g.save(); g.translate(x, y); g.rotate(rot);
  g.beginPath(); g.moveTo(0, -s); g.lineTo(s * 0.28, -s * 0.2); g.lineTo(s * 0.18, s * 0.6); g.lineTo(-s * 0.2, s * 0.55); g.lineTo(-s * 0.3, -s * 0.15); g.closePath();
  const gr = g.createLinearGradient(-s * 0.3, -s, s * 0.3, s * 0.6); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.4, col); gr.addColorStop(1, '#3a7ad0'); g.fillStyle = gr; g.fill();
  g.lineWidth = Math.max(3, s * 0.05); g.strokeStyle = INK; g.stroke();
  g.beginPath(); g.moveTo(0, -s); g.lineTo(-s * 0.02, s * 0.55); g.strokeStyle = alpha('#fff', 0.6); g.lineWidth = Math.max(2, s * 0.03); g.stroke(); g.restore();
}
function tornado(g, x, y, h, w) {
  g.save(); for (let i = 0; i < 26; i++) { const k = i / 25, yy = y - h * k, rw = w * (0.12 + k * k * 0.9), off = Math.sin(k * 5) * w * 0.15;
    g.strokeStyle = alpha(i % 2 ? '#e8f6ff' : '#9fc8e8', 0.55 + 0.3 * k); g.lineWidth = 10 + k * 14; g.beginPath(); g.ellipse(x + off, yy, rw, rw * 0.22, 0, 0, Math.PI * 2); g.stroke(); }
  g.restore();
}
function rock(g, x, y, s, seed, hot = true) {
  const r = rng(seed); g.save(); g.translate(x, y); g.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, d = s * (0.7 + r() * 0.35); i ? g.lineTo(Math.cos(a) * d, Math.sin(a) * d) : g.moveTo(Math.cos(a) * d, Math.sin(a) * d); } g.closePath();
  g.fillStyle = '#3a2028'; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
  if (hot) { g.strokeStyle = '#ff8a2a'; g.lineWidth = 5; g.beginPath(); g.moveTo(-s * 0.4, -s * 0.1); g.lineTo(0, s * 0.1); g.lineTo(s * 0.35, -s * 0.2); g.stroke(); }
  g.restore();
  if (hot) { g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 4; i++) flame(g, x + s * 0.5 + i * s * 0.25, y - s * 0.4 - i * s * 0.2, s * (0.7 - i * 0.12), -2.2, ['#fff2a0', '#ffb030', '#ff5a10', '#a01008']); g.restore(); }
}
function pixels(g, x, y, n, s, seed, col = '#46f0ff') { const r = rng(seed); g.save(); for (let i = 0; i < n; i++) { const a = r() * 7, d = r() * s, q = 10 + r() * 22; g.globalAlpha = 0.5 + r() * 0.5; g.fillStyle = r() > 0.3 ? col : '#ffffff'; g.fillRect(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.7, q, q); } g.restore(); }
function clockRing(g, x, y, R, col = '#7affd0') {
  g.save(); glowDot(g, x, y, R * 1.5, col, 0.35); g.lineWidth = R * 0.08; g.strokeStyle = col; g.beginPath(); g.arc(x, y, R, 0, 7); g.stroke();
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.lineWidth = i % 3 ? R * 0.025 : R * 0.05; g.beginPath(); g.moveTo(x + Math.cos(a) * R * 0.82, y + Math.sin(a) * R * 0.82); g.lineTo(x + Math.cos(a) * R * 0.94, y + Math.sin(a) * R * 0.94); g.stroke(); }
  g.lineCap = 'round'; g.lineWidth = R * 0.06; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - R * 0.62); g.moveTo(x, y); g.lineTo(x, y + R * 0.5); g.stroke(); g.restore();
}
function rays(g, cx, cy, n, a, col = '#ffffff') { g.save(); g.translate(cx, cy); g.fillStyle = alpha(col, a); for (let i = 0; i < n; i++) { const a0 = i / n * Math.PI * 2; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 2400, a0, a0 + Math.PI / n * 0.8); g.closePath(); g.fill(); } g.restore(); }
function vignette(g, a = 0.55) { const v = g.createRadialGradient(W / 2, H / 2, H * 0.4, W / 2, H / 2, H * 1.05); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, `rgba(8,4,24,${a})`); g.fillStyle = v; g.fillRect(0, 0, W, H); }
const POWER = { ...POSES.stand, sB: [160, 28], sF: [160, 28], handB: 'open', handF: 'open' };
const hero = (x, y, s, expr = 'joy', o = {}) => drawPerson(g0, { who: 'hero', x, y, s, view: 'front', pose: o.pose || POWER, expr, rim: o.rim || '#fff2c8', rimW: 6, light: [0, -1], glowBody: o.glow });
let g0;
function aura(g, x, y, R) { const cs = ['#ff6a1a', '#ffd23a', '#46f0ff', '#c08aff']; cs.forEach((c, i) => glowDot(g, x + Math.cos(i * 1.6) * 40, y + Math.sin(i * 1.6) * 30, R * (1 - i * 0.12), c, 0.45)); }
function titleBlock(g, y0, rot = -0.05) {
  t3d(g, 'ЕГЕР КҮН САЙЫН', 960, y0, 128, ['#ffffff', '#dfe6ff'], { rot, side: '#2a2a6a' });
  t3d(g, 'ЖАҢА ҚАБІЛЕТ', 960, y0 + 168, 236, ['#fff7a0', '#ffd21a', '#ff8a10'], { rot, side: '#8a3a06' });
  t3d(g, 'БОЛСА ШЕ?', 960, y0 + 340, 150, ['#ffb0a0', '#ff3a3a', '#c4101a'], { rot, side: '#5a0610' });
}

export function draw(g, v = '1') {
  g0 = g; E.PX = 1; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  if (v === '1') {           // FIRE vs STORM: split world, hero in the middle holding both
    let gr = g.createLinearGradient(0, 0, W, 0); gr.addColorStop(0, '#5a0a08'); gr.addColorStop(0.3, '#e0401a'); gr.addColorStop(0.5, '#ffb35a'); gr.addColorStop(0.7, '#2a7ae0'); gr.addColorStop(1, '#0a1a5a'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.globalCompositeOperation = 'overlay'; rays(g, 960, 420, 30, 0.22); g.globalCompositeOperation = 'source-over';
    // left: volcano glow, meteors, flames rising   right: storm clouds, tornado, ice
    glowDot(g, 150, H, 700, '#ff5a10', 0.8); for (let i = 0; i < 9; i++) flameO(g, -60 + i * 85, H + 60, 170 + (i * 53 % 120), (i % 3 - 1) * 0.18);
    rock(g, 230, 180, 70, 3); rock(g, 520, 90, 45, 5); rock(g, 120, 420, 40, 8);
    g.fillStyle = alpha('#0a1030', 0.5); for (let i = 0; i < 6; i++) { g.beginPath(); g.ellipse(1300 + i * 130, 40 + (i % 2) * 50, 220, 90, 0, 0, 7); g.fill(); }
    tornado(g, 1720, 760, 640, 280);
    bolt(g, 1500, -20, 1380, 330, 21, '#bff4ff', 12); bolt(g, 1880, -20, 1800, 260, 33, '#bff4ff', 9);
    [[1840, 980, 150, 0.3], [1700, 1040, 110, -0.4], [1560, 1010, 90, 0.5], [1900, 760, 80, -0.2]].forEach(([x, y, s, r]) => shard(g, x, y, s, r));
    aura(g, 960, 560, 520);
    hero(960, 1830, 4.6, 'joy');
    fireball(g, 118, 355, 125, 4);        // in the left hand
    plasma(g, 1802, 355, 115, 6);         // in the right hand
    titleBlock(g, 655);
  }
  if (v === '2') {           // ALL AT ONCE: a halo-clock behind, every power circling the hero
    let gr = g.createRadialGradient(960, 430, 40, 960, 520, 1300); gr.addColorStop(0, '#fff0c0'); gr.addColorStop(0.15, '#ff9a5a'); gr.addColorStop(0.4, '#9a2a9a'); gr.addColorStop(0.75, '#2a1260'); gr.addColorStop(1, '#0a0420'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.globalCompositeOperation = 'overlay'; rays(g, 960, 430, 36, 0.25); g.globalCompositeOperation = 'source-over';
    clockRing(g, 960, 250, 330, '#fff2b0');
    // powers around
    fireball(g, 380, 110, 70, 11);
    bolt(g, 1500, -20, 1620, 160, 41, '#9fefff', 11); plasma(g, 1560, 110, 70, 9);
    [[260, 760, 120, -0.5], [400, 860, 90, 0.3], [170, 930, 80, 0.8]].forEach(([x, y, s, r]) => shard(g, x, y, s, r));
    tornado(g, 1700, 1010, 420, 190);
    pixels(g, 1350, 120, 60, 150, 3);
    aura(g, 960, 300, 560);
    hero(960, 1830, 4.6, 'shock');
    fireball(g, 118, 355, 110, 12); plasma(g, 1802, 355, 105, 13);
    titleBlock(g, 655, -0.04);
  }
  if (v === '3') {           // THE HUNTER: hero blazing with powers, a giant hooded shadow behind wants them
    let gr = g.createLinearGradient(0, 0, W, H); gr.addColorStop(0, '#12062a'); gr.addColorStop(0.45, '#4a1a8a'); gr.addColorStop(1, '#6a0a1a'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    // giant hunter head behind (red glow, hood, red eyes)
    glowDot(g, 1600, 300, 900, '#ff1a3a', 0.6);
    bigHead(g, 1640, 360, 400, { who: 'hunter', expr: 'angry', view: -10, rim: '#ff3a4a', rimW: 18, light: [-0.6, -0.4] });
    g.globalCompositeOperation = 'overlay'; rays(g, 700, 420, 28, 0.2); g.globalCompositeOperation = 'source-over';
    aura(g, 700, 330, 520);
    hero(700, 1760, 4.2, 'determined', { pose: { ...POWER, sF: [140, 25] } });
    fireball(g, 20, 410, 115, 21); plasma(g, 1530, 575, 95, 22);
    [[120, 980, 110, 0.4], [300, 1050, 80, -0.3]].forEach(([x, y, s, r]) => shard(g, x, y, s, r));
    titleBlock(g, 660, -0.05);
  }
  vignette(g, 0.45);
}
export { t3d, glowDot, bolt, flame, flameO, fireball, plasma, shard, tornado, rock, pixels, clockRing, rays, vignette, POWER };
