// DAY 28 (time stop → darkness → the hunter walks in, face revealed) + DAY 47 (shrink, Haldane, leaf)
import { E, clamp, lerp, ease, prog, key, noise, rng, mix, alpha, shade, linGrad, radGrad, glow, text, FONTS, rr } from '/engine/core.js';
import { def } from './lib/_tpl.js';
import * as K from './lib/_kit.js';
import { PAL, AB, camOf, L } from './lib/_kit.js';
import { drawPerson, bigHead, POSES, EXTRAS } from './lib/_rig.js';
import { exprAt, valAt, bgPreset, icon } from './01_common.js';
import { SETS, drawActors } from './02_actors.js';
import { facade } from './12_day2_3.js';

// ---------- DAY 28: frozen street; P.dark 0..1 = light fading out ----------
SETS.frozen = {
  ctx: () => ({ light: [1, -0.6], rim: '#cfe0ff' }),
  bg(g, T, cam, P) {
    const Tf = P.freeze != null && T > P.freeze ? P.freeze : T; // the world stops
    K.sky(g, ['#3a4a7a', '#7a8ab0', '#b8c0d8']);
    L(g, cam, 0.3, (g) => K.skyline(g, -600, 800, 3400, { seed: 7, col: '#4a5478', hMin: 80, hMax: 320, lit: 0 }));
    L(g, cam, 0.7, (g) => facade(g, -900, 760, 4000, { seed: 9, col: '#4a5278', lit: 0.15, floors: 5, T: Tf }));
    L(g, cam, 0.95, (g) => { g.fillStyle = '#6a7090'; g.fillRect(-1200, 760, 4400, 50); g.fillStyle = '#3a3e58'; g.fillRect(-1200, 810, 4400, 400); g.fillStyle = alpha('#fff', 0.35); for (let x = -1200; x < 3200; x += 220) g.fillRect(x, 980, 110, 10); });
  },
  mid(g, T, P) {
    const Tf = P.freeze != null && T > P.freeze ? P.freeze : T, still = P.freeze != null && T > P.freeze;
    // passers-by frozen mid-step
    const peeps = [[300, 1], [620, -1], [1500, 1], [1760, -1]]; peeps.forEach(([x, f], i) => { const ph = Tf * 1.6 + i; drawPerson(g, { who: 'extra', x: x + (still ? 0 : (Tf % 6) * 30 * f), y: 905, s: 1.25, view: 'side', facing: f, pose: (() => { const s = Math.sin(ph * 3); return { ...POSES.step, sF: [s * 35, 10], sB: [-s * 35, 10], hF: [-s * 30, 20], hB: [s * 30, 20] }; })(), expr: 'neutral', t: Tf + i, colors: EXTRAS[i + 1], rim: '#cfe0ff' }); });
    // a bird hanging in the air
    g.save(); g.translate(1200, 300 + (still ? 0 : Math.sin(Tf * 4) * 20)); g.fillStyle = '#2a2e48'; const w = still ? 0.6 : Math.sin(Tf * 18); g.beginPath(); g.moveTo(-50, -w * 30); g.quadraticCurveTo(-20, -10, 0, 0); g.quadraticCurveTo(20, -10, 50, -w * 30); g.lineTo(0, 10); g.closePath(); g.fill(); g.restore();
    // rain: frozen drops
    const r = rng(17); g.strokeStyle = alpha('#dfe8ff', 0.7); g.lineWidth = 3; for (let i = 0; i < 140; i++) { const x = r() * 2400 - 240, sp = 900 + r() * 400, y = ((r() * 1300 + Tf * sp) % 1300) - 150; const len = still ? 10 : 34; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 4, y + len); g.stroke(); if (still) { g.fillStyle = alpha('#ffffff', 0.8); g.beginPath(); g.arc(x, y + 8, 4, 0, Math.PI * 2); g.fill(); } }
    if (P.wallPush != null && T > P.wallPush) { const k = (T - P.wallPush); for (let i = 0; i < 3; i++) { const rr2 = ((k * 0.8 + i / 3) % 1); g.strokeStyle = alpha('#bfe0ff', 0.6 * (1 - rr2)); g.lineWidth = 4; g.beginPath(); g.ellipse(P.wallX ?? 1150, 640, 40 + rr2 * 160, 120 + rr2 * 300, 0, 0, Math.PI * 2); g.stroke(); } }
  },
  front(g, T, P, ctx, res) {},
  fg(g, T, cam, P) {
    const still = P.freeze != null && T > P.freeze; if (still) K.desat(g, 0.85); if (still) K.tint(g, '#9fb4ff', 0.12, 'multiply');
    const dk = valAt(T, P.dark, 0); if (dk > 0) { // darkness grows from the edges; only the hero's eyes remain
      g.save(); g.setTransform(E.PX, 0, 0, E.PX, 0, 0); const ex = P.eyes ? P.eyes[0] : 960, ey = P.eyes ? P.eyes[1] : 540;
      g.fillStyle = radGrad(g, ex, ey, lerp(1400, 0, dk), lerp(2200, 60, dk), ['rgba(0,0,0,0)', 'rgba(0,0,0,1)']); g.fillRect(0, 0, 1920, 1080); g.fillStyle = alpha('#000', clamp((dk - 0.85) / 0.15)); g.fillRect(0, 0, 1920, 1080); g.restore(); }
  },
};
// darkness: only eyes glint; P.who hero eyes or hunter red eyes walking toward camera
def('dark', (g, t, P) => {
  const T = P.globalT, cam = camOf(t, P);
  K.fill(g, '#000');
  L(g, cam, 1, (g) => {
    if (P.heroEyes) { const [x, y] = P.heroEyes, bl = (T % 3.3) < 0.12 ? 0.1 : 1; for (const dx of [-70, 70]) { g.fillStyle = alpha('#e8ecff', 0.9); g.beginPath(); g.ellipse(x + dx, y, 34, 22 * bl, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#05050a'; g.beginPath(); g.arc(x + dx + noise(T, 4) * 10, y, 14 * bl, 0, Math.PI * 2); g.fill(); } }
    if (P.hunterWalk) { const k = clamp((T - P.hunterWalk[0]) / (P.hunterWalk[1] - P.hunterWalk[0])), s = lerp(0.6, 2.4, ease.in(k)), x = 960 + Math.sin(T * 3.2) * 10, y = lerp(560, 1250, ease.in(k));
      g.save(); g.globalAlpha = 0.18 + 0.2 * k; drawPerson(g, { who: 'hunter', x, y, s, view: 'front', pose: (() => { const ph = Math.sin(T * 3.2); return { ...POSES.hunterStand, sF: [ph * 18, 6], sB: [-ph * 18, 6] }; })(), t: T, rim: '#ff2b3b', rimW: 4, reveal: false }); g.restore();
      const ey = y - 7.0 * 56 * s * 0.93; for (const dx of [-0.16, 0.16]) { g.save(); g.globalCompositeOperation = 'lighter'; glow(g, x + dx * 56 * s, ey, 40 * s, '#ff2b3b', 0.8); g.restore(); g.fillStyle = '#ff6a6a'; g.beginPath(); g.ellipse(x + dx * 56 * s, ey, 8 * s, 4 * s, 0, 0, Math.PI * 2); g.fill(); } }
    if (P.lines) for (const [at, str, y, sz, col] of P.lines) K.kText(g, str, 960, y, T, { t0: at, size: sz || 90, color: col || '#fff', mode: 'rise' });
  });
});
// frozen-air molecule lattice blueprint
def('molbp', (g, t, P) => {
  const T = P.globalT, cam = camOf(t, P), fr = P.freezeAt ?? 1e9, still = T > fr, Tf = still ? fr : T;
  K.blueprintBG(g, T, { col: '#0c2040' });
  L(g, cam, 1, (g) => {
    const r = rng(3); for (let i = 0; i < 70; i++) { const bx = 120 + r() * 1680, by = 120 + r() * 840, ph = r() * 9, x = bx + Math.sin(Tf * (2 + r() * 3) + ph) * 60, y = by + Math.cos(Tf * (2 + r() * 3) + ph) * 60;
      g.fillStyle = still ? '#cfe8ff' : PAL.bpLine; g.beginPath(); g.arc(x, y, 12, 0, Math.PI * 2); g.fill(); g.beginPath(); g.arc(x + 20, y, 10, 0, Math.PI * 2); g.fill();
      if (still) { g.strokeStyle = alpha('#cfe8ff', 0.25); g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(bx + 80, by + 40); g.stroke(); } }
    // the hero's hand pushing in
    if (P.hand) { g.save(); g.globalAlpha = 0.9; drawPerson(g, { who: 'hero', x: 360, y: 1000, s: 1.8, view: 'side', facing: 1, pose: POSES.push, expr: 'pain', t: T, rim: PAL.bpLine, colors: { top: '#1a3a7a', pants: '#12285a', skin: '#2a4a8a', hair: '#0e1a40', shoe: '#8fd0ff', sole: '#8fd0ff', string: '#8fd0ff' } }); g.restore(); }
    for (const [at, str, x, y, col, sz] of (P.labels || [])) K.label(g, str, x, y, T, { t0: at, col: col || PAL.bpLine, size: sz || 40 });
  });
  if (still) K.tint(g, '#cfe8ff', 0.05, 'screen'); K.halftone(g, 0.05);
});
// hero trapped in black ice; choking
def('ice', (g, t, P) => {
  const T = P.globalT, cam = camOf(t, P);
  K.fill(g, '#000');
  L(g, cam, 0.6, (g) => { glow(g, 960, 540, 600, '#3a6ab0', 0.25); });
  L(g, cam, 1, (g) => {
    drawPerson(g, { who: 'hero', x: 960, y: 1000, s: P.s ?? 1.9, view: 'front', pose: POSES[P.pose || 'shock'], expr: exprAt(T, P.expr, 'pain'), t: P.freezeT ?? T, rim: '#9fd0ff', alpha: 0.85 });
    g.save(); g.fillStyle = alpha('#9fd0ff', 0.12); g.strokeStyle = alpha('#cfe8ff', 0.5); g.lineWidth = 4; g.beginPath(); g.moveTo(560, 80); g.lineTo(1380, 120); g.lineTo(1420, 1040); g.lineTo(520, 1060); g.closePath(); g.fill(); g.stroke();
    const r = rng(8); g.strokeStyle = alpha('#ffffff', 0.35); g.lineWidth = 2; for (let i = 0; i < 16; i++) { const x = 560 + r() * 840, y = 100 + r() * 920; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 300, y + (r() - 0.5) * 200); g.stroke(); } g.restore();
    if (P.cracks != null) K.cracks(g, 960, 520, clamp((T - P.cracks) / 0.6), { seed: 12, n: 12, len: 700, col: 'rgba(220,240,255,.8)', w: 4 });
  });
  K.vignette(g, 0.7);
});

// ---------- DAY 47: shrink + Haldane ----------
// a giant leaf world: you are ant-sized on a leaf, macro bokeh
def('leaf', (g, t, P) => {
  const T = P.globalT, cam = camOf(t, P);
  K.sky(g, P.cold ? ['#0e1a2a', '#1e3a4a', '#3a6a6a'] : ['#0e2a1a', '#2a5a3a', '#9ad07a']);
  L(g, cam, 0.2, (g) => { g.save(); g.filter = `blur(${18 * E.PX}px)`; const r = rng(6); for (let i = 0; i < 16; i++) { g.fillStyle = alpha(i % 3 ? '#cfe88a' : '#ffffff', 0.12 + r() * 0.15); g.beginPath(); g.arc(r() * 2200 - 140, r() * 1100, 60 + r() * 160, 0, Math.PI * 2); g.fill(); } g.restore(); });
  L(g, cam, 0.6, (g) => { g.save(); g.filter = `blur(${6 * E.PX}px)`; g.fillStyle = '#1e4a2a'; for (let i = 0; i < 4; i++) { g.beginPath(); g.ellipse(200 + i * 500, 900 + (i % 2) * 120, 420, 120, -0.3 + i * 0.2, 0, Math.PI * 2); g.fill(); } g.restore(); });
  L(g, cam, 1, (g) => {
    // the leaf
    const sway = Math.sin(T * 1.3) * 0.02; g.save(); g.translate(960, 820); g.rotate(-0.08 + sway);
    g.fillStyle = linGrad(g, 0, -300, 0, 300, P.cold ? ['#5a8a7a', '#2a4a4a'] : ['#8ad05a', '#3a8a3a']); g.beginPath(); g.moveTo(-1100, 0); g.quadraticCurveTo(-200, -360, 1000, -40); g.quadraticCurveTo(-100, 300, -1100, 0); g.fill();
    g.strokeStyle = alpha('#e8ffd0', 0.45); g.lineWidth = 10; g.beginPath(); g.moveTo(-1100, 0); g.quadraticCurveTo(-100, -100, 1000, -40); g.stroke(); g.lineWidth = 4; for (let i = -5; i < 6; i++) { const x = i * 180; g.beginPath(); g.moveTo(x, -60 + i * 2); g.lineTo(x + 140, -200); g.moveTo(x, -50); g.lineTo(x + 120, 140); g.stroke(); }
    // water drop
    g.fillStyle = alpha('#dff6ff', 0.5); g.beginPath(); g.ellipse(520, -120, 90, 70, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = alpha('#fff', 0.8); g.beginPath(); g.ellipse(490, -150, 24, 14, -0.4, 0, Math.PI * 2); g.fill();
    g.restore();
    const hy = valAt(T, P.hy, 640), hx = valAt(T, P.hx, 900), hs = P.hs ?? 0.6;
    if (P.hero !== false) { const shiver = P.shiver ? noise(T * 30, 2) * 4 : 0; drawPerson(g, { who: 'hero', x: hx + shiver, y: hy, s: hs, view: P.view || '34', facing: 1, pose: POSES[exprAt(T, P.pose || 'stand')], expr: exprAt(T, P.expr, 'awe'), t: T, rim: '#e8ffd0' }); if (P.shiver) { K.smoke(g, T, { x: hx + 20 * hs, y: hy - 360 * hs, n: 4, col: '#ffffff', a: 0.3, size: 30, rise: 60 }); } }
    if (P.ant) { const x = valAt(T, P.ant, 1400); g.fillStyle = '#2a1a10'; for (const [dx, r] of [[0, 30], [44, 24], [-46, 36]]) { g.beginPath(); g.ellipse(x + dx, 600, r, r * 0.8, 0, 0, Math.PI * 2); g.fill(); } g.strokeStyle = '#2a1a10'; g.lineWidth = 5; for (let i = -1; i <= 1; i++) { g.beginPath(); g.moveTo(x + i * 20, 600); g.lineTo(x + i * 30 - 20, 650 + Math.sin(T * 20 + i) * 8); g.stroke(); } }
  });
  if (P.shadowAbove) { const k = valAt(T, P.shadowAbove, 0); g.save(); g.setTransform(E.PX, 0, 0, E.PX, 0, 0); g.fillStyle = alpha('#000', 0.45 * k); g.beginPath(); g.ellipse(960 + Math.sin(T * 0.7) * 300, 500, 900, 400, 0, 0, Math.PI * 2); g.fill(); g.restore(); }
  if (P.cold) K.tint(g, '#9fd0ff', 0.1, 'screen');
  K.vignette(g, 0.55);
});
// Haldane mine-shaft blueprint: a mouse falls, lands, walks away
def('haldane', (g, t, P) => {
  const T = P.globalT, cam = camOf(t, P), t0 = P.s0 ?? P.shot.start;
  K.blueprintBG(g, T);
  L(g, cam, 1, (g) => {
    g.strokeStyle = PAL.bpLine; g.lineWidth = 5; g.beginPath(); g.moveTo(820, 0); g.lineTo(820, 980); g.lineTo(1100, 980); g.lineTo(1100, 0); g.stroke();
    g.setLineDash([12, 12]); g.lineWidth = 2; for (let y = 80; y < 980; y += 120) { g.beginPath(); g.moveTo(800, y); g.lineTo(780, y); g.stroke(); } g.setLineDash([]);
    text(g, '300 М', 740, 520, { size: 40, font: FONTS.mono, weight: 800, color: PAL.bpLine, align: 'right' });
    const fall = P.fallAt ?? t0 + 0.4, k = clamp((T - fall) / 1.4); let mx = 960, my = lerp(40, 950, ease.in(k));
    if (k >= 1) { const w = T - fall - 1.4; my = 950 - Math.abs(Math.sin(w * 10)) * 20 * Math.exp(-w * 4); mx = 960 + Math.max(0, w - 0.8) * 90; }
    // mouse
    g.save(); g.translate(mx, my); g.fillStyle = PAL.bpHi; g.beginPath(); g.ellipse(0, 0, 34, 20, 0, 0, Math.PI * 2); g.fill(); g.beginPath(); g.arc(30, -10, 14, 0, Math.PI * 2); g.fill(); g.beginPath(); g.arc(26, -24, 9, 0, Math.PI * 2); g.fill(); g.strokeStyle = PAL.bpHi; g.lineWidth = 3; g.beginPath(); g.moveTo(-34, 0); g.quadraticCurveTo(-60, -20, -70, 10); g.stroke(); g.restore();
    if (k > 0 && k < 1) K.arrow(g, mx + 90, my - 60, mx + 90, my + 60, 1, { col: alpha(PAL.bpLine, 0.6), w: 4, head: 16 });
    if (k >= 1 && T - fall - 1.4 > 0.4) text(g, '✓ ТІРІ', mx + 40, 880, { size: 44, font: FONTS.mono, weight: 800, color: '#7affb0' });
    for (const [at, str, x, y, col, sz] of (P.labels || [])) K.label(g, str, x, y, T, { t0: at, col: col || PAL.bpLine, size: sz || 40 });
  });
  K.halftone(g, 0.05);
});
// size vs drag blueprint: big cube vs small cube; surface/mass ratio
def('dragbp', (g, t, P) => {
  const T = P.globalT, cam = camOf(t, P), t0 = P.s0 ?? P.shot.start;
  K.blueprintBG(g, T);
  L(g, cam, 1, (g) => {
    const items = [[620, 'ІРІ', 260, 1.0], [1300, 'КІШКЕНТАЙ', 60, 0.28]];
    for (const [x, lab, sz, sp] of items) { const fall = clamp((T - t0 - 0.3) / 3); const y = 200 + fall * 600 * (sp < 1 ? 0.3 : 1.0);
      g.strokeStyle = PAL.bpLine; g.lineWidth = 4; g.strokeRect(x - sz / 2, y - sz / 2, sz, sz); g.fillStyle = alpha(PAL.bpLine, 0.2); g.fillRect(x - sz / 2, y - sz / 2, sz, sz);
      // drag arrows (up) and weight (down)
      K.arrow(g, x, y + sz / 2 + 10, x, y + sz / 2 + 10 + 200 * (sp < 1 ? 0.15 : 1), clamp((T - t0 - 0.6) / 0.5), { col: '#ff8a6a', w: 8, head: 26 });
      K.arrow(g, x, y - sz / 2 - 10, x, y - sz / 2 - 10 - 160 * (sp < 1 ? 0.6 : 0.4), clamp((T - t0 - 1.2) / 0.5), { col: PAL.bpHi, w: 8, head: 26 });
      text(g, lab, x, 1000, { size: 40, font: FONTS.mono, weight: 800, color: PAL.bpLine }); }
    for (const [at, str, x, y, col, sz] of (P.labels || [])) K.label(g, str, x, y, T, { t0: at, col: col || PAL.bpLine, size: sz || 36 });
  });
  K.halftone(g, 0.05);
});
// heat loss blueprint: tiny body radiating heat, thermometer dropping
def('heatbp', (g, t, P) => {
  const T = P.globalT, cam = camOf(t, P), t0 = P.s0 ?? P.shot.start;
  K.blueprintBG(g, T, { col: '#0c1e3a' });
  L(g, cam, 1, (g) => {
    for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2, k = ((T * 0.8 + i / 14) % 1); K.arrow(g, 760 + Math.cos(a) * 70, 540 + Math.sin(a) * 70, 760 + Math.cos(a) * (120 + k * 260), 540 + Math.sin(a) * (120 + k * 260), 1, { col: alpha('#ff8a6a', 1 - k), w: 5, head: 16 }); }
    g.save(); g.globalAlpha = 0.9; drawPerson(g, { who: 'hero', x: 760, y: 600, s: 0.4, view: 'front', pose: POSES.scared, expr: 'scared', t: T, rim: PAL.bpLine }); g.restore();
    // thermometer
    const temp = lerp(36.6, P.tempTo ?? 31, clamp((T - t0 - 0.5) / 2.5)); g.strokeStyle = PAL.bpLine; g.lineWidth = 5; rr(g, 1380, 220, 80, 560, 40); g.stroke(); g.beginPath(); g.arc(1420, 830, 70, 0, Math.PI * 2); g.stroke();
    const h = (temp - 28) / 10 * 520; g.fillStyle = temp < 34 ? '#5ad1ff' : '#ff6a6a'; g.fillRect(1400, 780 - h, 40, h + 20); g.beginPath(); g.arc(1420, 830, 54, 0, Math.PI * 2); g.fill();
    text(g, `${temp.toFixed(1)}°`, 1520, 780 - h, { size: 60, font: FONTS.mono, weight: 800, color: temp < 34 ? '#5ad1ff' : '#ff6a6a', align: 'left' });
    for (const [at, str, x, y, col, sz] of (P.labels || [])) K.label(g, str, x, y, T, { t0: at, col: col || PAL.bpLine, size: sz || 36 });
  });
  K.halftone(g, 0.05);
});
