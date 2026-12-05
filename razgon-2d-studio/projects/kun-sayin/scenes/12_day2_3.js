// DAY 2 (strength) + DAY 3 (speed)
import { E, clamp, lerp, ease, prog, key, noise, rng, mix, alpha, shade, linGrad, radGrad, glow, text, FONTS, rr } from '/engine/core.js';
import { def } from './lib/_tpl.js';
import * as K from './lib/_kit.js';
import { PAL, AB, camOf, L } from './lib/_kit.js';
import { drawPerson, bigHead, POSES, EXTRAS } from './lib/_rig.js';
import { exprAt, valAt, bgPreset, icon } from './01_common.js';
import { SETS, drawActors } from './02_actors.js';

// ---------- props ----------
export function car(g, x, y, w, col, o = {}) { // side view, facing left; (x,y) = front-bottom of the body
  const h = w * 0.32, tilt = o.tilt || 0; g.save(); g.translate(x + w, y); g.rotate(-tilt); g.translate(-w, 0);
  g.fillStyle = alpha('#000', 0.35); g.beginPath(); g.ellipse(w / 2, 6, w * 0.55, 14, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = linGrad(g, 0, -h, 0, 0, [shade(col, 0.15), col, shade(col, -0.35)]); g.beginPath(); g.moveTo(w * 0.04, -h * 0.25); g.quadraticCurveTo(0, -h * 0.55, w * 0.12, -h * 0.6); g.lineTo(w * 0.3, -h * 0.66); g.quadraticCurveTo(w * 0.38, -h * 1.12, w * 0.52, -h * 1.15); g.lineTo(w * 0.74, -h * 1.12); g.quadraticCurveTo(w * 0.86, -h * 1.0, w * 0.92, -h * 0.66); g.lineTo(w * 0.99, -h * 0.6); g.lineTo(w, -h * 0.18); g.lineTo(w * 0.96, -h * 0.08); g.lineTo(w * 0.06, -h * 0.08); g.closePath(); g.fill();
  g.fillStyle = linGrad(g, 0, -h * 1.1, 0, -h * 0.66, ['#9ab8e8', '#3a4a7a']); g.beginPath(); g.moveTo(w * 0.36, -h * 0.68); g.quadraticCurveTo(w * 0.42, -h * 1.04, w * 0.53, -h * 1.06); g.lineTo(w * 0.6, -h * 1.06); g.lineTo(w * 0.6, -h * 0.68); g.closePath(); g.fill(); g.beginPath(); g.moveTo(w * 0.63, -h * 0.68); g.lineTo(w * 0.63, -h * 1.06); g.lineTo(w * 0.73, -h * 1.04); g.quadraticCurveTo(w * 0.82, -h * 0.94, w * 0.86, -h * 0.68); g.closePath(); g.fill();
  g.fillStyle = '#ffe9a8'; rr(g, w * 0.02, -h * 0.52, w * 0.06, h * 0.12, 6); g.fill(); g.fillStyle = '#ff4a4a'; rr(g, w * 0.95, -h * 0.55, w * 0.04, h * 0.12, 4); g.fill();
  g.strokeStyle = alpha('#000', 0.25); g.lineWidth = 3; g.beginPath(); g.moveTo(w * 0.61, -h * 0.66); g.lineTo(w * 0.61, -h * 0.12); g.stroke();
  if (o.bumper !== false) { g.fillStyle = '#2a2a38'; rr(g, -w * 0.01, -h * 0.26, w * 0.16, h * 0.16, 10); g.fill(); } else { g.fillStyle = '#121018'; rr(g, w * 0.02, -h * 0.24, w * 0.1, h * 0.12, 6); g.fill(); }
  if (o.dent) { g.fillStyle = alpha('#000', 0.3); g.beginPath(); g.ellipse(w * 0.1, -h * 0.35, 30, 18, 0, 0, Math.PI * 2); g.fill(); }
  for (const wx of [w * 0.2, w * 0.8]) { g.fillStyle = '#0e0c16'; g.beginPath(); g.arc(wx, 0, h * 0.3, 0, Math.PI * 2); g.fill(); g.fillStyle = '#7a7890'; g.beginPath(); g.arc(wx, 0, h * 0.14, 0, Math.PI * 2); g.fill(); }
  g.restore(); }
export function bumper(g, x, y, s, rot) { g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); g.fillStyle = '#2a2a38'; rr(g, -80, -18, 160, 36, 12); g.fill(); g.fillStyle = '#3a3a4a'; g.fillRect(-70, -6, 140, 6); g.strokeStyle = '#8a8aa0'; g.lineWidth = 3; for (const sx of [-1, 1]) { g.beginPath(); g.moveTo(sx * 80, -10); g.lineTo(sx * 100, -22); g.lineTo(sx * 92, -4); g.lineTo(sx * 108, 6); g.stroke(); } g.restore(); }
export function facade(g, x0, base, w, o = {}) { const { seed = 3, col = '#3a2f64', win = '#ffd28a', lit = 0.35, floors = 5, T = 0, broken = null } = o; const r = rng(seed); let x = x0; let bi = 0;
  while (x < x0 + w) { const bw = 260 + r() * 160, fh = 120, h = fh * (floors - 1 + Math.floor(r() * 3)) + 60, c = shade(col, (r() - 0.5) * 0.25); g.fillStyle = linGrad(g, 0, base - h, 0, base, [shade(c, 0.08), shade(c, -0.25)]); g.fillRect(x, base - h, bw - 10, h);
    g.fillStyle = shade(c, -0.35); g.fillRect(x - 6, base - h - 14, bw + 2, 18);
    for (let fy = base - h + 40; fy < base - 140; fy += fh) for (let wx = x + 28; wx < x + bw - 70; wx += 76) { const on = r() < lit, id = bi++; const br = broken ? broken(wx + 22, fy + 30, id) : 0;
      g.fillStyle = br > 0 ? '#0a0814' : on ? alpha(win, 0.85) : linGrad(g, 0, fy, 0, fy + 66, ['#6a7ab8', '#2a3060']); g.fillRect(wx, fy, 46, 66); if (br > 0 && br < 1) { glow(g, wx + 23, fy + 33, 60, '#ffffff', 0.5 * (1 - br)); } g.fillStyle = shade(c, -0.4); g.fillRect(wx - 4, fy + 66, 54, 6); }
    g.fillStyle = shade(c, -0.45); g.fillRect(x + bw / 2 - 40, base - 120, 80, 120); x += bw; } }
