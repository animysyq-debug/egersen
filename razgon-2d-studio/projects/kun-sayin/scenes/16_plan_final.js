// PLAN (detective board, day 55 hearing) + FINALE (day 63 factory) + DAY 100 / CTA / teaser
import { E, clamp, lerp, ease, prog, key, noise, rng, mix, alpha, shade, linGrad, radGrad, glow, text, FONTS, rr } from '/engine/core.js';
import { def } from './lib/_tpl.js';
import * as K from './lib/_kit.js';
import { PAL, AB, camOf, L } from './lib/_kit.js';
import { drawPerson, bigHead, POSES, EXTRAS } from './lib/_rig.js';
import { exprAt, valAt, bgPreset, icon, bandScreen, bigArm } from './01_common.js';
import { SETS, drawActors } from './02_actors.js';
import { dotMap } from './13_day4_7.js';

// ---------- detective board: pinned cards, red string ----------
const PINS = { // id: [x, y, kind, label, col]
  hunter: [960, 420, 'hunter', 'ЖИНАҚШЫ · 40+', AB.hunter], mind: [420, 260, 'mind', 'ОЙ ОҚУ = МИДЫҢ 20%', AB.mind], speed: [1500, 260, 'speed', '70 000 ККАЛ', AB.speed],
  strength: [380, 700, 'strength', 'СҮЙЕК СЫНАДЫ', AB.strength], time: [1540, 700, 'time', 'ТҰНШЫҒУ', AB.time], heart: [960, 830, 'hear', 'ЖҮРЕГІ ШАРШАҒАН', AB.hear], clock: [700, 520, 'time', '06:00 — ӘЛСІЗ', '#ffffff'], plan: [1250, 540, 'plan', 'БӘРІН БІРДЕН!', PAL.gold],
};
def('board', (g, t, P) => {
  const T = P.globalT, cam = camOf(t, P);
  K.fill(g, '#100a08');
  L(g, cam, 1, (g) => {
    g.fillStyle = linGrad(g, 0, 0, 0, 1080, ['#7a5a3a', '#5a3e26']); g.fillRect(80, 60, 1760, 960); const r = rng(2); g.fillStyle = alpha('#2a1a0e', 0.25); for (let i = 0; i < 900; i++) g.fillRect(80 + r() * 1760, 60 + r() * 960, 3, 3);
    g.strokeStyle = '#3a2614'; g.lineWidth = 26; g.strokeRect(80, 60, 1760, 960);
    glow(g, 960, 200, 900, '#ffd28a', 0.25);
    const shown = P.pins || Object.keys(PINS);
    shown.forEach((id, i) => { const [x, y, kind, lab, col] = PINS[id], at = (P.pinAt ?? P.shot.start) + i * (P.pinStep ?? 0.18), k = ease.outBack(clamp((T - at) / 0.3)); if (k <= 0) return;
      g.save(); g.translate(x, y); g.rotate((r() - 0.5) * 0.12); g.scale(k, k);
      g.fillStyle = alpha('#000', 0.35); g.fillRect(-150, -96, 310, 210); g.fillStyle = kind === 'hunter' ? '#1a0e14' : '#f2ead8'; g.fillRect(-160, -106, 310, 200);
      if (kind === 'hunter') { drawPerson(g, { who: 'hunter', x: 0, y: 90, s: 0.42, view: 'front', pose: POSES.hunterStand, t: T, reveal: true, rim: '#ff2b3b' }); }
      else if (kind === 'plan') { text(g, '!', 0, -10, { size: 120, weight: 900, color: PAL.red }); }
      else icon(g, kind, 0, -20, 0.8, col === '#ffffff' ? '#222' : shade(col, -0.25));
      text(g, lab, 0, 70, { size: 24, weight: 900, color: kind === 'hunter' ? '#ff6a6a' : '#2a1a10' });
      g.fillStyle = '#d0202a'; g.beginPath(); g.arc(0, -96, 12, 0, Math.PI * 2); g.fill(); g.restore(); });
    // red strings from the hunter to the others
    for (const [a, b, at] of (P.strings || [])) { const A = PINS[a], B = PINS[b], k = clamp((T - at) / 0.4); if (k <= 0) continue; g.strokeStyle = '#d0202a'; g.lineWidth = 4; g.beginPath(); g.moveTo(A[0], A[1] - 96); g.lineTo(lerp(A[0], B[0], k), lerp(A[1] - 96, B[1] - 96, k)); g.stroke(); }
  });
  if (P.hero) { L(g, cam, 1.4, (g) => { g.save(); g.filter = `blur(${4 * E.PX}px)`; drawPerson(g, { who: 'hero', x: 300, y: 1300, s: 2.6, view: 'back', pose: POSES.think, expr: 'think', t: T, rim: '#ffd28a' }); g.restore(); }); }
  K.vignette(g, 0.6);
});
// 40 vs 1 split
def('versus', (g, t, P) => {
  const T = P.globalT, cam = camOf(t, P), t0 = P.shot.start;
  K.sky(g, ['#0a0612', '#140a1e', '#1e0e28']);
  L(g, cam, 1, (g) => {
    g.fillStyle = alpha('#3a0a18', 0.6); g.fillRect(0, 0, 960, 1080); g.fillStyle = alpha('#2a1a0a', 0.5); g.fillRect(960, 0, 960, 1080);
    drawPerson(g, { who: 'hunter', x: 480, y: 980, s: 1.6, view: '34', facing: 1, pose: POSES.hunterPower, t: T, rim: '#ff2b3b', reveal: true });
    const cols = Object.values(AB); for (let i = 0; i < 40; i++) { const a = T * 0.8 + i / 40 * Math.PI * 2, x = 480 + Math.cos(a) * 380, y = 560 + Math.sin(a) * 120; g.save(); g.globalCompositeOperation = 'lighter'; glow(g, x, y, 30, cols[i % cols.length], 0.7); g.restore(); }
    drawPerson(g, { who: 'hero', x: 1440, y: 980, s: 1.6, view: '34', facing: -1, pose: POSES.determined, expr: 'determined', t: T, rim: AB.hear });
    g.save(); g.globalCompositeOperation = 'lighter'; glow(g, 1440, 560, 60, AB.hear, 0.8); g.restore();
    K.kText(g, '40', 480, 200, T, { t0: t0 + 0.2, size: 200, color: '#ff2b3b', mode: 'slam' }); K.kText(g, '1', 1440, 200, T, { t0: t0 + 0.6, size: 200, color: PAL.gold, mode: 'slam' });
    text(g, 'VS', 960, 540, { size: 90, weight: 900, color: '#fff' }); g.fillStyle = '#fff'; g.fillRect(956, 0, 8, 440); g.fillRect(956, 640, 8, 440);
  });
});
// three learned prices: mini-cards slam in a row
def('recap3', (g, t, P) => {
  const T = P.globalT, cam = camOf(t, P), t0 = P.shot.start;
  K.sky(g, ['#0a0818', '#141030', '#1e1848']);
  L(g, cam, 1, (g) => { (P.cards || []).forEach(([day, name, cost, col], i) => { K.abilityCard(g, T, { day, name, cost, danger: 0.8, col, t0: t0 + 0.15 + i * (P.step ?? 0.35), x: 360 + i * 600, y: 540, scale: 0.68 }); }); });
  K.dust(g, T, { n: 40, a: 0.25 });
});
// ---------- DAY 55: hearing — rings over the city, ECG ----------
def('hear', (g, t, P) => {
  const T = P.globalT, cam = camOf(t, P), irr = P.irregular;
  K.sky(g, ['#040814', '#0a1630', '#142a50']);
  L(g, cam, 0.3, (g) => K.skyline(g, -600, 900, 3400, { seed: 23, col: '#0e1a34', hMin: 120, hMax: 520, lit: 0.25, win: '#5ad1ff', T }));
  // heartbeat-driven rings
  const bpm = irr ? 1 : 1.2, beatT = (T * bpm) % 1, jitter = irr ? noise(Math.floor(T * bpm), 4) * 0.3 : 0;
  L(g, cam, 0.6, (g) => { for (let i = 0; i < 5; i++) { const k = ((T * bpm + i / 5 + jitter) % 1); g.strokeStyle = alpha(AB.hear, 0.6 * (1 - k)); g.lineWidth = 4; g.beginPath(); g.ellipse(P.src?.[0] ?? 1300, P.src?.[1] ?? 600, 60 + k * 1100, (60 + k * 1100) * 0.35, 0, 0, Math.PI * 2); g.stroke(); } glow(g, P.src?.[0] ?? 1300, P.src?.[1] ?? 600, 120 * (1 + (beatT < 0.1 ? 0.6 : 0)), '#ff2b3b', 0.6); });
  if (P.hero) L(g, cam, 1, (g) => drawPerson(g, { who: 'hero', x: 420, y: 1000, s: 1.6, view: '34', facing: 1, pose: POSES.feel, expr: exprAt(T, P.expr, 'think'), t: T, rim: AB.hear }));
  if (P.ecg) { g.save(); g.setTransform(E.PX, 0, 0, E.PX, 0, 0); g.fillStyle = 'rgba(4,8,20,.7)'; rr(g, 160, 760, 1600, 220, 20); g.fill(); g.strokeStyle = irr ? '#ff4a5a' : '#5aff9a'; g.lineWidth = 5; g.beginPath();
    for (let x = 0; x <= 1560; x += 4) { const tt = T - (1560 - x) / 500, ph = (tt * bpm + (irr ? noise(Math.floor(tt * bpm), 7) * 0.4 : 0)) % 1; let y = 0; if (ph < 0.08) y = -Math.sin(ph / 0.08 * Math.PI) * (irr ? 40 + 60 * Math.abs(noise(Math.floor(tt), 2)) : 90); else if (ph < 0.12) y = 30 * Math.sin((ph - 0.08) / 0.04 * Math.PI); y += irr ? noise(tt * 9, 3) * 8 : 0; x === 0 ? g.moveTo(180 + x, 880 + y) : g.lineTo(180 + x, 880 + y); } g.stroke();
    text(g, irr ? 'АРИТМИЯ' : 'ЖҮРЕК', 1720, 800, { size: 30, font: FONTS.mono, weight: 800, color: irr ? '#ff4a5a' : '#5aff9a', align: 'right' }); g.restore(); }
  K.vignette(g, 0.6);
});
// ---------- FINALE: factory interior, night ----------
SETS.factory = {
  ctx: () => ({ light: [0, -1], rim: '#ff8a6a' }),
  bg(g, T, cam, P) { L(g, cam, 0.9, (g) => {
    g.fillStyle = linGrad(g, 0, -300, 0, 1000, ['#120c18', '#2a1a2a']); g.fillRect(-1000, -400, 4000, 1500);
    for (let x = -800; x < 2800; x += 360) { g.fillStyle = '#1a1220'; g.fillRect(x, -200, 40, 1100); for (let y = -100; y < 900; y += 160) { g.strokeStyle = '#1a1220'; g.lineWidth = 10; g.beginPath(); g.moveTo(x + 40, y); g.lineTo(x + 360, y + 160); g.stroke(); } }
    for (let x = -600; x < 2600; x += 520) { g.fillStyle = alpha('#9fb4ff', 0.15); g.beginPath(); g.moveTo(x, -100); g.lineTo(x + 140, -100); g.lineTo(x + 300, 900); g.lineTo(x - 160, 900); g.closePath(); g.fill(); }
    g.fillStyle = '#1a121e'; g.fillRect(-1000, 880, 4000, 400); g.fillStyle = alpha('#ff8a6a', 0.06); g.fillRect(-1000, 880, 4000, 6);
  }); },
  mid(g, T, P) { if (P.crates !== false) { for (const [x, w, h] of [[200, 260, 220], [1580, 300, 300], [1720, 200, 160]]) { g.fillStyle = '#3a2a30'; g.fillRect(x, 905 - h, w, h); g.strokeStyle = '#2a1a20'; g.lineWidth = 6; g.strokeRect(x, 905 - h, w, h); g.beginPath(); g.moveTo(x, 905 - h); g.lineTo(x + w, 905); g.stroke(); } } },
  front(g, T, P, ctx, res) {
    // hunter overload: coloured power in turn, then all at once
    if (P.power && res) { const hi = (P.actors || []).findIndex(a => a.who === 'hunter'); const h = res[hi]; if (h) { const cols = P.power.map(([at, col]) => T >= at ? col : null).filter(Boolean); cols.forEach((c, i) => { g.save(); g.globalCompositeOperation = 'lighter'; glow(g, h.chest[0], h.chest[1], 260 + i * 80 + Math.sin(T * 20 + i) * 30, c, 0.35); g.restore(); }); if (P.overload != null && T > P.overload) { const k = clamp((T - P.overload) / 2.5); K.cracks(g, h.chest[0], h.chest[1], k, { seed: 5, n: 14, len: 520, col: alpha('#ffffff', 0.9), w: 6 }); g.save(); g.globalCompositeOperation = 'lighter'; glow(g, h.chest[0], h.chest[1], 600 * k, '#ffffff', 0.6 * k); g.restore(); } } }
    if (P.orbsOut != null) { const k = clamp((T - P.orbsOut) / 2.0), cols = Object.values(AB); for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2, d = ease.out(k) * (300 + (i % 7) * 140); g.save(); g.globalCompositeOperation = 'lighter'; glow(g, (P.ox ?? 1200) + Math.cos(a) * d, (P.oy ?? 600) + Math.sin(a) * d * 0.6 - k * 300, 40, cols[i % cols.length], 0.8 * (1 - k * 0.5)); g.restore(); } }
  },
  fg(g, T, cam, P) { K.dust(g, T, { n: 40, col: '#ffd0b0', a: 0.25 }); if (P.sensor) sensorHUD(g, T, P); },
};
// hunter's POV sensor: scanning for abilities, the hero reads 0
function sensorHUD(g, T, P) { g.save(); g.setTransform(E.PX, 0, 0, E.PX, 0, 0); K.tint(g, '#ff0020', 0.18, 'multiply'); K.tint(g, '#ff2b3b', 0.08, 'screen');
  const sx = (T * 700) % 2200 - 140; g.fillStyle = alpha('#ff2b3b', 0.25); g.fillRect(sx, 0, 40, 1080);
  g.strokeStyle = '#ff2b3b'; g.lineWidth = 3; const [tx, ty] = P.target || [960, 600]; rr(g, tx - 140, ty - 340, 280, 420, 10); g.stroke(); text(g, 'ҚАБІЛЕТ: 0', tx, ty - 370, { size: 30, font: FONTS.mono, weight: 800, color: '#ff6a6a' }); text(g, 'СИГНАЛ ЖОҚ', tx, ty + 120, { size: 26, font: FONTS.mono, weight: 800, color: alpha('#ff6a6a', 0.5 + 0.5 * Math.sin(T * 10)) });
  text(g, 'СЕНСОР · ІЗДЕУ...', 120, 120, { size: 34, font: FONTS.mono, weight: 800, color: '#ff4a5a', align: 'left' }); g.restore(); }
