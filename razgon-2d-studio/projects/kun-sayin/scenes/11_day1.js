// DAY 1 (invisibility) + reusable bedroom / bathroom sets
import { E, clamp, lerp, ease, prog, key, noise, rng, mix, alpha, shade, linGrad, radGrad, glow, text, FONTS, rr } from '/engine/core.js';
import { def } from './lib/_tpl.js';
import * as K from './lib/_kit.js';
import { PAL, AB, camOf, L } from './lib/_kit.js';
import { drawPerson, bigHead, POSES } from './lib/_rig.js';
import { exprAt, valAt, bgPreset, icon } from './01_common.js';
import { SETS, drawActors } from './02_actors.js';

const TOD = { // time of day palettes for windows/rooms
  dawn: { sky: ['#2a2a6a', '#7a5a9a', '#f0a080', '#ffd6a0'], wall: ['#2c2552', '#3a2e60'], light: '#ffc89a', city: '#2a2052' },
  night: { sky: ['#0b0d2a', '#1d2050', '#3a3570'], wall: ['#141230', '#1e1a40'], light: '#9fb4ff', city: '#100c28' },
  gray: { sky: ['#4a4a58', '#7a7a88', '#a0a0aa'], wall: ['#2a2a32', '#36363f'], light: '#c8c8d0', city: '#2a2a34' },
  gold: { sky: ['#5a3a6a', '#e08a5a', '#ffd27a', '#fff0c0'], wall: ['#3a2a40', '#4a3448'], light: '#ffd27a', city: '#3a2440' },
};
export function windowView(g, x, y, w, h, tod, T) {
  const P = TOD[tod] || TOD.dawn; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  g.fillStyle = linGrad(g, 0, y, 0, y + h, P.sky); g.fillRect(x, y, w, h);
  if (tod === 'night') K.stars(g, T, 40, 9, 0.8, [x, y, w, h * 0.6]);
  if (tod === 'dawn' || tod === 'gold') glow(g, x + w * 0.6, y + h * 0.95, w * 0.7, P.light, 0.6);
  K.skyline(g, x - 40, y + h + 4, w + 80, { seed: 4, hMin: h * 0.15, hMax: h * 0.55, col: P.city, win: '#ffcf7a', lit: tod === 'night' ? 0.35 : 0.12, bw: [36, 80], T });
  g.restore();
  g.fillStyle = '#1a1430'; g.fillRect(x - 14, y - 14, w + 28, 14); g.fillRect(x - 14, y + h, w + 28, 22); g.fillRect(x - 14, y, 14, h); g.fillRect(x + w, y, 14, h); g.fillRect(x + w / 2 - 6, y, 12, h); g.fillRect(x, y + h * 0.45, w, 10);
}
// ---------------- bedroom ----------------
SETS.room = {
  ctx: (T, P) => ({ light: [1, -0.4], rim: (TOD[P.tod || 'dawn']).light }),
  bg(g, T, cam, P) {
    const tod = P.tod || 'dawn', C = TOD[tod];
    L(g, cam, 0.92, (g) => {
      g.fillStyle = linGrad(g, 0, -300, 0, 880, C.wall); g.fillRect(-800, -400, 3600, 1290);
      // wallpaper stripes
      g.fillStyle = alpha('#ffffff', 0.025); for (let x = -800; x < 2800; x += 90) g.fillRect(x, -400, 40, 1280);
      windowView(g, 1180, 170, 470, 470, tod, T);
      // curtains
      for (const [cx, d] of [[1150, -1], [1680, 1]]) { g.fillStyle = linGrad(g, cx - 70, 0, cx + 70, 0, ['#4a2a5a', '#6a3a6a', '#3a2048']); g.beginPath(); g.moveTo(cx - 60, 130); g.lineTo(cx + 60, 130); g.quadraticCurveTo(cx + 40 * d + noise(T * 0.4, 2) * 10, 500, cx + 70 * d, 880); g.lineTo(cx - 70 * d, 880); g.quadraticCurveTo(cx - 30 * d, 500, cx - 60, 130); g.fill(); }
      g.fillStyle = '#20183a'; g.fillRect(1060, 120, 720, 14);
      // frames on the wall
      for (const [fx, fy, fw, fh, c] of [[520, 260, 150, 190, '#e08a6a'], [720, 300, 120, 120, '#6a8ad0'], [860, 240, 110, 160, '#9ad07a']]) { g.fillStyle = '#171030'; g.fillRect(fx - 8, fy - 8, fw + 16, fh + 16); g.fillStyle = linGrad(g, 0, fy, 0, fy + fh, [shade(c, -0.2), shade(c, -0.55)]); g.fillRect(fx, fy, fw, fh); g.fillStyle = alpha('#fff', 0.15); g.beginPath(); g.arc(fx + fw * 0.6, fy + fh * 0.4, fw * 0.18, 0, Math.PI * 2); g.fill(); }
      // floor
      g.fillStyle = linGrad(g, 0, 880, 0, 1300, ['#2a2040', '#140e26']); g.fillRect(-800, 880, 3600, 600);
      g.strokeStyle = alpha('#fff', 0.04); g.lineWidth = 2; for (let x = -800; x < 2800; x += 140) { g.beginPath(); g.moveTo(x, 880); g.lineTo(x * 1.3 - 300, 1300); g.stroke(); }
      // window light on floor
      g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = linGrad(g, 1400, 640, 1000, 1200, [alpha(C.light, tod === 'gray' ? 0.06 : 0.22), alpha(C.light, 0)]); g.beginPath(); g.moveTo(1180, 640); g.lineTo(1650, 640); g.lineTo(1500, 1200); g.lineTo(700, 1200); g.closePath(); g.fill(); g.restore();
      if (tod !== 'gray') K.godRays(g, 1420, 300, T, { col: C.light, a: 0.06, angle: Math.PI * 0.72, spread: 0.5, len: 1200 });
      // TV on the dresser (day 7)
      g.fillStyle = '#1a1230'; g.fillRect(1730, 700, 300, 180); g.fillStyle = '#0c0818'; rr(g, 1750, 520, 260, 170, 10); g.fill();
      const tvOn = P.tvOn != null && T >= P.tvOn; g.fillStyle = tvOn ? linGrad(g, 0, 530, 0, 680, ['#4a6ad0', '#1a2a6a']) : '#05040a'; g.fillRect(1762, 532, 236, 146); if (tvOn) { glow(g, 1880, 605, 300, '#6a8aff', 0.3); K.halftone(g, 0); }
      // bed
      g.fillStyle = '#1e1636'; rr(g, 250, 500, 70, 380, 16); g.fill(); // headboard
      g.fillStyle = '#2a2048'; g.fillRect(300, 770, 720, 110);
      g.fillStyle = linGrad(g, 0, 700, 0, 780, ['#e8e0f0', '#a89ac0']); rr(g, 300, 700, 720, 80, 20); g.fill(); // mattress/sheet
      g.fillStyle = linGrad(g, 0, 650, 0, 720, ['#f4eef8', '#b8acd0']); rr(g, 320, 650, 170, 64, 30); g.fill(); // pillow
      // nightstand + alarm clock
      g.fillStyle = '#231a3e'; g.fillRect(70, 730, 170, 150); g.fillStyle = '#1a1230'; g.fillRect(70, 730, 170, 14);
      g.fillStyle = '#0e0a1a'; rr(g, 95, 650, 120, 80, 14); g.fill();
      const clk = P.clockStr || (P.flipAt != null ? (T >= P.flipAt ? '06:00' : '05:59') : '06:00'), ring = P.flipAt != null && T >= P.flipAt && T < P.flipAt + 2.5;
      text(g, clk, 155 + (ring ? Math.sin(T * 70) * 3 : 0), 690, { size: 40, font: FONTS.mono, weight: 800, color: ring ? '#ff5a4a' : '#ff8a5a' }); glow(g, 155, 690, 120, '#ff6a4a', ring ? 0.35 : 0.15);
      // lamp
      g.fillStyle = '#2a2048'; g.fillRect(150, 560, 8, 90); g.fillStyle = '#e0c08a'; g.beginPath(); g.moveTo(110, 560); g.lineTo(200, 560); g.lineTo(180, 500); g.lineTo(130, 500); g.closePath(); g.fill();
    });
  },
  front(g, T, P, ctx, res) {
    // blanket over a lying hero
    if (P.blanket) { const up = valAt(T, P.blanketOff, 0); g.save(); g.translate(0, up * -10); g.fillStyle = linGrad(g, 0, 640, 0, 780, ['#7a5ab0', '#4a3480']); g.beginPath(); g.moveTo(470 + up * 300, 690 - 20); g.quadraticCurveTo(650, 610 - Math.sin(T * 2) * 4, 820, 650); g.quadraticCurveTo(960, 660, 1020, 700); g.lineTo(1020, 800); g.lineTo(450 + up * 300, 800); g.closePath(); g.fill();
      g.strokeStyle = alpha('#fff', 0.1); g.lineWidth = 3; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(560 + i * 110, 660); g.lineTo(540 + i * 110, 790); g.stroke(); } g.restore(); }
    if (P.lampGlow) { glow(g, valAt(T, P.lampGlow[0]), valAt(T, P.lampGlow[1]), 700, AB.glow, 0.55); }
  },
  fg(g, T, cam, P) { L(g, cam, 1.7, (g) => { if (P.fgBed !== false) { g.save(); g.filter = `blur(${10 * E.PX}px)`; g.fillStyle = '#0c0818'; g.fillRect(-300, 1000, 900, 300); g.restore(); } }); K.dust(g, T, { n: 30, col: (TOD[P.tod || 'dawn']).light, a: 0.25 }); if (P.tod === 'gray') K.desat(g, 0.75); },
};
// alarm clock ECU (flip + ring)
def('alarm', (g, t, P) => {
  const T = P.globalT, cam = camOf(t, P), flip = P.flipAt ?? P.shot.start + 0.3, ring = T >= flip && !P.fail;
  bgPreset(g, P.tod === 'gray' ? 'gray' : P.tod === 'night' ? 'dark' : 'room', T, cam);
  L(g, cam, 1, (g) => {
    const sh = ring ? Math.sin(T * 80) * 8 : 0;
    g.save(); g.translate(960 + sh, 560); g.rotate(ring ? Math.sin(T * 60) * 0.02 : 0);
    g.fillStyle = linGrad(g, 0, -260, 0, 260, ['#2a2048', '#120c22']); rr(g, -520, -260, 1040, 520, 90); g.fill();
    g.fillStyle = '#05030a'; rr(g, -440, -180, 880, 360, 40); g.fill();
    const after = T >= flip, k = T - flip, hh = after ? '06' : '05', mm = after ? '00' : '59', c = P.fail ? '#b0b0bc' : '#ff6a4a';
    (hh + mm).split('').forEach((ch, i) => text(g, ch, [-300, -140, 140, 300][i], 10, { size: 260, font: FONTS.mono, weight: 800, color: c }));
    text(g, ':', 0, -10, { size: 220, font: FONTS.mono, weight: 800, color: alpha(c, Math.floor(T * 2) % 2 ? 1 : 0.3) });
    glow(g, 0, 0, 600, c, 0.25); g.restore();
    if (ring) { for (const s of [-1, 1]) { g.strokeStyle = alpha('#fff', 0.6); g.lineWidth = 6; g.lineCap = 'round'; for (let i = 0; i < 3; i++) { const r = 560 + i * 50 + ((T * 6) % 1) * 30; g.beginPath(); g.arc(960, 560, r, s > 0 ? -0.4 : Math.PI - 0.4, s > 0 ? 0.4 : Math.PI + 0.4); g.stroke(); } } }
  });
  if (P.tod === 'gray') K.desat(g, 0.85);
});
// ---------------- bathroom mirror ----------------
SETS.bath = {
  ctx: (T, P) => ({ light: [0, -1], rim: '#cfe6ff' }),
  bg(g, T, cam, P) {
    L(g, cam, 0.95, (g) => {
      g.fillStyle = linGrad(g, 0, -300, 0, 1100, P.tod === 'gray' ? ['#33363f', '#24262e'] : ['#2a3a5a', '#1c2440']); g.fillRect(-800, -400, 3600, 1600);
      g.strokeStyle = alpha('#fff', 0.05); g.lineWidth = 3; for (let x = -800; x < 2800; x += 80) { g.beginPath(); g.moveTo(x, -400); g.lineTo(x, 1200); g.stroke(); } for (let y = -400; y < 1200; y += 80) { g.beginPath(); g.moveTo(-800, y); g.lineTo(2800, y); g.stroke(); }
      // lamp over the mirror
      g.fillStyle = '#f4ead8'; rr(g, 860, 80, 400, 30, 15); g.fill(); glow(g, 1060, 100, 500, '#fff1d8', 0.35);
      // mirror frame
      g.fillStyle = '#121a30'; rr(g, 800, 140, 520, 640, 40); g.fill();
      // reflection
      g.save(); rr(g, 820, 160, 480, 600, 30); g.clip();
      g.fillStyle = linGrad(g, 0, 160, 0, 760, P.tod === 'gray' ? ['#5a5c66', '#3a3c46'] : ['#3a4a70', '#22304e']); g.fillRect(820, 160, 480, 600);
      g.strokeStyle = alpha('#fff', 0.05); for (let x = 820; x < 1300; x += 60) { g.beginPath(); g.moveTo(x, 160); g.lineTo(x, 760); g.stroke(); }
      if (P.reflect) drawPerson(g, { who: 'hero', x: 1060, y: 1230, s: 1.65, view: 'front', pose: POSES[P.reflectPose || 'stand'], expr: exprAt(T, P.reflectExpr, 'neutral'), t: T, rim: '#cfe6ff', light: [0, -1] });
      g.fillStyle = linGrad(g, 820, 160, 1300, 760, [alpha('#fff', 0.12), alpha('#fff', 0), alpha('#fff', 0.06)]); g.fillRect(820, 160, 480, 600);
      // steam + finger-written message
      if (P.steam) { const st = valAt(T, P.steam, 0); g.fillStyle = alpha('#dfe6f0', 0.55 * st); g.fillRect(820, 160, 480, 600); K.smoke(g, T, { x: 1060, y: 760, n: 10, col: '#e8eef8', a: 0.2 * st, size: 160, rise: 120 });
        if (P.msg) { for (const [at, str, y, sz] of P.msg) { const n = Math.floor(clamp((T - at) / (str.length * 0.07)) * str.length); if (n > 0) { g.save(); g.globalCompositeOperation = 'destination-out'; text(g, str.slice(0, n), 1060, y, { size: sz || 52, weight: 900, color: '#000', spacing: 2 }); g.restore(); text(g, str.slice(0, n), 1060, y, { size: sz || 52, weight: 900, color: alpha('#2a3a5a', 0.8), spacing: 2 }); } } } }
      if (P.mirrorText) for (const [at, str, y, sz, col] of P.mirrorText) K.kText(g, str, 1060, y, T, { t0: at, size: sz || 90, color: col || PAL.red, mode: 'slam' });
      g.restore();
      // sink
      g.fillStyle = '#e8eef8'; rr(g, 820, 860, 480, 70, 30); g.fill(); g.fillStyle = '#b8c0d0'; g.fillRect(1040, 820, 40, 50); g.fillStyle = '#16203a'; g.fillRect(-800, 930, 3600, 400);
    });
  },
  fg(g, T, cam, P) { K.dust(g, T, { n: 20, col: '#e8f0ff', a: 0.2 }); if (P.tod === 'gray') K.desat(g, 0.7); },
};
// ---------------- split: what you imagined vs reality ----------------
def('split', (g, t, P) => {
  const T = P.globalT, cam = camOf(t, P), crack = P.crackAt ?? 999, shat = P.shatterAt ?? 999;
  g.save(); g.setTransform(E.PX, 0, 0, E.PX, 0, 0);
  // LEFT: warm bank daydream — an invisible you walks past a sleepy guard with a money bag
  g.save(); g.beginPath(); g.rect(0, 0, 960, 1080); g.clip();
  g.fillStyle = linGrad(g, 0, 0, 0, 1080, ['#6a3a20', '#c07a3a', '#f0c070']); g.fillRect(0, 0, 960, 1080);
  g.fillStyle = '#4a2a18'; g.beginPath(); g.arc(700, 520, 260, 0, Math.PI * 2); g.fill(); g.fillStyle = '#d8a050'; g.beginPath(); g.arc(700, 520, 220, 0, Math.PI * 2); g.fill(); g.fillStyle = '#a87030'; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + T * 0.2; g.fillRect(700 + Math.cos(a) * 150 - 12, 520 + Math.sin(a) * 150 - 12, 24, 24); } g.fillStyle = '#6a4020'; g.beginPath(); g.arc(700, 520, 60, 0, Math.PI * 2); g.fill();
  for (let i = 0; i < 6; i++) { g.fillStyle = '#3a8a4a'; rr(g, 100 + i * 50, 800 - (i % 3) * 30, 110, 40, 6); g.fill(); g.fillStyle = '#7ad08a'; g.fillRect(140 + i * 50, 808 - (i % 3) * 30, 30, 24); }
  g.fillStyle = '#2a1a10'; g.fillRect(0, 880, 960, 200);
  drawPerson(g, { who: 'extra', x: 230, y: 900, s: 1.3, view: '34', pose: POSES.relaxed, expr: 'sleep', t: T, colors: { top: '#2a3a6a' }, rim: '#ffd27a' });
  drawPerson(g, { who: 'hero', x: 520 + (T - P.shot.start) * 60, y: 920, s: 1.45, view: 'side', pose: { ...POSES.step, sF: [60, 90], handF: 'grip' }, expr: 'joy', t: T, ghost: '#fff2c0' });
  g.fillStyle = '#c8a050'; g.beginPath(); g.ellipse(640 + (T - P.shot.start) * 60, 640, 70, 85, 0, 0, Math.PI * 2); g.fill(); text(g, '₸', 640 + (T - P.shot.start) * 60, 650, { size: 70, weight: 900, color: '#6a4a18' });
  text(g, 'ОЙЛАҒАНЫҢ', 480, 90, { size: 66, weight: 900, color: '#fff4d0' });
  g.restore();
  // RIGHT: reality — black, you can't see, only sound
  g.save(); g.beginPath(); g.rect(960, 0, 960, 1080); g.clip();
  g.fillStyle = '#020205'; g.fillRect(960, 0, 960, 1080);
  K.rings(g, 1440, 640, T, { col: '#46f0ff', n: 4, rMax: 600, a: 0.35, w: 3, period: 1.6 });
  drawPerson(g, { who: 'hero', x: 1440, y: 960, s: 1.45, view: '34', facing: -1, pose: POSES.grope, expr: 'scared', t: T, ghost: '#46f0ff' });
  text(g, 'ШЫНДЫҒЫ', 1440, 90, { size: 66, weight: 900, color: '#9fdcff' });
  g.restore();
  // seam / crack
  g.fillStyle = '#fff'; g.fillRect(956, 0, 8, 1080);
  if (T > crack) K.cracks(g, 960, 540, clamp((T - crack) / 0.4), { n: 8, len: 700, w: 4 });
  g.restore();
  if (T > shat) K.shatterFrame(g, clamp((T - shat) / 0.6), 5);
});
// ---------------- blindness: black + sound visualisation ----------------
def('blind', (g, t, P) => {
  const T = P.globalT, cam = camOf(t, P);
  K.fill(g, '#010103');
  L(g, cam, 1, (g) => {
    const src = P.src || [[400, 500, 1.4], [1500, 420, 2.1], [960, 900, 1.0]];
    for (const [x, y, per] of src) { K.rings(g, x, y, T, { col: '#46f0ff', n: 3, rMax: 700, w: 3, a: 0.4, period: per }); }
    // echo-lit edges of the room appear where rings pass
    g.strokeStyle = alpha('#46f0ff', 0.12 + 0.08 * Math.sin(T * 3)); g.lineWidth = 2; g.strokeRect(300, 200, 1320, 700); g.beginPath(); g.moveTo(300, 900); g.lineTo(0, 1080); g.moveTo(1620, 900); g.lineTo(1920, 1080); g.moveTo(300, 200); g.lineTo(0, 0); g.moveTo(1620, 200); g.lineTo(1920, 0); g.stroke();
    if (P.hero !== false) drawPerson(g, { who: 'hero', x: valAt(T, P.hx, 960), y: 980, s: P.s ?? 1.8, view: P.view || 'front', facing: P.facing ?? 1, pose: POSES[P.pose || 'grope'], expr: exprAt(T, P.expr, 'scared'), t: T, ghost: '#46f0ff' });
  });
  K.vignette(g, 0.8);
});
// ---------------- eye blueprint ----------------
def('eyebp', (g, t, P) => {
  const T = P.globalT, cam = camOf(t, P), t0 = P.s0 ?? P.shot.start, mode = P.mode || 'normal', k = T - t0;
  K.blueprintBG(g, T);
  L(g, cam, 1, (g) => {
    const ex = 980, ey = 540, R = 260, inv = mode === 'invis';
    // lamp
    icon(g, 'glow', 230, 540, 1.3, PAL.bpHi); glow(g, 230, 530, 160, PAL.bpHi, 0.3);
    // eye cross-section draws itself
    const dk = clamp(k / 0.8); g.save(); if (inv) g.setLineDash([14, 10]);
    K.drawOn(g, Array.from({ length: 61 }, (_, i) => { const a = 0.35 + (i / 60) * (Math.PI * 2 - 0.7); return [ex + Math.cos(a) * R, ey + Math.sin(a) * R]; }), dk, { col: PAL.bpLine, w: 5 });
    K.drawOn(g, Array.from({ length: 21 }, (_, i) => { const a = Math.PI - 0.55 + (i / 20) * 1.1; return [ex + 120 + Math.cos(a) * 300, ey + Math.sin(a) * 300]; }), dk, { col: PAL.bpLine, w: 5 });
    g.restore();
    g.strokeStyle = alpha(PAL.bpLine, dk); g.lineWidth = 4; g.beginPath(); g.ellipse(ex - 170, ey, 40, 110, 0, 0, Math.PI * 2); g.stroke(); // lens
    // retina
    const retA = inv ? 0.15 : 1; g.strokeStyle = alpha(inv ? PAL.bpLine : '#ff9a6a', retA * dk); g.lineWidth = 12; g.beginPath(); g.arc(ex, ey, R - 12, -0.9, 0.9); g.stroke();
    // optic nerve → brain
    K.drawOn(g, [[ex + R, ey], [ex + R + 120, ey + 30], [ex + R + 260, ey - 20], [ex + R + 380, ey - 60]], dk, { col: PAL.bpLine, w: 10 });
    icon(g, 'mind', ex + R + 470, ey - 80, 1.1, alpha(PAL.bpLine, dk));
    // rays
    const rk = clamp((k - 0.6) / 1.2);
    for (let i = -2; i <= 2; i++) { const y0 = 540 + i * 40, fy = ey + i * (inv ? 40 : 0) * 0.2; const pts = inv ? [[260, y0], [ex - 170, y0], [ex + R + 20, y0 + i * 18], [ex + R + 300, y0 + i * 40]] : [[260, y0], [ex - 170, y0], [ex + R - 14, ey + i * 4]]; K.drawOn(g, pts, rk, { col: PAL.bpHi, w: 4 }); }
    if (!inv && rk >= 1) { glow(g, ex + R - 14, ey, 80, '#ff9a6a', 0.6); const pk = ((T * 1.5) % 1); const px = lerp(ex + R, ex + R + 380, pk), py = lerp(ey, ey - 60, pk); g.fillStyle = PAL.bpHi; g.beginPath(); g.arc(px, py, 12, 0, Math.PI * 2); g.fill(); glow(g, px, py, 50, PAL.bpHi, 0.6); }
    if (inv && rk >= 0.8) { text(g, '0', ex + R + 470, ey + 60, { size: 110, font: FONTS.mono, weight: 800, color: PAL.red }); }
    for (const [at, str, x, y, col] of (P.labels || [])) K.label(g, str, x, y, T, { t0: at, col: col || PAL.bpLine, size: 30 });
  });
  K.halftone(g, 0.05);
});
// ---------------- corridor: day one spent groping the walls ----------------
SETS.hall = {
  ctx: () => ({ light: [-0.4, -1], rim: '#9fdcff' }),
  bg(g, T, cam, P) { L(g, cam, 0.95, (g) => {
    g.fillStyle = linGrad(g, 0, -300, 0, 900, ['#1a1838', '#262250']); g.fillRect(-1200, -400, 4400, 1300);
    for (let i = -2; i < 8; i++) { const x = i * 420; g.fillStyle = '#141230'; rr(g, x + 40, 360, 200, 520, 8); g.fill(); g.fillStyle = '#d8b06a'; g.beginPath(); g.arc(x + 210, 640, 8, 0, Math.PI * 2); g.fill(); g.fillStyle = '#2e2a5a'; g.fillRect(x + 290, 330, 90, 120); g.fillStyle = alpha('#9ab0ff', 0.25); g.fillRect(x + 300, 340, 70, 100); glow(g, x + 140, 180, 260, '#c8d0ff', 0.12); }
    g.fillStyle = linGrad(g, 0, 880, 0, 1300, ['#221c40', '#100c22']); g.fillRect(-1200, 880, 4400, 500); }); },
  front(g, T, P, ctx, res) { if (P.touch && res[0]) { const h = res[0].handF; K.rings(g, h[0], h[1], T, { col: '#46f0ff', n: 3, rMax: 260, a: 0.6, period: 0.8 }); } if (P.frameFall != null) { const k = clamp((T - P.frameFall) / 0.5); g.save(); g.translate(P.ffx ?? 1100, 360 + ease.in(k) * 520); g.rotate(k * 1.2); g.fillStyle = '#2e2a5a'; g.fillRect(-45, -60, 90, 120); g.fillStyle = alpha('#9ab0ff', 0.4); g.fillRect(-35, -50, 70, 100); g.restore(); if (k >= 1) K.shards(g, T, { x: P.ffx ?? 1100, y: 880, t0: P.frameFall + 0.5, n: 16, col: '#cfe0ff', speed: 500, grav: 1600, dir: -Math.PI / 2, spread: 1 }); } },
  fg(g, T, cam) { K.vignette(g, 0.7); },
};
