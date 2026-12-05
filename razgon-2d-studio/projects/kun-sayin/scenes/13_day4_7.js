// DAYS 4–6 comic montage + DAY 7 (no ability, mirror message, breaking news, the hunter, 100 dots)
import { E, clamp, lerp, ease, prog, key, noise, rng, mix, alpha, shade, linGrad, radGrad, glow, text, FONTS, rr } from '/engine/core.js';
import { def } from './lib/_tpl.js';
import * as K from './lib/_kit.js';
import { PAL, AB, camOf, L } from './lib/_kit.js';
import { drawPerson, bigHead, POSES } from './lib/_rig.js';
import { exprAt, valAt, bgPreset, icon } from './01_common.js';
import { SETS, drawActors } from './02_actors.js';

// ---------- comic panel frame on top of any set (days 4–6 montage) ----------
export function comicFrame(g, T, P) {
  if (!P.comic) return; const t0 = P.shot.start, k = clamp((T - t0) / 0.18);
  K.halftone(g, 0.07, 8);
  g.save(); g.setTransform(E.PX, 0, 0, E.PX, 0, 0); g.strokeStyle = '#0a0612'; g.lineWidth = 26; g.strokeRect(13, 13, 1894, 1054);
  if (P.caption) { const w = 30 + P.caption.length * 26; g.translate(60, 950); g.rotate(-0.02); g.fillStyle = '#ffe9a8'; g.fillRect(0, 0, w * ease.outBack(k), 76); g.strokeStyle = '#0a0612'; g.lineWidth = 6; g.strokeRect(0, 0, w * ease.outBack(k), 76); if (k > 0.6) text(g, P.caption, 24, 40, { size: 44, weight: 900, color: '#120c22', align: 'left' }); }
  g.restore();
}
// speech/thought bubble
export function bubble(g, x, y, str, T, o = {}) { const { t0 = 0, size = 60, col = '#ffffff', ink = '#120c22', tail = [-60, 90], think = false, rot = -0.03 } = o; const k = T - t0; if (k < 0) return; const s = ease.outBack(clamp(k / 0.25));
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); g.font = `900 ${size}px ${FONTS.title}`; const w = Math.max(160, g.measureText(str).width + 80), h = size * 1.7;
  g.fillStyle = col; g.strokeStyle = ink; g.lineWidth = 7;
  if (think) { for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(tail[0] * (1 - i * 0.3), h / 2 + 20 + (tail[1] - 20) * (1 - i * 0.3), 10 + i * 6, 0, Math.PI * 2); g.fill(); g.stroke(); } }
  else { g.beginPath(); g.moveTo(-24, h / 2 - 6); g.lineTo(tail[0], tail[1]); g.lineTo(24, h / 2 - 6); g.closePath(); g.fill(); g.stroke(); }
  g.beginPath(); g.ellipse(0, 0, w / 2, h / 2, 0, 0, Math.PI * 2); g.fill(); g.stroke(); if (!think) { g.fillStyle = col; g.fillRect(-22, h / 2 - 14, 44, 12); }
  text(g, str, 0, 2, { size, weight: 900, color: ink }); g.restore(); }