// callback slam over the hunter's overload (white-hot)
def('overload', (g, t, P) => {
  const T = P.globalT, cam = camOf(t, P), k = valAt(T, P.k, 0.5);
  K.sky(g, [mix('#1a0a14', '#ffffff', k * 0.6), mix('#3a0a1e', '#ffe0c0', k * 0.5), '#0a0408']);
  L(g, cam, 1, (g) => {
    const cols = Object.values(AB); for (let i = 0; i < 40; i++) { const a = T * (1 + k * 4) + i / 40 * Math.PI * 2, R = 520 - k * 380; g.save(); g.globalCompositeOperation = 'lighter'; glow(g, 960 + Math.cos(a) * R, 560 + Math.sin(a) * R * 0.4, 40, cols[i % cols.length], 0.8); g.restore(); }
    bigHead(g, 960, 620, 320, { who: 'hunter', reveal: true, view: 'front', expr: exprAt(T, P.expr, 'pain'), t: T, tilt: noise(T * 20, 2) * 8 * k, light: [0, -1], rim: '#ffffff' });
    K.cracks(g, 960, 560, k, { seed: 9, n: 12, len: 600, col: alpha('#ffffff', 0.9), w: 5 });
  });
  if (k > 0.4) K.chroma(g, 4 + 10 * k); K.tint(g, '#ffffff', k * 0.25, 'screen');
  if (P.word) { g.save(); g.setTransform(E.PX, 0, 0, E.PX, 0, 0); g.fillStyle = 'rgba(10,4,12,.55)'; g.fillRect(0, 880, 1920, 170); K.kText(g, P.word, 960, P.wy ?? 965, T, { t0: P.shot.start + 0.05, size: Math.min(P.wsize ?? 90, 96), color: P.wcol || '#fff', mode: 'slam' }); g.restore(); }
});
// ---------- DAY 100: gold dawn window ----------
def('choose', (g, t, P) => { // carousel of ability cards orbiting the hero; a question mark on the band
  const T = P.globalT, cam = camOf(t, P), t0 = P.shot.start;
  K.sky(g, ['#2a1a10', '#6a4020', '#e0a050']);
  L(g, cam, 0.4, (g) => { glow(g, 960, 900, 1100, '#ffd27a', 0.5); K.dust(g, T, { n: 60, col: '#ffe0a0', a: 0.4 }); });
  const cards = [['КӨРІНБЕУ', AB.invis], ['КҮШ', AB.strength], ['ЖЫЛДАМДЫҚ', AB.speed], ['ОЙ ОҚУ', AB.mind], ['ТЕЛЕПОРТ', AB.tele], ['УАҚЫТ', AB.time], ['КІШІРЕЮ', AB.shrink], ['ЕСТУ', AB.hear], ['ҰШУ', AB.fly]];
  L(g, cam, 1, (g) => {
    const items = cards.map(([n, c], i) => { const a = T * 0.5 + i / cards.length * Math.PI * 2; return { n, c, x: 960 + Math.cos(a) * 720, y: 520 + Math.sin(a) * 160, z: Math.sin(a) }; }).sort((a, b) => a.z - b.z);
    const draw = (it) => { const s = 0.75 + it.z * 0.25; g.save(); g.translate(it.x, it.y); g.scale(s, s); g.globalAlpha = 0.55 + 0.45 * (it.z + 1) / 2; g.fillStyle = 'rgba(14,10,34,.92)'; rr(g, -150, -90, 300, 180, 18); g.fill(); g.strokeStyle = it.c; g.lineWidth = 4; g.stroke(); text(g, it.n, 0, 0, { size: it.n.length > 8 ? 30 : 38, weight: 900, color: it.c }); g.restore(); };
    items.filter(i => i.z < 0).forEach(draw);
    drawPerson(g, { who: 'hero', x: 960, y: 1000, s: 1.7, view: 'front', pose: POSES[P.pose || 'think'], expr: exprAt(T, P.expr, 'think'), t: T, rim: '#ffd27a', bandColor: PAL.gold, bandOn: 1 });
    items.filter(i => i.z >= 0).forEach(draw);
  });
  if (P.q) K.kText(g, P.q, 960, 140, T, { t0: t0 + 0.2, size: 80, color: '#fff', hi: P.hi, hiColor: PAL.gold, mode: 'rise' });
});
// CTA: a comment box being typed + subscribe button pressed
def('cta', (g, t, P) => {
  const T = P.globalT, cam = camOf(t, P), t0 = P.shot.start;
  K.sky(g, ['#0a0818', '#141030', '#1e1848']);
  L(g, cam, 0.5, (g) => K.dust(g, T, { n: 50, col: PAL.gold, a: 0.3 }));
  L(g, cam, 1, (g) => {
    if (P.mode === 'comment') { const k = ease.outBack(clamp((T - t0 - 0.1) / 0.4)); g.save(); g.translate(960, 560); g.scale(k, k); g.fillStyle = '#1a1630'; rr(g, -640, -170, 1280, 340, 30); g.fill(); g.strokeStyle = alpha('#fff', 0.2); g.lineWidth = 3; g.stroke();
      g.fillStyle = CAST_HERO_COL; g.beginPath(); g.arc(-540, -70, 50, 0, Math.PI * 2); g.fill(); text(g, 'СЕН', -540, -70, { size: 26, weight: 900, color: '#fff' });
      const msg = P.msg || 'Мен ... таңдар едім, себебі ...', n = Math.floor(clamp((T - t0 - 0.5) / 2.2) * msg.length); text(g, msg.slice(0, n) + (Math.floor(T * 2) % 2 ? '|' : ''), -460, -70, { size: 50, weight: 800, color: '#fff', align: 'left' });
      g.fillStyle = PAL.gold; rr(g, 330, 60, 280, 80, 40); g.fill(); text(g, 'ЖІБЕРУ', 470, 100, { size: 36, weight: 900, color: '#120c22' }); g.restore(); }
    else if (P.mode === 'sub') { const press = P.pressAt ?? t0 + 1.2, done = T > press, s = T > press && T < press + 0.15 ? 0.92 : 1; g.save(); g.translate(960, 560); g.scale(s, s); g.fillStyle = done ? '#3a3650' : '#e8232a'; rr(g, -360, -90, 720, 180, 90); g.fill(); text(g, done ? '✓ ЖАЗЫЛДЫҢ' : 'ЖАЗЫЛУ', 0, 0, { size: 70, weight: 900, color: '#fff' }); g.restore();
      if (done) { K.shards(g, T, { x: 960, y: 560, t0: press, n: 40, col: PAL.gold, speed: 900, grav: 600 }); }
      // the cursor/hand
      const hx = lerp(1500, 1000, ease.inOut(clamp((T - t0) / (press - t0)))), hy = lerp(900, 600, ease.inOut(clamp((T - t0) / (press - t0)))); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(hx, hy); g.lineTo(hx + 30, hy + 80); g.lineTo(hx + 44, hy + 50); g.lineTo(hx + 76, hy + 70); g.lineTo(hx + 84, hy + 56); g.lineTo(hx + 52, hy + 38); g.lineTo(hx + 80, hy + 26); g.closePath(); g.fill(); g.strokeStyle = '#120c22'; g.lineWidth = 3; g.stroke(); }
  });
});
const CAST_HERO_COL = '#ef8a2c';
// teaser: 1/24 — abilities change every hour
def('teaser', (g, t, P) => {
  const T = P.globalT, cam = camOf(t, P), t0 = P.shot.start;
  K.fill(g, '#000');
  L(g, cam, 1, (g) => {
    const k = clamp((T - t0) / 3); // clock face spinning faster and faster
    g.strokeStyle = alpha('#fff', 0.5); g.lineWidth = 4; g.beginPath(); g.arc(960, 470, 300, 0, Math.PI * 2); g.stroke();
    for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2 - Math.PI / 2; g.fillStyle = Object.values(AB)[i % 13]; g.beginPath(); g.arc(960 + Math.cos(a) * 270, 470 + Math.sin(a) * 270, 10, 0, Math.PI * 2); g.fill(); }
    const ang = (T - t0) * (2 + k * 14); g.strokeStyle = '#fff'; g.lineWidth = 10; g.lineCap = 'round'; g.beginPath(); g.moveTo(960, 470); g.lineTo(960 + Math.cos(ang - Math.PI / 2) * 240, 470 + Math.sin(ang - Math.PI / 2) * 240); g.stroke();
    if (P.n) K.kText(g, P.n, 960, 900, T, { t0: P.nAt ?? t0 + 0.5, size: 160, font: FONTS.mono, color: '#fff', mode: 'slam' });
    if (P.sub) K.kText(g, P.sub, 960, 1010, T, { t0: (P.nAt ?? t0 + 0.5) + 0.3, size: 44, color: PAL.gold, mode: 'rise' });
  });
  K.vignette(g, 0.6);
});
// recap carousel of all ability cards (finale)
def('recapAll', (g, t, P) => {
  const T = P.globalT, cam = camOf(t, P), t0 = P.shot.start, list = P.cards || [];
  K.sky(g, ['#0a0818', '#141030', '#1e1848']);
  L(g, cam, 1, (g) => { const step = P.step ?? 0.25; const i = Math.min(list.length - 1, Math.floor((T - t0) / step)); const [day, name, cost, col] = list[Math.max(0, i)]; K.dust(g, T, { n: 40, col, a: 0.3 }); glow(g, 960, 540, 700, col, 0.25); K.abilityCard(g, T, { day, name, cost, danger: 0.8, col, t0: t0 + Math.max(0, i) * step - 0.7, x: 960, y: 540, scale: 1 }); });
  if (((T - P.shot.start) / (P.step ?? 0.25)) % 1 < 0.15) K.glitch(g, T, 0.4, 5);
});
