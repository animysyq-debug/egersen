// YouTube thumbnail, drawn with the video's own rig and palette (1920×1080, exported also at 1280×720)
import { E, text, FONTS, alpha, glow, rng } from '/engine/core.js';
import { bigHead } from '/project/scenes/lib/_rig.js';
import * as K from '/project/scenes/lib/_kit.js';
import { bigArm, bandScreen } from '/project/scenes/01_common.js';
const W = 1920, H = 1080, F = '"Montserrat","Inter",sans-serif';

function title(g, str, x, y, size, fill, o = {}) {           // chunky YouTube type: dark outline + hard drop shadow
  g.save(); g.font = `900 ${size}px ${F}`; g.textAlign = o.align || 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  if ('letterSpacing' in g) g.letterSpacing = `${o.sp ?? 2}px`;
  g.translate(x, y); g.rotate(o.rot || 0);
  g.fillStyle = '#0b0620'; g.fillText(str, 10, 14);                       // hard shadow
  g.lineWidth = size * 0.2; g.strokeStyle = '#0b0620'; g.strokeText(str, 0, 0);
  if (Array.isArray(fill)) { const m = g.measureText(str), gr = g.createLinearGradient(0, -size / 2, 0, size / 2); fill.forEach((c, i) => gr.addColorStop(i / (fill.length - 1), c)); g.fillStyle = gr; } else g.fillStyle = fill;
  g.fillText(str, 0, 0); g.restore();
}
function rays(g, cx, cy, n, cols, a = 1) {
  g.save(); g.translate(cx, cy);
  for (let i = 0; i < n; i++) { const a0 = (i / n) * Math.PI * 2, a1 = a0 + Math.PI / n; g.fillStyle = alpha(cols[i % cols.length], a); g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 2400, a0, a1); g.closePath(); g.fill(); }
  g.restore();
}
// ability icons (simple bold glyphs, no emoji fonts needed)
const ICON = {
  bolt(g, s) { g.beginPath(); g.moveTo(0.15 * s, -0.5 * s); g.lineTo(-0.3 * s, 0.08 * s); g.lineTo(0.02 * s, 0.08 * s); g.lineTo(-0.15 * s, 0.5 * s); g.lineTo(0.32 * s, -0.12 * s); g.lineTo(0, -0.12 * s); g.closePath(); g.fill(); },
  clock(g, s) { g.lineWidth = s * 0.11; g.beginPath(); g.arc(0, 0, s * 0.38, 0, 7); g.stroke(); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -s * 0.25); g.moveTo(0, 0); g.lineTo(s * 0.18, s * 0.08); g.stroke(); },
  eye(g, s) { g.lineWidth = s * 0.1; g.beginPath(); g.moveTo(-0.45 * s, 0); g.quadraticCurveTo(0, -0.42 * s, 0.45 * s, 0); g.quadraticCurveTo(0, 0.42 * s, -0.45 * s, 0); g.stroke(); g.beginPath(); g.arc(0, 0, s * 0.14, 0, 7); g.fill(); },
  flame(g, s) { g.beginPath(); g.moveTo(0, -0.5 * s); g.bezierCurveTo(0.4 * s, -0.1 * s, 0.38 * s, 0.45 * s, 0, 0.45 * s); g.bezierCurveTo(-0.38 * s, 0.45 * s, -0.4 * s, 0.05 * s, -0.12 * s, -0.15 * s); g.bezierCurveTo(-0.05 * s, 0.05 * s, 0.08 * s, 0.05 * s, 0, -0.5 * s); g.fill(); },
  snow(g, s) { g.lineWidth = s * 0.09; g.lineCap = 'round'; for (let i = 0; i < 3; i++) { g.save(); g.rotate(i * Math.PI / 3); g.beginPath(); g.moveTo(0, -0.45 * s); g.lineTo(0, 0.45 * s); g.moveTo(-0.13 * s, -0.33 * s); g.lineTo(0, -0.22 * s); g.lineTo(0.13 * s, -0.33 * s); g.moveTo(-0.13 * s, 0.33 * s); g.lineTo(0, 0.22 * s); g.lineTo(0.13 * s, 0.33 * s); g.stroke(); g.restore(); } },
  wave(g, s) { g.lineWidth = s * 0.1; g.lineCap = 'round'; g.beginPath(); g.arc(-0.2 * s, 0, s * 0.1, 0, 7); g.fill(); for (const r of [0.25, 0.42]) { g.beginPath(); g.arc(-0.2 * s, 0, r * s, -0.9, 0.9); g.stroke(); } },
  brain(g, s) { g.lineWidth = s * 0.09; g.beginPath(); g.arc(-0.14 * s, -0.08 * s, s * 0.24, Math.PI * 0.6, Math.PI * 1.9); g.arc(0.14 * s, -0.08 * s, s * 0.24, Math.PI * 1.1, Math.PI * 0.4); g.closePath(); g.stroke(); g.beginPath(); g.moveTo(0, -0.3 * s); g.lineTo(0, 0.18 * s); g.stroke(); },
};
function orb(g, x, y, r, col, icon) {
  glow(g, x, y, r * 2.4, col, 0.55);
  const gr = g.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.1, x, y, r); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.35, col); gr.addColorStop(1, alpha(col, 0.55));
  g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  g.lineWidth = 7; g.strokeStyle = '#0b0620'; g.stroke(); g.lineWidth = 3; g.strokeStyle = alpha('#fff', 0.7); g.beginPath(); g.arc(x, y, r - 7, 0, 7); g.stroke();
  g.save(); g.translate(x, y); g.fillStyle = '#0b0620'; g.strokeStyle = '#0b0620'; ICON[icon](g, r * 1.15); g.restore();
}
function badge(g, x, y, str, bg, fg, rot) {
  g.save(); g.translate(x, y); g.rotate(rot); g.font = `900 64px ${F}`; const w = g.measureText(str).width + 70, h = 100;
  g.fillStyle = '#0b0620'; K.rr ? 0 : 0; g.beginPath(); g.roundRect(-w / 2 + 8, -h / 2 + 10, w, h, 22); g.fill();
  g.fillStyle = bg; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 22); g.fill(); g.lineWidth = 7; g.strokeStyle = '#0b0620'; g.stroke();
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(str, 0, 4); g.restore();
}
function clockPanel(g, x, y, s, str) {                          // red digital alarm display, like the 06:00 ritual
  g.save(); g.translate(x, y); g.rotate(-0.08); g.scale(s, s);
  g.fillStyle = '#0b0620'; g.beginPath(); g.roundRect(-205, -95, 430, 210, 34); g.fill();
  g.fillStyle = '#1b1430'; g.beginPath(); g.roundRect(-215, -105, 430, 210, 34); g.fill(); g.lineWidth = 9; g.strokeStyle = '#0b0620'; g.stroke();
  g.fillStyle = '#07040f'; g.beginPath(); g.roundRect(-185, -78, 370, 156, 20); g.fill();
  g.shadowColor = '#ff3a3a'; g.shadowBlur = 40; g.font = `800 132px "JetBrains Mono", monospace`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ff4a4a'; g.fillText(str, 0, 6); g.restore();
}