// ---------- DAY 5: kitchen with a hot kettle ----------
SETS.kitchen = {
  ctx: () => ({ light: [-1, -0.5], rim: '#ffd6a0' }),
  bg(g, T, cam, P) { const ev = P.evening;
    L(g, cam, 0.92, (g) => {
      g.fillStyle = linGrad(g, 0, -300, 0, 900, ev ? ['#3a2440', '#5a3448'] : ['#3a3a6a', '#4a4a7a']); g.fillRect(-800, -400, 3600, 1300);
      // tiles
      g.strokeStyle = alpha('#fff', 0.06); g.lineWidth = 2; for (let x = -800; x < 2800; x += 70) { g.beginPath(); g.moveTo(x, 360); g.lineTo(x, 700); g.stroke(); } for (let y = 360; y < 700; y += 70) { g.beginPath(); g.moveTo(-800, y); g.lineTo(2800, y); g.stroke(); }
      // window
      g.fillStyle = linGrad(g, 0, 120, 0, 520, ev ? ['#3a2a6a', '#e07a5a', '#ffc07a'] : ['#7aa0e0', '#c8d8f0']); g.fillRect(260, 120, 420, 400); g.fillStyle = '#2a2040'; g.fillRect(250, 110, 440, 14); g.fillRect(250, 516, 440, 18); g.fillRect(464, 120, 12, 400);
      glow(g, 470, 320, 600, ev ? '#ffb07a' : '#e0ecff', 0.3);
      // upper cabinets
      g.fillStyle = '#5a4a7a'; g.fillRect(820, 100, 1100, 240); g.strokeStyle = '#3a2e5a'; g.lineWidth = 6; for (let x = 820; x < 1920; x += 275) g.strokeRect(x + 6, 106, 263, 228);
      // counter
      g.fillStyle = '#e8e0f0'; g.fillRect(-800, 700, 3600, 34); g.fillStyle = linGrad(g, 0, 734, 0, 1100, ['#5a4a7a', '#2a2040']); g.fillRect(-800, 734, 3600, 400);
      g.fillStyle = '#2a2040'; for (let x = -700; x < 2800; x += 320) { g.fillRect(x + 140, 790, 50, 10); }
      // stove
      g.fillStyle = '#1e1a2e'; g.fillRect(1180, 690, 360, 14); const red = P.stoveOn ? 0.6 + 0.2 * Math.sin(T * 5) : 0; if (red) { glow(g, 1360, 692, 160, '#ff5a2a', red * 0.5); }
    });
  },
  mid(g, T, P) { // kettle on the stove unless held
    if (P.kettleHeld) return; kettle(g, P.kx ?? 1360, 690, 1, T, P);
  },
  front(g, T, P, ctx, res) {
    if (P.kettleHeld && res[0]) { const h = res[0].handF; kettle(g, h[0] + 10, h[1] + 120, 0.9, T, P); }
    if (P.blister && res[0]) { const h = res[0].handF; const k = clamp((T - P.blister) / 0.6); g.fillStyle = alpha('#ff3a4a', 0.65 * k); g.beginPath(); g.arc(h[0], h[1], 22, 0, Math.PI * 2); g.fill(); }
  },
  fg(g, T, cam, P) { K.dust(g, T, { n: 20, a: 0.2 }); comicFrame(g, T, P); },
};
export function kettle(g, x, y, s, T, P = {}) { g.save(); g.translate(x, y); g.scale(s, s);
  g.fillStyle = linGrad(g, -80, 0, 80, 0, ['#c8c8d8', '#f4f4fa', '#8a8aa0']); g.beginPath(); g.moveTo(-80, 0); g.quadraticCurveTo(-90, -110, -40, -130); g.lineTo(40, -130); g.quadraticCurveTo(90, -110, 80, 0); g.closePath(); g.fill();
  g.strokeStyle = '#2a2436'; g.lineWidth = 12; g.beginPath(); g.arc(0, -140, 50, Math.PI, 0); g.stroke();
  g.fillStyle = '#c8c8d8'; g.beginPath(); g.moveTo(70, -60); g.lineTo(130, -110); g.lineTo(140, -100); g.lineTo(80, -30); g.closePath(); g.fill();
  if (P.hot !== false) { glow(g, 0, -60, 120, '#ff6a3a', 0.25); K.smoke(g, T, { x: 140, y: -120, n: 8, col: '#ffffff', a: 0.3, size: 60, rise: 200 }); }
  g.restore(); }