function brokenFn(T, P) { if (P.broken === true) return (x, y, id) => (id % 3 !== 1 && y > 300 ? 1 : 0); if (P.streak) { const sx = valAt(T, P.streak, -400); return (x, y, id) => (y > 250 && id % 4 !== 2 && x < sx * 0.9 ? clamp((sx * 0.9 - x) / 300) : 0); } return null; }
function streetBase(g, T, cam, P) {
  const sk = P.skyCols || ['#3a3a8a', '#7a6aaa', '#e8a0a0', '#ffd6a8'];
  K.sky(g, sk);
  L(g, cam, 0.1, (g) => { glow(g, 1500, 820, 700, '#ffc89a', 0.4); });
  L(g, cam, 0.3, (g) => { if (P.mountains) K.mountains(g, -600, 760, 3400, { h: 380, col: '#4a3a7a', snow: '#e0d8f4', seed: 6 }); K.skyline(g, -600, 820, 3400, { seed: 7, col: '#3a2c6a', hMin: 80, hMax: 300, lit: 0.1 }); });
  L(g, cam, 0.7, (g) => facade(g, -900, 760, 4000, { seed: P.facadeSeed || 5, col: '#3e3270', lit: 0.25, floors: 5, T, broken: brokenFn(T, P) }));
  L(g, cam, 0.95, (g) => { g.fillStyle = '#5a4e80'; g.fillRect(-1200, 760, 4400, 50); g.fillStyle = '#2c2648'; g.fillRect(-1200, 810, 4400, 400); g.fillStyle = alpha('#fff', 0.5); for (let x = -1200; x < 3200; x += 220) g.fillRect(x + ((P.roadScroll ? T * P.roadScroll : 0) % 220), 980, 110, 10);
    for (let x = -1000; x < 3200; x += 700) { g.fillStyle = '#1e1838'; g.fillRect(x, 470, 10, 300); g.fillRect(x - 40, 470, 60, 10); glow(g, x - 30, 482, 140, '#ffd6a0', 0.25); } });
}
// ---------- DAY 2: car + bumper ----------
SETS.street = {
  ctx: () => ({ light: [1, -0.6], rim: '#ffd6a8' }),
  bg(g, T, cam, P) { streetBase(g, T, cam, P); },
  mid(g, T, P) {
    if (P.car === false) return;
    const tear = P.tear ?? 1e9, lift = valAt(T, P.lift, 0), torn = T >= tear;
    const tilt = torn ? Math.max(0, lift * Math.exp(-(T - tear) * 6) * Math.cos((T - tear) * 18)) * 0.12 : lift * 0.12;
    car(g, P.carX ?? 1000, P.carY ?? 900, 620, P.carCol || '#3a6ad0', { tilt, bumper: !torn, dent: P.dent && T > P.dent });
    if (torn && T - tear < 0.6) { K.debris(g, T, { x: (P.carX ?? 1000) + 20, y: 860, t0: tear, n: 18, col: '#c0c0d0', speed: 600 }); glow(g, (P.carX ?? 1000) + 20, 860, 160, '#fff6c0', 0.6 * (1 - (T - tear) / 0.6)); }
  },
  front(g, T, P, ctx, res) {
    const tear = P.tear ?? 1e9;
    if (T >= tear && res[0] && P.holdBumper !== false) { const h = res[0].handF, hb = res[0].handB; bumper(g, (h[0] + hb[0]) / 2, (h[1] + hb[1]) / 2 - 10, 1.2, Math.atan2(h[1] - hb[1], h[0] - hb[0]) * 0.3); }
    const sink = valAt(T, P.sink, 0);
    if (sink > 0) { const x = res[0] ? res[0].pelvis[0] : 900; g.fillStyle = '#2c2648'; g.beginPath(); g.moveTo(x - 260, 905); g.lineTo(x + 260, 905); g.lineTo(x + 300, 1200); g.lineTo(x - 300, 1200); g.closePath(); g.fill(); K.cracks(g, x, 905, sink, { seed: 4, n: 7, len: 380, col: 'rgba(10,6,20,.9)', w: 6 }); g.fillStyle = '#4a3e70'; g.beginPath(); g.ellipse(x, 905, 140 * sink + 40, 16, 0, 0, Math.PI * 2); g.fill(); if (P.sinkAt) K.debris(g, T, { x, y: 900, t0: P.sinkAt, n: 26, col: '#4a3e70', speed: 520 }); }
    if (P.arrows) for (const [at, x0, y0, x1, y1, lab, col] of P.arrows) { K.arrow(g, x0, y0, x1, y1, clamp((T - at) / 0.4), { col: col || PAL.gold, w: 12, head: 40 }); if (lab && T > at + 0.2) text(g, lab, (x0 + x1) / 2, Math.min(y0, y1) - 40, { size: 54, weight: 900, color: col || PAL.gold }); }
  },
  fg(g, T, cam, P) { K.dust(g, T, { n: 30, col: '#ffe6c0', a: 0.25 }); if (P.bp) { K.tint(g, '#0e2a5c', 0.55, 'multiply'); K.halftone(g, 0.06); } },
};
// metal stress blueprint: grid tearing under a grip
def('metalbp', (g, t, P) => {
  const T = P.globalT, cam = camOf(t, P), t0 = P.s0 ?? P.shot.start, k = clamp((T - t0 - 0.4) / 1.6);
  K.blueprintBG(g, T);
  L(g, cam, 1, (g) => {
    const cx = 960, cy = 560; g.strokeStyle = PAL.bpLine; g.lineWidth = 3;
    for (let i = -8; i <= 8; i++) for (let j = -4; j <= 4; j++) { const x = cx + i * 60, y = cy + j * 60, d = Math.hypot(i, j * 1.2), pull = Math.max(0, 1 - d / 5) * k * 90; const px = x, py = y - pull; g.fillStyle = alpha(mix(PAL.bpLine, '#ff4a4a', Math.max(0, 1 - d / 4) * k), 0.9); g.beginPath(); g.arc(px, py, 6, 0, Math.PI * 2); g.fill();
      if (i < 8) { const d2 = Math.hypot(i + 1, j * 1.2), p2 = Math.max(0, 1 - d2 / 5) * k * 90, broken = k > 0.6 && d < 2.2 && (i + j) % 2 === 0; if (!broken) { g.strokeStyle = alpha(mix(PAL.bpLine, '#ff4a4a', Math.max(0, 1 - d / 4) * k), 0.7); g.beginPath(); g.moveTo(px, py); g.lineTo(x + 60, y - p2); g.stroke(); } } }
    // giant hand pulling up
    icon(g, 'strength', cx, cy - 330 - k * 90, 2.2, '#ffd166');
    K.arrow(g, cx, cy - 170 - k * 90, cx, cy - 420 - k * 90, clamp((T - t0) / 0.5), { col: '#ffd166', w: 10, head: 34 });
    for (const [at, str, x, y, col] of (P.labels || [])) K.label(g, str, x, y, T, { t0: at, col: col || PAL.bpLine, size: 32 });
  });
  K.halftone(g, 0.05);
});
// ---------- DAY 3: running ----------
SETS.run = {
  ctx: () => ({ light: [1, -0.5], rim: '#ffe08a' }),
  bg(g, T, cam, P) { streetBase(g, T, cam, { ...P, roadScroll: P.scroll ? -P.scroll : 0 }); if (P.scroll) { L(g, cam, 0.7, (g) => K.hLines(g, T, { n: 50, col: '#fff', a: 0.35, vx: -P.scroll * 3, y0: 100, y1: 1000, len: [200, 700] })); } },
  front(g, T, P, ctx, res) {
    if (P.dustAt) K.debris(g, T, { x: P.dustX ?? 700, y: 900, t0: P.dustAt, n: 40, col: '#8a7aa8', speed: 700 });
    if (P.boom != null) { const k = T - P.boom; if (k > 0 && k < 1.2) { g.save(); g.strokeStyle = alpha('#ffffff', 0.8 * (1 - k / 1.2)); g.lineWidth = 14 * (1 - k / 1.2) + 2; const x = P.boomX ?? 900, y = P.boomY ?? 700; g.beginPath(); g.ellipse(x, y, 60 + k * 1400, 30 + k * 700, 0, 0, Math.PI * 2); g.stroke(); g.restore(); glow(g, P.boomX ?? 900, P.boomY ?? 700, 400, '#fff', 0.5 * Math.max(0, 1 - k * 3)); } }
    if (P.streak) { const x = valAt(T, P.streak, -400); g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = linGrad(g, x - 900, 0, x, 0, [alpha(AB.speed, 0), alpha(AB.speed, 0.7)]); g.fillRect(x - 900, 640, 900, 180); glow(g, x, 730, 160, AB.speed, 0.8); g.restore(); if (P.shardsFrom) K.shards(g, T, { x: x - 300, y: 450, t0: P.shardsFrom, n: 60, col: '#cfe8ff', speed: 700, grav: 1200, dir: Math.PI / 2, spread: 1.4 }); }
  },
  fg(g, T, cam, P) { if (P.cone) K.speedLines(g, T, { col: '#ffffff', a: 0.5, n: 70, cx: P.cone[0], cy: P.cone[1], r0: 200, len: 1200, w: 4 }); K.dust(g, T, { n: 30, a: 0.2 }); },
};
// stylised map: Almaty → Astana in 10 minutes
def('map', (g, t, P) => {
  const T = P.globalT, cam = camOf(t, P), t0 = P.s0 ?? P.shot.start, k = clamp((T - t0 - 0.3) / (P.travel ?? 1.6));
  K.sky(g, ['#0d0b24', '#16123a', '#1e1848']);
  L(g, cam, 1, (g) => {
    g.strokeStyle = alpha('#8fa0ff', 0.08); g.lineWidth = 1; for (let x = 0; x < 1920; x += 60) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 1080); g.stroke(); } for (let y = 0; y < 1080; y += 60) { g.beginPath(); g.moveTo(0, y); g.lineTo(1920, y); g.stroke(); }
    // abstract land mass (stylised, not a real border)
    g.fillStyle = '#2a2458'; g.beginPath(); const r = rng(9); const pts = []; for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2, rad = 420 + r() * 80; pts.push([960 + Math.cos(a) * rad * 1.7, 540 + Math.sin(a) * rad * 0.95]); } pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.fill();
    const A = [1320, 860], B = [1040, 300], C = [1350, 600];
    const curve = Array.from({ length: 40 }, (_, i) => { const u = i / 39; return [lerp(lerp(A[0], C[0], u), lerp(C[0], B[0], u), u), lerp(lerp(A[1], C[1], u), lerp(C[1], B[1], u), u)]; });
    K.drawOn(g, curve, 1, { col: alpha('#ffffff', 0.15), w: 6, dash: [16, 14] }); K.drawOn(g, curve, k, { col: AB.speed, w: 10 });
    const pi = Math.min(39, Math.floor(k * 39)); glow(g, curve[pi][0], curve[pi][1], 120, AB.speed, 0.7); g.fillStyle = '#fff'; g.beginPath(); g.arc(curve[pi][0], curve[pi][1], 12, 0, Math.PI * 2); g.fill();
    for (const [p, n] of [[A, 'АЛМАТЫ'], [B, 'АСТАНА']]) { g.fillStyle = PAL.red; g.beginPath(); g.arc(p[0], p[1], 16, 0, Math.PI * 2); g.fill(); text(g, n, p[0] + 34, p[1], { size: 44, weight: 900, align: 'left', color: '#fff' }); }
    const mins = k * 10; text(g, `${String(Math.floor(mins)).padStart(2, '0')}:${String(Math.floor((mins % 1) * 60)).padStart(2, '0')}`, 420, 540, { size: 180, font: FONTS.mono, weight: 800, color: AB.speed });
    text(g, '≈ 1000 КМ', 420, 680, { size: 50, font: FONTS.mono, weight: 800, color: alpha('#fff', 0.7) });
  });
});
// Mach cone blueprint
def('machbp', (g, t, P) => {
  const T = P.globalT, cam = camOf(t, P), t0 = P.s0 ?? P.shot.start, k = T - t0, v = valAt(T, P.v, 1.6);
  K.blueprintBG(g, T);
  L(g, cam, 1, (g) => {
    const x = 400 + ((k * 360) % 1600), y = 560; g.strokeStyle = alpha(PAL.bpLine, 0.7); g.lineWidth = 3;
    for (let i = 1; i <= 14; i++) { const age = i * 0.18, ex = x - age * 360 * v / 1.0 * 0.62, r = age * 360 * 0.62; if (ex + r < -100) continue; g.globalAlpha = Math.max(0, 1 - i / 15); g.beginPath(); g.arc(ex, y, r, 0, Math.PI * 2); g.stroke(); }
    g.globalAlpha = 1; if (v > 1) { const half = Math.asin(1 / v); g.strokeStyle = PAL.bpHi; g.lineWidth = 6; g.beginPath(); g.moveTo(x - 1400 * Math.cos(half), y - 1400 * Math.sin(half)); g.lineTo(x, y); g.lineTo(x - 1400 * Math.cos(half), y + 1400 * Math.sin(half)); g.stroke(); }
    icon(g, 'speed', x, y, 0.8, PAL.bpHi); glow(g, x, y, 90, PAL.bpHi, 0.5);
    text(g, `${Math.round(1235 * v / 1.6 * (P.kmh ? 1 : 1))} км/сағ`, 960, 930, { size: 70, font: FONTS.mono, weight: 800, color: v > 1 ? PAL.bpHi : PAL.bpLine });
    for (const [at, str, x2, y2, col] of (P.labels || [])) K.label(g, str, x2, y2, T, { t0: at, col: col || PAL.bpLine, size: 32 });
  });
  K.halftone(g, 0.05);
});
// calories blueprint: running line-figure + counter
def('calbp', (g, t, P) => {
  const T = P.globalT, cam = camOf(t, P);
  K.blueprintBG(g, T);
  L(g, cam, 1, (g) => {
    g.save(); g.globalAlpha = 0.9; drawPerson(g, { who: 'hero', x: 520, y: 900, s: 1.9, view: 'side', pose: (() => { const ph = T * 9; const s = Math.sin(ph), c = Math.cos(ph); return { ...POSES.stand, lean: 14, sF: [-s * 60, 90], sB: [s * 60, 90], hF: [s * 46 + 12, 30 + Math.max(0, -c) * 80], hB: [-s * 46 + 12, 30 + Math.max(0, c) * 80], handF: 'fist', handB: 'fist', y: 0.15 }; })(), expr: 'determined', t: T, rim: PAL.bpLine, colors: { top: '#1a3a7a', pants: '#12285a', skin: '#2a4a8a', hair: '#0e1a40', shoe: '#8fd0ff', sole: '#8fd0ff', string: '#8fd0ff' } }); g.restore();
    K.hLines(g, T, { n: 20, col: PAL.bpLine, a: 0.4, vx: -1800, y0: 500, y1: 900 });
    for (const [at, str, x, y, col, sz] of (P.labels || [])) K.label(g, str, x, y, T, { t0: at, col: col || PAL.bpLine, size: sz || 40 });
    if (P.count) K.counter(g, 1300, 560, T, { t0: P.count[0], t1: P.count[1], from: 0, to: P.count[2], size: 170, col: PAL.bpHi, suffix: '' });
    if (P.count) text(g, 'ККАЛ', 1300, 680, { size: 60, font: FONTS.mono, weight: 800, color: PAL.bpLine });
  });
  K.halftone(g, 0.05);
});
// a month of food in one day: calendar fills with plates
def('month', (g, t, P) => {
  const T = P.globalT, cam = camOf(t, P), t0 = P.s0 ?? P.shot.start;
  K.sky(g, ['#1a0e1e', '#2a1430', '#3a1a3a']);
  L(g, cam, 1, (g) => {
    for (let i = 0; i < 35; i++) { const cx = 520 + (i % 7) * 150, cy = 250 + Math.floor(i / 7) * 140, k = clamp((T - t0 - 0.2 - i * 0.035) / 0.25); g.fillStyle = 'rgba(255,255,255,.06)'; rr(g, cx - 64, cy - 58, 128, 116, 14); g.fill(); text(g, String(i + 1), cx - 46, cy - 38, { size: 20, font: FONTS.mono, weight: 700, color: alpha('#fff', 0.4), align: 'left' });
      if (i < 33 && k > 0) { g.save(); g.translate(cx, cy + 8); g.scale(ease.outBack(k), ease.outBack(k)); g.fillStyle = '#f4ecf8'; g.beginPath(); g.ellipse(0, 10, 50, 22, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = ['#e8a040', '#d05a3a', '#7ab04a', '#c8783a'][i % 4]; g.beginPath(); g.ellipse(0, 0, 32, 18, 0, 0, Math.PI * 2); g.fill(); g.restore(); } }
    text(g, 'БІР АЙ ТАМАҚ', 960, 90, { size: 60, weight: 900, color: '#fff' });
  });
});
// grocery store: you empty the fridge and collapse
SETS.store = {
  ctx: () => ({ light: [0, -1], rim: '#dff0ff' }),
  bg(g, T, cam, P) { L(g, cam, 0.95, (g) => {
    g.fillStyle = linGrad(g, 0, -300, 0, 900, ['#d8dcef', '#9aa0c8']); g.fillRect(-1000, -400, 4000, 1300);
    for (let x = -800; x < 2800; x += 300) { g.fillStyle = '#ffffff'; g.fillRect(x, 40, 200, 16); glow(g, x + 100, 48, 200, '#ffffff', 0.25); }
    // fridges
    for (let i = -2; i < 6; i++) { const x = i * 360 + 100; g.fillStyle = '#2a3050'; g.fillRect(x, 220, 340, 660); g.fillStyle = linGrad(g, 0, 240, 0, 860, ['#cfe8ff', '#7aa0d0']); g.fillRect(x + 14, 236, 312, 628); const empty = P.empty && i === 1 ? valAt(T, P.empty, 0) : 0;
      for (let sy = 0; sy < 5; sy++) { g.fillStyle = '#9ab0d8'; g.fillRect(x + 14, 330 + sy * 120, 312, 8); const r = rng(i * 10 + sy); for (let p = 0; p < 7; p++) { if (r() < empty) continue; g.fillStyle = ['#e85a4a', '#4ab0e8', '#f0c040', '#7ad06a', '#ffffff'][(p + sy + i) % 5]; rr(g, x + 26 + p * 42, 260 + sy * 120, 32, 66, 6); g.fill(); } } }
    g.fillStyle = linGrad(g, 0, 880, 0, 1300, ['#b8bcd8', '#7a7ea8']); g.fillRect(-1000, 880, 4000, 500);
    g.strokeStyle = alpha('#fff', 0.25); g.lineWidth = 3; for (let x = -1000; x < 3000; x += 120) { g.beginPath(); g.moveTo(x, 880); g.lineTo(x * 1.2 - 200, 1300); g.stroke(); }
  }); },
  front(g, T, P) { if (P.trash) { const r = rng(5); const n = Math.floor(valAt(T, P.trash, 0)); for (let i = 0; i < n; i++) { g.save(); g.translate(500 + r() * 900, 900 + r() * 80); g.rotate(r() * 6); g.fillStyle = ['#e85a4a', '#4ab0e8', '#f0c040', '#7ad06a', '#ffffff'][i % 5]; rr(g, -18, -30, 36, 60, 6); g.fill(); g.restore(); } } if (P.battery != null) { const v = valAt(T, P.battery, 1); g.save(); g.translate(1500, 330); g.fillStyle = 'rgba(14,10,34,.8)'; rr(g, -150, -70, 300, 140, 20); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 8; rr(g, -110, -40, 200, 80, 12); g.stroke(); g.fillStyle = '#fff'; g.fillRect(92, -16, 16, 32); g.fillStyle = v < 0.25 ? PAL.red : '#7ad06a'; g.fillRect(-100, -30, 180 * v, 60); g.restore(); } },
  fg(g, T, cam, P) { K.vignette(g, 0.4); },
};
