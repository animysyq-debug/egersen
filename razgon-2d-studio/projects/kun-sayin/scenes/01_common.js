// generic, reused templates: face close-ups, wrist macro, 06:00 ritual (clock → burst → card), slams, black
import { E, clamp, lerp, ease, prog, key, noise, rng, mix, alpha, shade, linGrad, radGrad, glow, text, FONTS, rr } from '/engine/core.js';
import { def } from './lib/_tpl.js';
import * as K from './lib/_kit.js';
import { PAL, AB, camOf, L } from './lib/_kit.js';
import { drawPerson, bigHead, POSES, CAST } from './lib/_rig.js';

// expression track: [[globalT, 'expr'], ...]
export const exprAt = (T, tr, d = 'neutral') => { if (!tr) return d; if (typeof tr === 'string') return tr; let e = tr[0][1]; for (const [a, x] of tr) if (T >= a) e = x; return e; };
export const valAt = (T, tr, d = 0) => { if (tr == null) return d; if (typeof tr === 'number') return tr; return key(T, tr, ease.inOut); };

// ---------- backgrounds for close-ups ----------
export function bgPreset(g, name, T, cam) {
  const B = {
    sky: ['#1d1846', '#5b3f8f', '#c4708e', '#ffb27a'], skyFall: ['#140f36', '#3d2a6e', '#a35a8a', '#f29a72'], room: ['#1b1838', '#2c2552', '#4a3a6a'], dawn: ['#2a2350', '#6a4a80', '#e08a7a'],
    street: ['#2a2f6a', '#5a5aa0', '#c08aa0'], dark: ['#07060f', '#0d0a1e', '#151030'], red: ['#12040a', '#3a0a18', '#6a1024'], metro: ['#1a1f3a', '#2e3a6a', '#4a5a8a'],
    gray: ['#1c1c24', '#33333f', '#4a4a58'], gold: ['#2a1a10', '#6a4020', '#e0a050'], ice: ['#0a1020', '#1a2a4a', '#3a5a8a'], leaf: ['#0e2a1a', '#2a5a3a', '#7ab06a'], factory: ['#120c18', '#2a1a2a', '#5a2a3a'],
  }[name] || ['#1b1838', '#2c2552', '#4a3a6a'];
  K.sky(g, B);
  // blurred bokeh shapes give depth behind faces
  const r = rng(name.length * 7 + 3); g.save(); g.filter = `blur(${10 * E.PX}px)`;
  for (let i = 0; i < 9; i++) { const x = r() * 1920 + noise(T * 0.2, i) * 40 - (cam ? (cam.cx - 960) * 0.3 : 0), y = r() * 1080, s = 40 + r() * 140; g.fillStyle = alpha(i % 3 ? '#ffffff' : B[B.length - 1], 0.05 + r() * 0.08); g.beginPath(); g.arc(x, y, s, 0, Math.PI * 2); g.fill(); }
  g.restore();
}

// ---------- big face close-up ----------
def('face', (g, t, P) => {
  const T = P.globalT, cam = camOf(t, P);
  if (P.bg) bgPreset(g, P.bg, T, cam);
  if (P.bgFn) P.bgFn(g, T);
  L(g, cam, 0.6, (g) => { if (P.rings) K.rings(g, P.x ?? 960, P.y ?? 600, T, { col: P.rings, rMax: 900, n: 5, w: 3, a: 0.35 }); if (P.lines) K.speedLines(g, T, { a: 0.35, n: 50, r0: 420 }); if (P.dust) K.dust(g, T, { n: 50 }); });
  L(g, cam, 1, (g) => {
    const push = 1 + (P.push ?? 0.05) * ease.inOut(t / P.dur);
    bigHead(g, P.x ?? 960, (P.y ?? 600) + (P.bob ? Math.sin(T * 2) * 6 : 0), (P.r ?? 330) * push, {
      who: P.who || 'hero', view: P.view || 'front', facing: P.facing ?? 1, expr: exprAt(T, P.expr), look: P.look ? valAt(T, P.look, [0, 0]) : [noise(T * 0.7, 2) * 0.3, noise(T * 0.6, 5) * 0.2], t: T,
      tilt: valAt(T, P.tilt, 0) + noise(T * 0.5, 9) * 1.5, light: P.light || [-0.7, -0.6], rim: P.rim, reveal: P.reveal, talk: P.talk ? (T > P.talk[0] && T < P.talk[1] ? 0.5 + 0.5 * Math.abs(Math.sin(T * 16)) : 0) : 0,
      bleed: P.bleed ? clamp((T - P.bleed) / 1.2) : 0, sweat: P.sweat, alpha: P.alpha, colors: P.colors,
    });
  });
  if (P.glowCol) K.tint(g, P.glowCol, P.glowA ?? 0.18, 'screen');
  if (P.fx === 'chroma') K.chroma(g, 6);
});

