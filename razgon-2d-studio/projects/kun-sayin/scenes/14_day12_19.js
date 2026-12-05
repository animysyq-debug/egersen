// DAY 12 (mind reading) + DAY 19 (teleport)
import { E, clamp, lerp, ease, prog, key, noise, rng, mix, alpha, shade, linGrad, radGrad, glow, text, FONTS, rr } from '/engine/core.js';
import { def } from './lib/_tpl.js';
import * as K from './lib/_kit.js';
import { PAL, AB, camOf, L } from './lib/_kit.js';
import { drawPerson, bigHead, POSES, EXTRAS } from './lib/_rig.js';
import { exprAt, valAt, bgPreset, icon } from './01_common.js';
import { SETS, drawActors } from './02_actors.js';
import { bubble } from './13_day4_7.js';
import { car, facade } from './12_day2_3.js';

const THOUGHTS = ['КЕШІГІП ҚАЛДЫМ', 'НЕСИЕ...', 'ОЛ МЕНІ ЖАҚСЫ КӨРЕ МЕ?', 'ТОҢАЗЫТҚЫШТЫ ЖАПТЫМ БА?', 'ЖАЛАҚЫ ҚАШАН?', 'БАСЫМ АУЫРАДЫ', 'ДӘРІ АЛУ КЕРЕК', 'НЕГЕ МАҒАН ҚАРАДЫ?', 'ҰЙҚЫМ КЕЛЕДІ', 'АПАМА ҚОҢЫРАУ', 'ЕМТИХАН!', 'КӨЛІК ТҰРАҒЫ ЖОҚ', 'ТЕЗІРЕК!', 'АШ ҚАЛДЫМ', 'ЖАҢБЫР ЖАУАДЫ'];
// ---------- DAY 12: metro car full of people with thought bubbles ----------
SETS.metro = {
  ctx: () => ({ light: [0, -1], rim: '#cfe0ff' }),
  bg(g, T, cam, P) { L(g, cam, 0.95, (g) => {
    g.fillStyle = linGrad(g, 0, -200, 0, 1000, ['#2e3a6a', '#1a2246']); g.fillRect(-1000, -400, 4000, 1500);
    for (let x = -800; x < 2800; x += 420) { // windows with tunnel lights streaking
      g.fillStyle = '#05060e'; rr(g, x, 210, 320, 240, 30); g.fill(); g.save(); g.beginPath(); rr(g, x, 210, 320, 240, 30); g.clip(); for (let i = 0; i < 3; i++) { const lx = ((x * 3 + i * 400 - T * 2600) % 1200 + 1200) % 1200 + x - 400; g.fillStyle = alpha('#ffd28a', 0.7); g.fillRect(lx, 300 + i * 30, 180, 6); } g.restore(); }
    g.fillStyle = '#c8d0e8'; g.fillRect(-1000, 120, 4000, 14); for (let x = -900; x < 2900; x += 150) { g.strokeStyle = '#8a90b0'; g.lineWidth = 4; g.beginPath(); g.moveTo(x, 134); g.lineTo(x, 190); g.stroke(); g.beginPath(); g.arc(x, 204, 14, 0, Math.PI * 2); g.stroke(); }
    g.fillStyle = '#3a4a8a'; g.fillRect(-1000, 640, 4000, 90); g.fillStyle = linGrad(g, 0, 880, 0, 1200, ['#3a3a58', '#22223a']); g.fillRect(-1000, 880, 4000, 400);
    glow(g, 960, 100, 900, '#e0ecff', 0.18);
  }); },
  mid(g, T, P) { const n = P.crowd ?? 7, r = rng(3);
    for (let i = 0; i < n; i++) { const x = 180 + i * 260 + (i % 2) * 40, sit = i % 3 === 1, ex = EXTRAS[i % EXTRAS.length];
      drawPerson(g, { who: 'extra', x, y: sit ? 880 : 905, s: sit ? 1.15 : 1.25, view: i % 2 ? '34' : 'front', facing: i % 4 < 2 ? 1 : -1, pose: sit ? POSES.sitBed : POSES.relaxed, expr: ['tired', 'neutral', 'sad', 'think', 'calm'][i % 5], t: T + i * 3, colors: ex, rim: '#cfe0ff' }); }
  },
  front(g, T, P, ctx, res) {
    if (P.bubbles) { const r = rng(7), t0 = P.bubbles, n = P.nb ?? 7; for (let i = 0; i < n; i++) { const at = t0 + i * (P.bstep ?? 0.12); bubble(g, 180 + i * 260 + (i % 2) * 40 + 30, 260 + (i % 3) * 90, THOUGHTS[(i + (P.bseed || 0)) % THOUGHTS.length], T, { t0: at, size: 30, think: true, tail: [-20, 120], rot: (r() - 0.5) * 0.1 }); } }
  },
  fg(g, T, cam, P) { K.dust(g, T, { n: 20, a: 0.15 }); if (P.overload) { const k = valAt(T, P.overload, 0); K.chroma(g, 4 + 14 * k); if (k > 0.5) K.glitch(g, T, k - 0.5, 4); } },
};
// a flood of thoughts around the hero's face
def('flood', (g, t, P) => {
  const T = P.globalT, cam = camOf(t, P), k = valAt(T, P.k, 1);
  bgPreset(g, 'dark', T, cam);
  L(g, cam, 0.5, (g) => { const r = rng(5); for (let i = 0; i < Math.floor(20 + k * 90); i++) { const x = r() * 2200 - 140, y = r() * 1200 - 60, s = 18 + r() * 40, ph = r(); g.save(); g.globalAlpha = 0.25 + r() * 0.5 * k; text(g, THOUGHTS[i % THOUGHTS.length], x + Math.sin(T * (0.5 + ph) + i) * 30 * k, y, { size: s, weight: 900, color: i % 5 ? '#d8c8ff' : AB.mind }); g.restore(); } K.rings(g, 960, 600, T, { col: AB.mind, n: 5, rMax: 1200, a: 0.3 * k, period: 0.6 }); });
  L(g, cam, 1, (g) => bigHead(g, 960, 620, P.r ?? 330, { who: 'hero', view: 'front', expr: exprAt(T, P.expr, 'pain'), t: T, tilt: noise(T * 6, 3) * 6 * k, light: [0, -1], rim: AB.mind, bleed: P.bleed ? clamp((T - P.bleed) / 1.2) : 0, sweat: true, look: [noise(T * 8, 1) * k, noise(T * 7, 2) * 0.5 * k] }));
  K.chroma(g, 3 + 12 * k); if (k > 0.7) K.glitch(g, T, (k - 0.7) * 2, 7);
  if (P.pulse) K.tint(g, '#ff0030', 0.1 * Math.max(0, Math.sin(T * 9)), 'screen');
});
// brain blueprint: 2% of mass, 20% of energy; then 2 000 000 × thoughts
def('brainbp', (g, t, P) => {
  const T = P.globalT, cam = camOf(t, P), t0 = P.s0 ?? P.shot.start;
  K.blueprintBG(g, T);
  L(g, cam, 1, (g) => {
    // body outline
    g.save(); g.globalAlpha = 0.85; drawPerson(g, { who: 'hero', x: 620, y: 960, s: 1.75, view: 'front', pose: POSES.stand, expr: 'neutral', t: T, rim: PAL.bpLine, colors: { top: '#1a3a7a', pants: '#12285a', skin: '#2a4a8a', hair: '#0e1a40', shoe: '#8fd0ff', sole: '#8fd0ff', string: '#8fd0ff' } }); g.restore();
    const brain = [620, 290]; glow(g, brain[0], brain[1], 120, AB.mind, 0.5 + 0.3 * Math.sin(T * 4)); icon(g, 'mind', brain[0], brain[1], 0.9, PAL.bpHi);
    K.arrow(g, brain[0] + 90, brain[1], 1050, 300, clamp((T - t0 - 0.2) / 0.4), { col: PAL.bpLine, w: 6, head: 22 });
    // two bars: mass vs energy
    const bars = [['САЛМАҒЫ', 0.02, P.massAt ?? t0 + 0.4, PAL.bpLine], ['ЭНЕРГИЯ', 0.2, P.energyAt ?? 999, PAL.bpHi]];
    bars.forEach(([lab, v, at, col], i) => { const y = 420 + i * 220, kk = ease.out(clamp((T - at) / 0.8)); if (T < at) return; text(g, lab, 1080, y - 50, { size: 34, font: FONTS.mono, weight: 800, color: col, align: 'left' }); g.strokeStyle = alpha(col, 0.5); g.lineWidth = 3; g.strokeRect(1080, y, 700, 70); g.fillStyle = col; g.fillRect(1080, y, 700 * v * kk * (i ? 1 : 3), 70); text(g, `${Math.round(v * 100 * kk)}%`, 1080 + 700 * v * kk * (i ? 1 : 3) + 30, y + 36, { size: 54, font: FONTS.mono, weight: 800, color: col, align: 'left' }); });
    if (P.mult != null) { const kk = clamp((T - P.mult) / 1.2); K.counter(g, 1430, 900, T, { t0: P.mult, t1: P.mult + 1.6, from: 1, to: 2000000, size: 90, col: '#ff6a6a', suffix: '' }); if (T > P.mult) text(g, '× АДАМ ОЙЫ', 1430, 990, { size: 34, font: FONTS.mono, weight: 800, color: '#ff6a6a' }); }
  });
  K.halftone(g, 0.05);
});
// cold thought: icy void with the hunter's thought typed in frost
def('coldthought', (g, t, P) => {
  const T = P.globalT, cam = camOf(t, P);
  K.sky(g, ['#02050c', '#081428', '#0e2240']);
  L(g, cam, 0.5, (g) => { const r = rng(14); for (let i = 0; i < 80; i++) { const x = r() * 1920, y = ((r() * 1080 + T * (20 + r() * 40)) % 1100) - 10; g.fillStyle = alpha('#cfe8ff', 0.2 + r() * 0.5); g.beginPath(); g.arc(x, y, 1 + r() * 3, 0, Math.PI * 2); g.fill(); } glow(g, 960, 540, 700, '#5ab0ff', 0.18); });
  L(g, cam, 1, (g) => {
    if (P.hunter) { g.save(); g.globalAlpha = 0.5; drawPerson(g, { who: 'hunter', x: 1500, y: 1100, s: 2.1, view: 'front', pose: POSES.hunterStand, t: T, rim: '#9fd0ff', reveal: false }); g.restore(); }
    for (const [at, str, y, sz, col] of (P.lines || [])) { const k = T - at; if (k < 0) continue; const n = Math.floor(clamp(k / (str.length * 0.05)) * str.length); g.save(); g.shadowColor = '#5ab0ff'; g.shadowBlur = 30; text(g, str.slice(0, n), P.x ?? 960, y, { size: sz || 80, font: FONTS.mono, weight: 800, color: col || '#dff2ff' }); g.restore(); }
  });
  K.tint(g, '#9fd0ff', 0.06, 'screen'); K.vignette(g, 0.7);
});