function titleLine(g, parts, y, size, maxW = 1800) {        // parts: [[str, fill], ...] laid out side by side, centred
  g.save(); g.font = `900 ${size}px ${F}`; if ('letterSpacing' in g) g.letterSpacing = '2px';
  const gap = size * 0.28; let ws = parts.map(([t]) => g.measureText(t).width); let tot = ws.reduce((a, b) => a + b, 0) + gap * (parts.length - 1); g.restore();
  if (tot > maxW) { const k = maxW / tot; size *= k; ws = ws.map(w => w * k); tot = maxW; }
  let x = 960 - tot / 2; parts.forEach(([t, f], i) => { title(g, t, x + ws[i] / 2, y, size, f); x += ws[i] + gap; });
}
export function draw(g, v = 'A') {
  E.PX = 1; g.setTransform(1, 0, 0, 1, 0, 0);
  // background: violet night → magenta → dawn burst behind the hero
  const bg = g.createRadialGradient(1220, 700, 60, 1100, 640, 1500);
  bg.addColorStop(0, '#ffd27a'); bg.addColorStop(0.18, '#ff8a5a'); bg.addColorStop(0.38, '#c2408f'); bg.addColorStop(0.62, '#4a2a9a'); bg.addColorStop(1, '#120a3a');
  g.fillStyle = bg; g.fillRect(0, 0, W, H);
  g.globalCompositeOperation = 'overlay'; rays(g, 1220, 700, 28, ['#ffffff', '#000000'], 0.16); g.globalCompositeOperation = 'source-over';
  // city skyline at the bottom (Almaty-ish blocks, no landmarks)
  const r = rng(7); g.save(); g.globalAlpha = 0.6; g.fillStyle = '#1a0f3e';
  for (let x = -20; x < W; x += 70 + r() * 40) { const h = 120 + r() * 260, w = 60 + r() * 60; g.fillRect(x, H - h, w, h); g.fillStyle = alpha('#ffd27a', 0.55); for (let yy = H - h + 20; yy < H - 20; yy += 34) for (let xx = x + 12; xx < x + w - 14; xx += 22) if (r() > 0.55) g.fillRect(xx, yy, 9, 14); g.fillStyle = '#1a0f3e'; }
  g.restore(); g.fillStyle = alpha('#0b0620', 0.45); g.fillRect(0, H - 140, W, 140);

  // speed lines toward the hero
  g.save(); g.strokeStyle = alpha('#fff', 0.35); g.lineCap = 'round';
  for (let i = 0; i < 26; i++) { const a = r() * Math.PI * 2, d0 = 430 + r() * 120, d1 = d0 + 120 + r() * 260; g.lineWidth = 3 + r() * 6; g.beginPath(); g.moveTo(1220 + Math.cos(a) * d0, 700 + Math.sin(a) * d0); g.lineTo(1220 + Math.cos(a) * d1, 700 + Math.sin(a) * d1); g.stroke(); }
  g.restore();

  // the hunter: hooded, red eyes, half lost in shadow on the left (intrigue)
  g.save(); const hx = v === 'B' ? 420 : 300; const hg = g.createRadialGradient(hx, 640, 50, hx, 640, 560); hg.addColorStop(0, alpha('#ff1a3a', 0.55)); hg.addColorStop(1, alpha('#ff1a3a', 0)); g.fillStyle = hg; g.fillRect(0, 0, W, H);
  bigHead(g, hx, v === 'B' ? 760 : 800, v === 'B' ? 300 : 250, { who: 'hunter', expr: 'angry', view: 18, rim: '#ff3a4a', light: [0.8, -0.3] });
  g.restore();
  // ring of ability orbs around the hero
  const ab = [['#46f0ff', 'eye'], ['#ffd23a', 'bolt'], ['#ff6a3a', 'flame'], ['#c08aff', 'wave'], ['#7affd0', 'clock'], ['#9fd8ff', 'snow']];
  const pos = [[820, 560], [930, 420], [1520, 420], [1640, 570], [1700, 760], [760, 760]];
  ab.forEach(([c, ic], i) => orb(g, pos[i][0], pos[i][1], i === 1 || i === 2 ? 82 : 70, c, ic));

  // the hero: big shocked/excited face, warm rim from the burst
  bigHead(g, 1225, 700, 370, { who: 'hero', expr: 'shock', view: 0, tilt: -3, rim: '#fff0c8', rimW: 14, light: [0.3, -0.9] });
  // wrist band with the day counter
  bigArm(g, 1480, 1010, 0.62, -0.55, { T: 0 });
  g.save(); g.translate(1480, 1010); g.rotate(-0.55); g.scale(0.62, 0.62); bandScreen(g, 125, 0, 0.58, '1/100', { col: '#46f0ff', glowA: 1 }); g.restore();

  // title: two chunky lines, accent on the key word
  if (v === 'A') {
    titleLine(g, [['КҮН САЙЫН ЖАҢА', ['#ffffff', '#e6e0ff']]], 118, 150);
    titleLine(g, [['ҚАБІЛЕТ', ['#fff27a', '#ffc21a', '#ff9a1a']], ['БОЛСА?', ['#ff7a6a', '#ff2b3b']]], 272, 168);
    badge(g, 330, 975, '100 КҮН', '#ffc21a', '#0b0620', -0.06);
  } else {
    title(g, '100 КҮН', 960, 118, 160, '#ffffff');
    title(g, '100 ҚАБІЛЕТ?', 960, 270, 170, ['#fff27a', '#ffc21a', '#ff9a1a']);
    clockPanel(g, 330, 960, 0.75, '06:00');
  }
  // light vignette to pull the eye to the centre
  const vg = g.createRadialGradient(W / 2, H / 2, H * 0.45, W / 2, H / 2, H * 1.05); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(8,4,24,0.55)'); g.fillStyle = vg; g.fillRect(0, 0, W, H);
}