// ---------- wrist macro: band shows time or the N/100 counter ----------
export function bigArm(g, x, y, s, ang, o = {}) {
  const C = CAST.hero, T = o.T || 0;
  g.save(); g.translate(x, y); g.rotate(ang); g.scale(s, s);
  // sleeve (comes from off-screen left)
  g.fillStyle = linGrad(g, 0, -120, 0, 120, [shade(C.top, 0.12), C.top, shade(C.top, -0.35)]); rr(g, -900, -118, 700, 236, 90); g.fill();
  g.fillStyle = shade(C.top, -0.25); rr(g, -260, -110, 70, 220, 30); g.fill(); // cuff rib
  // forearm
  g.fillStyle = linGrad(g, 0, -95, 0, 95, [shade(C.skin, 0.12), C.skin, shade(C.skin, -0.3)]); g.beginPath(); g.moveTo(-220, -92); g.lineTo(260, -70); g.lineTo(260, 74); g.lineTo(-220, 96); g.closePath(); g.fill();
  // fist
  g.fillStyle = linGrad(g, 0, -110, 0, 110, [shade(C.skin, 0.12), C.skin, shade(C.skin, -0.3)]); rr(g, 240, -100, 210, 200, 70); g.fill();
  g.fillStyle = shade(C.skin, -0.12); for (let i = 0; i < 4; i++) { g.beginPath(); g.ellipse(440, -66 + i * 44, 26, 21, 0, 0, Math.PI * 2); g.fill(); }
  g.strokeStyle = shade(C.skin, -0.35); g.lineWidth = 3; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(380, -44 + i * 44); g.lineTo(458, -44 + i * 44); g.stroke(); }
  g.fillStyle = shade(C.skin, 0.05); rr(g, 270, -125, 150, 56, 28); g.fill(); // thumb
  // band
  g.fillStyle = '#141126'; rr(g, 40, -104, 170, 208, 26); g.fill();
  g.fillStyle = '#221d3e'; rr(g, 52, -78, 146, 156, 18); g.fill();
  g.restore();
}
// screen of the band, drawn in screen space centered at (x, y)
export function bandScreen(g, x, y, s, str, o = {}) { const { col = PAL.cyan, sub = '', a = 1, glowA = 0.6 } = o;
  g.save(); g.translate(x, y); g.scale(s, s); g.globalAlpha *= a;
  g.fillStyle = '#05040c'; rr(g, -135, -62, 270, 124, 16); g.fill();
  glow(g, 0, 0, 200, col, 0.35 * glowA);
  text(g, str, 0, sub ? -10 : 0, { size: str.length > 6 ? 46 : 60, font: FONTS.mono, weight: 800, color: col });
  if (sub) text(g, sub, 0, 36, { size: 20, font: FONTS.mono, weight: 700, color: alpha(col, 0.7) });
  g.restore(); }