// ---------- DAY 6: birds on a wire ----------
function bird(g, x, y, s, T, seed, o = {}) { const r = rng(seed); const hop = Math.max(0, Math.sin(T * 3 + seed * 1.7)) ** 8 * 14, talk = o.talk ? Math.abs(Math.sin(T * 14 + seed)) : 0;
  g.save(); g.translate(x, y - hop); g.scale(s * (o.flip ? -1 : 1), s);
  g.fillStyle = o.col || '#4a4a6a'; g.beginPath(); g.ellipse(0, -30, 34, 26, -0.2, 0, Math.PI * 2); g.fill(); g.beginPath(); g.arc(24, -58, 18, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.moveTo(-28, -30); g.lineTo(-62, -12); g.lineTo(-26, -18); g.fill();
  g.fillStyle = shade(o.col || '#4a4a6a', 0.2); g.beginPath(); g.ellipse(-4, -30, 20, 14, -0.3, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#ffc94a'; g.beginPath(); g.moveTo(38, -62); g.lineTo(56, -58 - talk * 4); g.lineTo(38, -54); g.fill(); g.beginPath(); g.moveTo(38, -54); g.lineTo(54, -52 + talk * 6); g.lineTo(38, -50); g.fill();
  g.fillStyle = '#fff'; g.beginPath(); g.arc(28, -62, 6, 0, Math.PI * 2); g.fill(); g.fillStyle = '#120c22'; g.beginPath(); g.arc(30, -62, 3.5, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#e0a040'; g.lineWidth = 3; g.beginPath(); g.moveTo(-4, -6); g.lineTo(-4, 4); g.moveTo(6, -6); g.lineTo(6, 4); g.stroke();
  g.restore(); }
SETS.wire = {
  ctx: () => ({ light: [1, -0.6], rim: '#ffe6b0' }),
  bg(g, T, cam, P) {
    K.sky(g, ['#4a6ab0', '#8aa8e0', '#f0d0b0']);
    L(g, cam, 0.2, (g) => { K.cloudField(g, T, { seed: 12, n: 6, y0: 100, y1: 500, w0: 260, w1: 500, vx: -20, col: '#ffffff', colLo: '#c8d0f0', span: 3000 }); });
    L(g, cam, 0.5, (g) => K.skyline(g, -600, 1000, 3400, { seed: 8, col: '#5a5a90', hMin: 120, hMax: 380, lit: 0 }));
    L(g, cam, 0.9, (g) => { g.fillStyle = '#3a3050'; g.fillRect(140, 200, 30, 900); g.fillRect(80, 240, 150, 16); g.strokeStyle = '#1e1830'; g.lineWidth = 5; for (const dy of [0, 70]) { g.beginPath(); g.moveTo(-600, 260 + dy); g.quadraticCurveTo(960, 420 + dy, 2600, 250 + dy); g.stroke(); } });
  },
  mid(g, T, P) { const yAt = (x) => { const u = (x + 600) / 3200; return (1 - u) * (1 - u) * 260 + 2 * u * (1 - u) * 420 + u * u * 250; };
    const cols = ['#4a4a6a', '#6a5a4a', '#3a4a6a', '#5a3a5a', '#4a5a5a', '#6a4a4a'];
    for (let i = 0; i < (P.nb ?? 6); i++) { const x = 500 + i * 190; bird(g, x, yAt(x) - 2, 1.4, T, i + 1, { col: cols[i], talk: P.talk && T > P.talk, flip: i % 3 === 2 }); }
    if (P.bubbles) for (const [at, str, x, y, sz] of P.bubbles) bubble(g, x, y, str, T, { t0: at, size: sz || 54, tail: [-40, 90] });
  },
  fg(g, T, cam, P) { K.dust(g, T, { n: 20, col: '#fff', a: 0.25 }); comicFrame(g, T, P); },
};

// ---------- DAY 7: TV breaking news ----------
// TV screen fills the frame; content: 'anchor' | 'hunter' | 'map'
def('tv', (g, t, P) => {
  const T = P.globalT, cam = camOf(t, P), mode = P.mode || 'anchor';
  K.fill(g, '#06040c');
  L(g, cam, 1, (g) => {
    g.save(); g.beginPath(); g.rect(160, 90, 1600, 900); g.clip();
    if (mode === 'anchor') {
      g.fillStyle = linGrad(g, 0, 90, 0, 990, ['#1a2a6a', '#0a1236']); g.fillRect(160, 90, 1600, 900);
      g.strokeStyle = alpha('#6a8aff', 0.2); g.lineWidth = 2; for (let i = 0; i < 12; i++) { g.beginPath(); g.arc(1300, 400, 80 + i * 60, 0, Math.PI * 2); g.stroke(); }
      // stylised world map dots
      const r = rng(4); g.fillStyle = alpha('#8fa0ff', 0.4); for (let i = 0; i < 160; i++) { const a = r() * Math.PI * 2, d = Math.sqrt(r()) * 280; g.beginPath(); g.arc(1300 + Math.cos(a) * d * 1.5, 400 + Math.sin(a) * d * 0.8, 4, 0, Math.PI * 2); g.fill(); }
      drawPerson(g, { who: 'extra', x: 640, y: 1150, s: 2.0, view: 'front', pose: { ...POSES.relaxed, hF: [20, 60], hB: [20, 60] }, expr: exprAt(T, P.expr, 'calm'), talk: Math.abs(Math.sin(T * 13)) * 0.7, t: T, colors: { top: '#2a2a3a', pants: '#2a2a3a', hair: '#3a2a20', skin: '#c89070' }, rim: '#8fa0ff' });
      g.fillStyle = '#14142a'; g.fillRect(300, 860, 700, 140);
    } else if (mode === 'hunter') {
      // grainy footage: a hooded silhouette pulls glowing orbs out of fallen people
      g.fillStyle = linGrad(g, 0, 90, 0, 990, ['#1a0a14', '#3a0e1e']); g.fillRect(160, 90, 1600, 900);
      K.skyline(g, 100, 860, 1800, { seed: 11, col: '#12060c', hMin: 100, hMax: 400, lit: 0.05 });
      g.fillStyle = '#0c0408'; g.fillRect(160, 860, 1600, 140);
      const pull = clamp((T - (P.pullAt ?? P.shot.start + 0.4)) / 1.2);
      drawPerson(g, { who: 'extra', x: 1200, y: 935, air: true, s: 1.3, view: 'side', facing: -1, pose: POSES.lie, expr: 'sleep', t: T, colors: { top: '#3a3a4a' } });
      drawPerson(g, { who: 'hunter', x: 820, y: 880, s: 1.15, view: '34', facing: 1, pose: POSES.hunterLift, t: T, rim: '#ff4a5a', reveal: false });
      const cols = [AB.speed, AB.tele, AB.mind, AB.strength]; for (let i = 0; i < 4; i++) { const k = clamp(pull * 1.4 - i * 0.12); if (k <= 0) continue; const x = lerp(1200, 1000 + i * 30, ease.inOut(k)), y = lerp(880, 420 + Math.sin(T * 3 + i) * 30, ease.inOut(k)) - i * 40; g.save(); g.globalCompositeOperation = 'lighter'; glow(g, x, y, 80, cols[i], 0.8); g.restore(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, 10, 0, Math.PI * 2); g.fill(); }
      K.desat(g, 0.4);
    } else if (mode === 'map') {
      dotMap(g, T, P);
    }
    // scanlines + vignette inside the screen
    g.fillStyle = 'rgba(0,0,0,.18)'; for (let y = 90; y < 990; y += 6) g.fillRect(160, y, 1600, 2);
    g.restore();
    // lower third
    if (P.ticker !== false) { const k = ease.out(clamp((T - (P.tickAt ?? P.shot.start)) / 0.35));
      g.fillStyle = '#d0102a'; g.fillRect(160, 830, 520 * k, 74); g.fillStyle = '#ffffff'; g.fillRect(160 + 520 * k, 830, 1080 * k, 74); g.fillStyle = '#12121e'; g.fillRect(160, 904, 1600 * k, 56);
      if (k > 0.8) { text(g, 'ШҰҒЫЛ ХАБАР', 190, 868, { size: 46, weight: 900, color: '#fff', align: 'left' }); text(g, P.head || '', 720, 868, { size: 40, weight: 900, color: '#12121e', align: 'left' });
        g.save(); g.beginPath(); g.rect(160, 904, 1600, 56); g.clip(); text(g, (P.crawl || 'ЕЛ БОЙЫНША ТҮСІНІКСІЗ ОҚИҒАЛАР ★ ҚАБІЛЕТІ БАР АДАМДАР ЖОҒАЛУДА ★ ').repeat(3), 1760 - ((T * 220) % 2400), 934, { size: 30, weight: 800, color: '#fff', align: 'left' }); g.restore(); }
      glow(g, 1690, 130, 30, '#ff2a2a', 0.6 + 0.4 * Math.sin(T * 6)); text(g, 'ТІКЕЛЕЙ', 1660, 130, { size: 26, weight: 900, color: '#fff', align: 'right' }); }
    // bezel
    g.strokeStyle = '#1e1a2a'; g.lineWidth = 40; g.strokeRect(140, 70, 1640, 940);
  });
  K.chroma(g, 3); if (t < 0.15) K.glitch(g, T, 1, 6);
  K.vignette(g, 0.55);
});
// 100 dots map: you are one of 100; one by one they go out
export function dotMap(g, T, P) {
  g.fillStyle = linGrad(g, 0, 0, 0, 1080, ['#0a0820', '#14103a']); g.fillRect(0, 0, 1920, 1080);
  g.strokeStyle = alpha('#6a7aff', 0.08); g.lineWidth = 1; for (let x = 0; x < 1920; x += 48) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 1080); g.stroke(); }
  const r = rng(21); const pts = []; for (let i = 0; i < 100; i++) pts.push([260 + r() * 1400, 170 + r() * 640, r()]);
  const t0 = P.dotsAt ?? P.shot.start, out = P.outAt, me = 37;
  pts.forEach(([x, y, z], i) => { const k = clamp((T - t0 - z * 0.9) / 0.2); if (k <= 0) return; const dead = out != null && T > out + z * 2.5 && i !== me; const col = i === me ? AB.invis : dead ? '#ff2b3b' : PAL.gold;
    g.save(); g.globalCompositeOperation = 'lighter'; glow(g, x, y, dead ? 20 : 34, col, dead ? 0.25 : 0.55 * k); g.restore(); g.fillStyle = dead ? alpha(col, 0.6) : col; g.beginPath(); g.arc(x, y, (i === me ? 11 : 7) * ease.outBack(k), 0, Math.PI * 2); g.fill();
    if (dead) { g.strokeStyle = '#ff2b3b'; g.lineWidth = 3; g.beginPath(); g.moveTo(x - 9, y - 9); g.lineTo(x + 9, y + 9); g.moveTo(x + 9, y - 9); g.lineTo(x - 9, y + 9); g.stroke(); } });
  const [mx, my] = pts[me]; if (T > t0 + 0.6) { K.rings(g, mx, my, T, { col: AB.invis, n: 3, rMax: 120, a: 0.5 }); text(g, 'СЕН', mx, my - 46, { size: 36, weight: 900, color: AB.invis }); }
  if (P.hunterDot != null) { const k = clamp((T - P.hunterDot) / 1.4); const hx = lerp(1700, mx + 30, ease.inOut(k)), hy = lerp(900, my + 20, ease.inOut(k)); g.save(); g.globalCompositeOperation = 'lighter'; glow(g, hx, hy, 90, '#ff2b3b', 0.8); g.restore(); g.fillStyle = '#ff2b3b'; g.beginPath(); g.arc(hx, hy, 14, 0, Math.PI * 2); g.fill(); }
  if (P.countDots) { const alive = pts.filter((p, i) => !(P.outAt != null && T > P.outAt + p[2] * 2.5 && i !== me)).length; text(g, `${alive}/100`, 1700, 980, { size: 64, font: FONTS.mono, weight: 800, color: '#fff', align: 'right' }); }
}
def('dots', (g, t, P) => { const T = P.globalT, cam = camOf(t, P); L(g, cam, 1, (g) => dotMap(g, T, P)); K.vignette(g, 0.5); });

// ---------- the hunter in shadow (face hidden until day 28) ----------
def('hunter', (g, t, P) => {
  const T = P.globalT, cam = camOf(t, P);
  K.sky(g, ['#050208', '#14040c', '#2a0612']);
  L(g, cam, 0.4, (g) => { K.smoke(g, T, { x: 960, y: 1000, n: 14, col: '#3a0a18', a: 0.35, size: 400, rise: 60 }); glow(g, 960, 900, 900, '#8e1028', 0.35); });
  L(g, cam, 1, (g) => {
    if (P.close) { bigHead(g, 960, 600, P.r ?? 360, { who: 'hunter', view: 'front', expr: 'calm', t: T, light: [0, -1], rim: '#ff2b3b', reveal: false, look: [0, 0] }); }
    else drawPerson(g, { who: 'hunter', x: P.x ?? 960, y: 980, s: P.s ?? 2.2, view: P.view || 'front', facing: P.facing ?? 1, pose: POSES[P.pose || 'hunterStand'], t: T, rim: '#ff2b3b', rimW: 5, light: [0, -1], reveal: false });
    // stolen orbs orbit around him
    const n = P.orbs ?? 0, cols = Object.values(AB); for (let i = 0; i < n; i++) { const a = T * 0.9 + (i / n) * Math.PI * 2, R = (P.orbR ?? 520), x = 960 + Math.cos(a) * R, y = (P.orbY ?? 560) + Math.sin(a) * R * 0.28; g.save(); g.globalCompositeOperation = 'lighter'; glow(g, x, y, 60, cols[i % cols.length], 0.7); g.restore(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, 7, 0, Math.PI * 2); g.fill(); }
  });
  if (P.eyesFlash != null && T > P.eyesFlash) { const k = clamp((T - P.eyesFlash) / 0.15); K.tint(g, '#ff0020', 0.25 * (1 - clamp((T - P.eyesFlash - 0.2) / 0.6)) * k, 'screen'); }
  K.vignette(g, 0.75);
});