// ---------- DAY 19: teleport ----------
// hero dissolves into pixels (P.out) or assembles (P.in)
function pixelHero(g, T, o) { const { x, y, s, t0, dir = 'out', col = AB.tele, view = '34', facing = 1, pose = POSES.stand, expr = 'determined' } = o;
  const pz = typeof pose === 'string' ? POSES[pose] : pose; const k = clamp((T - t0) / 0.7), vis = dir === 'out' ? 1 - k : k;
  if (vis > 0.02) { g.save(); g.globalAlpha = vis; drawPerson(g, { who: 'hero', x, y, s, view, facing, pose: pz, expr, t: T, rim: col }); g.restore(); }
  if (k > 0 && k < 1) { const r = rng(31); g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 220; i++) { const px = x + (r() - 0.5) * 160 * s, py = y - r() * 380 * s, d = dir === 'out' ? k : 1 - k, sz = 6 + r() * 12; const ox = px + (r() - 0.5) * 300 * d, oy = py - r() * 500 * d; g.fillStyle = alpha(i % 3 ? col : '#ffffff', (1 - d) * 0.9 + 0.1); g.fillRect(ox, oy, sz, sz); } glow(g, x, y - 200 * s, 260 * s, col, 0.5 * Math.sin(k * Math.PI)); g.restore(); }
}
SETS.tele = {
  ctx: () => ({ light: [1, -0.6], rim: '#ffd6a8' }),
  bg(g, T, cam, P) { const city = P.city || 'almaty';
    if (city === 'almaty') { K.sky(g, ['#3a3a8a', '#7a6aaa', '#e8a0a0', '#ffd6a8']); L(g, cam, 0.3, (g) => { K.mountains(g, -600, 780, 3400, { h: 420, col: '#4a3a7a', snow: '#e8e0f8', seed: 6 }); }); }
    else { K.sky(g, ['#2a4a8a', '#6a8ac0', '#c8d8f0']); L(g, cam, 0.3, (g) => { K.skyline(g, -600, 800, 3400, { seed: 19, col: '#3a4a7a', hMin: 160, hMax: 460, lit: 0.05 }); K.sphereTower(g, 1300, 800, 520, '#5a6a9a', PAL.gold); }); }
    L(g, cam, 0.7, (g) => facade(g, -900, 760, 4000, { seed: city === 'almaty' ? 5 : 13, col: city === 'almaty' ? '#3e3270' : '#3a4a78', lit: 0.2, floors: 5, T }));
    L(g, cam, 0.95, (g) => { g.fillStyle = '#5a4e80'; g.fillRect(-1200, 760, 4400, 50); g.fillStyle = '#2c2648'; g.fillRect(-1200, 810, 4400, 400); });
  },
  mid(g, T, P) {
    if (P.wall) { const crash = P.crash ?? 1e9, x = 1250; g.fillStyle = linGrad(g, x, 0, x + 600, 0, ['#8a7aa8', '#5a4a78']); g.fillRect(x, 100, 900, 810); g.strokeStyle = alpha('#2a2040', 0.5); g.lineWidth = 4; for (let y = 140; y < 900; y += 60) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + 900, y); g.stroke(); for (let bx = x + ((y / 60) % 2) * 60; bx < x + 900; bx += 120) { g.beginPath(); g.moveTo(bx, y); g.lineTo(bx, y + 60); g.stroke(); } }
      if (T > crash) { K.cracks(g, x + 10, 600, clamp((T - crash) / 0.2), { seed: 3, n: 10, len: 500, col: 'rgba(20,10,30,.9)', w: 7 }); g.fillStyle = alpha('#120a1e', 0.7); g.beginPath(); g.ellipse(x + 20, 600, 60, 220, 0, 0, Math.PI * 2); g.fill(); K.debris(g, T, { x: x, y: 700, t0: crash, n: 40, col: '#8a7aa8', speed: 900 }); K.smoke(g, T, { x: x, y: 700, n: 10, col: '#c8b8e0', a: 0.3 * clamp(1 - (T - crash) / 2), size: 200, rise: 100 }); } }
    if (P.pix) for (const o of P.pix) pixelHero(g, T, o);
    if (P.carFly) { const k = clamp((T - P.carFly) / 0.5); car(g, lerp(-700, 1000, k), 905, 600, '#c03a4a', { tilt: 0 }); }
  },
  front(g, T, P, ctx, res) { if (P.streak != null) { const k = T - P.streak; if (k > 0 && k < 0.3) { g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = linGrad(g, 0, 0, 1250, 0, [alpha(AB.tele, 0), alpha(AB.tele, 0.9)]); g.fillRect(0, 380, 1250, 420); g.restore(); } } },
  fg(g, T, cam, P) { K.dust(g, T, { n: 30, a: 0.2 }); },
};
// globe blueprint: rotation speeds at two latitudes
def('globe', (g, t, P) => {
  const T = P.globalT, cam = camOf(t, P), t0 = P.s0 ?? P.shot.start;
  K.blueprintBG(g, T);
  L(g, cam, 1, (g) => {
    const cx = 820, cy = 560, R = 380; g.strokeStyle = PAL.bpLine; g.lineWidth = 4; g.beginPath(); g.arc(cx, cy, R, 0, Math.PI * 2); g.stroke();
    g.lineWidth = 2; g.strokeStyle = alpha(PAL.bpLine, 0.5); for (let i = -2; i <= 2; i++) { const yy = cy + i * R * 0.38; const rx = Math.sqrt(R * R - (yy - cy) ** 2); g.beginPath(); g.ellipse(cx, yy, rx, rx * 0.12, 0, 0, Math.PI * 2); g.stroke(); }
    for (let i = 0; i < 6; i++) { const ph = ((T * 0.25 + i / 6) % 1) * Math.PI; const rx = Math.abs(Math.cos(ph)) * R; g.beginPath(); g.ellipse(cx, cy, rx, R, 0, 0, Math.PI * 2); g.stroke(); }
    // axis + spin arrow
    g.strokeStyle = PAL.bpHi; g.lineWidth = 4; g.beginPath(); g.moveTo(cx, cy - R - 80); g.lineTo(cx, cy + R + 80); g.stroke(); g.beginPath(); g.ellipse(cx, cy - R - 40, 80, 20, 0, 0.2, Math.PI * 1.6); g.stroke();
    const pts = [['АЛМАТЫ', 30, P.almAt ?? t0 + 0.3, '#ffd166'], ['АСТАНА', 58, P.astAt ?? 999, '#ff8a6a']];
    for (const [n, lat, at, col] of pts) { if (T < at) continue; const yy = cy - Math.sin(lat * Math.PI / 180) * R, rx = Math.cos(lat * Math.PI / 180) * R, x = cx + rx * 0.35; const k = clamp((T - at) / 0.6);
      g.fillStyle = col; g.beginPath(); g.arc(x, yy, 12, 0, Math.PI * 2); g.fill(); K.arrow(g, x, yy, x + 260 * Math.cos(lat * Math.PI / 180) * 1.3, yy + (lat > 45 ? -30 : 10), k, { col, w: 8, head: 30 }); K.label(g, n, x - 20, yy - 40, T, { t0: at, col, size: 30, align: 'right' }); }
    for (const [at, str, x, y, col, sz] of (P.labels || [])) K.label(g, str, x, y, T, { t0: at, col: col || PAL.bpLine, size: sz || 40 });
  });
  K.halftone(g, 0.05);
});