export const hms = (sec) => { sec = Math.max(0, sec); const h = Math.floor(sec / 3600) % 24, m = Math.floor(sec / 60) % 60, s = Math.floor(sec) % 60; return [h, m, s].map(v => String(v).padStart(2, '0')).join(':'); };
def('wrist', (g, t, P) => {
  const T = P.globalT, cam = camOf(t, P);
  bgPreset(g, P.bg || 'sky', T, cam);
  if (P.bg === 'sky' || P.bg === 'skyFall') L(g, cam, 0.4, (g) => { K.cloudField(g, T, { vx: P.fall ? 0 : -900, vy: P.fall ? -1400 : 0, y0: 300, y1: 1200, col: '#c9a6d8', colLo: '#6a4a8a', seed: 4, n: 7 }); K.hLines(g, T, { a: 0.25, vx: P.fall ? 0 : -3000 }); });
  L(g, cam, 1, (g) => {
    const sh = P.shake ? [noise(T * 20, 1) * P.shake, noise(T * 20, 2) * P.shake] : [0, 0];
    bigArm(g, 760 + sh[0], 620 + sh[1], P.s ?? 1.05, P.ang ?? -0.12, { T });
    const v = P.clock ? valAt(T, P.clock) : null;
    const str = P.str || (v != null ? hms(v) : `${P.n ?? 1}/100`);
    const col = P.col || PAL.cyan; const flick = P.flicker && T > P.flicker ? (Math.sin(T * 60) > 0.2 ? 1 : 0.2) * clamp(1 - (T - P.flicker) / 0.6) : 1;
    // band display follows the arm transform
    g.save(); g.translate(760 + sh[0], 620 + sh[1]); g.rotate(P.ang ?? -0.12); g.scale(P.s ?? 1.05, P.s ?? 1.05);
    bandScreen(g, 125, 0, 0.58, str, { col, sub: P.sub || '', a: P.off ? 0.15 : flick, glowA: flick });
    g.restore();
  });
  if (P.red) K.tint(g, '#ff0030', 0.12 * (0.5 + 0.5 * Math.sin(T * 8)), 'screen');
});

// ---------- 06:00 ritual (1): the clock flips ----------
def('clock', (g, t, P) => {
  const T = P.globalT, cam = camOf(t, P), flip = P.flipAt ?? (P.shot.start + 0.35), col = P.col || PAL.cyan, fail = P.fail;
  K.sky(g, ['#07060f', '#120e2a', '#1d1640']);
  K.rings(g, 960, 540, T, { col: alpha(col, 0.5), n: 3, rMax: 1100, w: 2, a: 0.25, period: 2 });
  L(g, cam, 1, (g) => {
    const after = T >= flip, k = T - flip;
    const hh = after ? '06' : '05', mm = after ? '00' : '59';
    const digits = (hh + mm).split(''); const xs = [-450, -250, 250, 450];
    digits.forEach((ch, i) => K.flipDigit(g, 960 + xs[i], 520, ch, after ? k - i * 0.04 : 1, { size: 300, col: after && !fail ? col : '#e8e4f0' }));
    const blink = Math.floor(T * 2) % 2 ? 1 : 0.35; text(g, ':', 960, 500, { size: 260, font: FONTS.mono, weight: 800, color: alpha('#fff', blink) });
    if (P.n != null) { const n = after ? P.n : P.n - 1; text(g, `${n}/100`, 960, 840, { size: 70, font: FONTS.mono, weight: 800, color: after ? (fail ? '#9a9aa8' : col) : alpha('#fff', 0.5) }); }
    if (after && !fail) glow(g, 960, 520, 900 * ease.out(clamp(k / 0.4)), col, 0.4 * clamp(1 - k / 0.8));
  });
  if (T >= flip && T < flip + 0.25 && !fail) K.glitch(g, T, 0.8, 3);
});
// ---------- 06:00 ritual (2): the ability bursts out of the screen ----------
export function icon(g, kind, x, y, s, col) {
  g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = col; g.strokeStyle = col; g.lineWidth = 8; g.lineCap = 'round'; g.lineJoin = 'round';
  switch (kind) {
    case 'invis': g.beginPath(); g.ellipse(0, 0, 60, 32, 0, 0, Math.PI * 2); g.stroke(); g.beginPath(); g.arc(0, 0, 16, 0, Math.PI * 2); g.fill(); g.beginPath(); g.moveTo(-60, 50); g.lineTo(60, -50); g.stroke(); break;
    case 'strength': rr(g, -40, -30, 80, 70, 22); g.fill(); for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(-28 + i * 19, -32, 12, 0, Math.PI * 2); g.fill(); } break;
    case 'speed': g.beginPath(); g.moveTo(10, -60); g.lineTo(-30, 8); g.lineTo(2, 8); g.lineTo(-12, 60); g.lineTo(34, -12); g.lineTo(2, -12); g.closePath(); g.fill(); break;
    case 'glow': g.beginPath(); g.arc(0, -10, 36, 0, Math.PI * 2); g.fill(); rr(g, -18, 26, 36, 26, 6); g.fill(); break;
    case 'nopain': g.beginPath(); g.moveTo(0, 50); g.bezierCurveTo(-70, 0, -40, -50, 0, -20); g.bezierCurveTo(40, -50, 70, 0, 0, 50); g.fill(); g.strokeStyle = '#120c22'; g.beginPath(); g.moveTo(-50, -40); g.lineTo(50, 40); g.stroke(); break;
    case 'birds': g.beginPath(); g.moveTo(-60, 0); g.quadraticCurveTo(-30, -30, 0, 0); g.quadraticCurveTo(30, -30, 60, 0); g.stroke(); break;
    case 'mind': g.beginPath(); g.ellipse(0, 0, 60, 44, 0, 0, Math.PI * 2); g.stroke(); g.beginPath(); g.moveTo(0, -44); g.lineTo(0, 44); g.moveTo(-40, -10); g.quadraticCurveTo(-20, 10, -40, 24); g.moveTo(40, -10); g.quadraticCurveTo(20, 10, 40, 24); g.stroke(); break;
    case 'tele': for (let i = 0; i < 3; i++) { g.beginPath(); g.ellipse(0, 0, 20 + i * 20, 10 + i * 14, 0, 0, Math.PI * 2); g.stroke(); } break;
    case 'time': g.beginPath(); g.arc(0, 0, 55, 0, Math.PI * 2); g.stroke(); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -36); g.moveTo(0, 0); g.lineTo(26, 10); g.stroke(); break;
    case 'shrink': for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { g.beginPath(); g.moveTo(a * 60, b * 60); g.lineTo(a * 20, b * 20); g.moveTo(a * 20, b * 20); g.lineTo(a * 20, b * 40); g.moveTo(a * 20, b * 20); g.lineTo(a * 40, b * 20); g.stroke(); } break;
    case 'hear': g.beginPath(); g.arc(-10, 0, 40, -Math.PI * 0.6, Math.PI * 0.6); g.stroke(); g.beginPath(); g.arc(-10, 0, 64, -Math.PI * 0.4, Math.PI * 0.4); g.stroke(); g.beginPath(); g.arc(-10, 0, 12, 0, Math.PI * 2); g.fill(); break;
    case 'fly': g.beginPath(); g.moveTo(-70, 10); g.quadraticCurveTo(-30, -50, 0, 0); g.quadraticCurveTo(30, -50, 70, 10); g.quadraticCurveTo(30, -10, 0, 20); g.quadraticCurveTo(-30, -10, -70, 10); g.fill(); break;
    default: g.beginPath(); g.arc(0, 0, 40, 0, Math.PI * 2); g.fill();
  }
  g.restore();
}
def('burst', (g, t, P) => {
  const T = P.globalT, cam = camOf(t, P), col = P.col || PAL.cyan, k = t;
  K.sky(g, [shade(col, -0.85), shade(col, -0.65), shade(col, -0.45)]);
  L(g, cam, 1, (g) => {
    glow(g, 960, 540, 700 + 200 * Math.sin(T * 3), col, 0.55);
    K.speedLines(g, T, { col, a: 0.7, n: 90, r0: 120, len: 1100, w: 4 });
    const r = rng(P.seed || 5);
    for (let i = 0; i < 18; i++) { const an = r() * Math.PI * 2, d = ease.out(clamp(k / 0.6)) * (300 + r() * 700), s = 0.5 + r() * 0.9; g.save(); g.globalAlpha = clamp(1.3 - k * 0.6); icon(g, P.icon || 'invis', 960 + Math.cos(an) * d, 540 + Math.sin(an) * d, s * (1 + k * 0.4), i % 3 ? col : '#ffffff'); g.restore(); }
    icon(g, P.icon || 'invis', 960, 540, 1.8 * ease.outBack(clamp(k / 0.3)), '#ffffff');
  });
  K.shards(g, T, { x: 960, y: 540, t0: P.shot.start, n: 30, col: alpha(col, 0.9), speed: 1400, grav: 0 });
  if (t < 0.15 || t > P.dur - 0.12) K.glitch(g, T, 1, 9);
});
// ---------- 06:00 ritual (3): the card on a living ability-coloured backdrop ----------
def('card', (g, t, P) => {
  const T = P.globalT, cam = camOf(t, P), col = P.col || PAL.cyan;
  K.sky(g, [shade(col, -0.88), shade(col, -0.72), shade(col, -0.6)]);
  L(g, cam, 0.5, (g) => { K.dust(g, T, { n: 60, col, a: 0.5 }); K.rings(g, 960, 540, T, { col, n: 3, rMax: 1200, a: 0.18 }); });
  if (P.hero) L(g, cam, 0.9, (g) => { g.save(); g.globalAlpha = 0.5; g.filter = `blur(${6 * E.PX}px)`; drawPerson(g, { who: 'hero', x: 1500, y: 1100, s: 2.2, view: '34', facing: -1, pose: POSES.feel, expr: 'awe', t: T, rim: col }); g.restore(); });
  K.abilityCard(g, T, { day: P.n, name: P.name, cost: P.cost ?? '???', danger: P.danger ?? 0.5, col, t0: P.shot.start, x: P.hero ? 760 : 960, y: 540, scale: 1 });
});
// ---------- big slammed word / number ----------
def('slam', (g, t, P) => {
  const T = P.globalT, cam = camOf(t, P), col = P.col || PAL.red;
  K.sky(g, P.sky || ['#07040c', '#16081a', '#2a0a1e']);
  L(g, cam, 0.6, (g) => { K.dust(g, T, { n: 50, col, a: 0.4 }); if (P.rings) K.rings(g, 960, 540, T, { col, n: 4, rMax: 1100, a: 0.25 }); });
  L(g, cam, 1, (g) => { glow(g, 960, 540, 600, col, 0.25); K.kText(g, P.s, 960, P.y ?? 540, T, { t0: P.shot.start + (P.delay ?? 0.05), size: P.size ?? 380, color: col, mode: 'slam', spacing: 6 }); if (P.sub) K.kText(g, P.sub, 960, (P.y ?? 540) + (P.size ?? 380) * 0.62, T, { t0: P.shot.start + 0.35, size: 54, color: '#fff', mode: 'rise' }); });
  if (t < 0.2) K.glitch(g, T, 0.8, 4);
});
def('black', (g, t, P) => { K.fill(g, '#000'); if (P.tick) { const T = P.globalT; const k = (T % 1); if (k < 0.06) K.tint(g, '#ffffff', 0.02); } if (P.text) K.kText(g, P.text, 960, 540, P.globalT, { t0: P.textAt ?? P.shot.start, size: P.size ?? 120, color: P.col || '#fff', mode: P.mode || 'rise' }); });
// ---------- a person in a lit void (generic acting shot) ----------
def('void', (g, t, P) => {
  const T = P.globalT, cam = camOf(t, P), col = P.col || PAL.cyan;
  bgPreset(g, P.bg || 'dark', T, cam);
  L(g, cam, 0.7, (g) => { glow(g, 960, 760, 700, col, 0.25); K.dust(g, T, { n: 40, col, a: 0.3 }); });
  L(g, cam, 1, (g) => { K.softShadow(g, 960, 980, 260); drawPerson(g, { who: P.who || 'hero', x: 960, y: 980, s: P.s ?? 1.9, view: P.view || '34', facing: P.facing ?? 1, pose: P.pose ? POSES[P.pose] : POSES.stand, expr: exprAt(T, P.expr), t: T, rim: col, light: [0, -1] }); });
});
// ---------- day chapter card: КҮН NN / 100 ----------
def('daycard', (g, t, P) => {
  const T = P.globalT, cam = camOf(t, P), col = P.col || PAL.gold;
  K.sky(g, [shade(col, -0.9), shade(col, -0.8), '#0b0718']);
  L(g, cam, 0.6, (g) => { K.dust(g, T, { n: 60, col, a: 0.35 }); glow(g, 960, 540, 700, col, 0.12); });
  L(g, cam, 1, (g) => K.dayCard(g, T, { day: P.n, col, t0: P.shot.start, sub: P.sub || '' }));
  if (t < 0.12) K.glitch(g, T, 0.7, 8);
});
