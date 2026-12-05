// HOOK: day 47 cold open in the sky (chase → 06:00 → fall), title shatter, VHS rewind 47 → 1
import { E, clamp, lerp, ease, prog, key, noise, rng, mix, alpha, shade, linGrad, radGrad, glow, text, FONTS, rr } from '/engine/core.js';
import { def } from './lib/_tpl.js';
import * as K from './lib/_kit.js';
import { PAL, AB, camOf, L } from './lib/_kit.js';
import { drawPerson, bigHead, POSES, runPose, poseAt, alive } from './lib/_rig.js';
import { exprAt, valAt, bgPreset } from './01_common.js';

// sky world. P.mode: chase | fall | shrink. Hero/enemy positions in world px (camera default centre 960,540)
export function skyWorld(g, t, P, cam) {
  const T = P.globalT, mode = P.mode || 'chase', fall = mode !== 'chase';
  const dawn = clamp(valAt(T, P.dawn, 0.3));
  K.sky(g, [mix('#140f36', '#1d1846', dawn), mix('#3d2a6e', '#5b3f8f', dawn), mix('#a35a8a', '#c9708e', dawn), mix('#e0866a', '#ffb27a', dawn)]);
  const vx = fall ? -60 : (P.vx ?? -1300), vy = fall ? (P.vy ?? -1500) : 0;
  L(g, cam, 0.05, (g) => { K.stars(g, T, 80, 5, 0.5 * (1 - dawn), [-400, -500, 2800, 700]); glow(g, 1400, 1150, 900, '#ffb27a', 0.5 + dawn * 0.3); K.lensFlare(g, 1400, 1000, '#ffd0a0', 0.25); });
  L(g, cam, 0.15, (g) => K.cloudField(g, T, { seed: 2, n: 8, y0: 760, y1: 1100, w0: 500, w1: 900, vx: vx * 0.12, vy: vy * 0.12, col: '#9a7ab8', colLo: '#4a3a7a', span: 3600 }));
  L(g, cam, 0.4, (g) => K.cloudField(g, T, { seed: 3, n: 8, y0: 500, y1: 1200, w0: 300, w1: 600, vx: vx * 0.4, vy: vy * 0.4, col: '#c49ad0', colLo: '#6a4a8a', span: 3400 }));
  // characters
  L(g, cam, 1, (g) => {
    if (P.enemy) {
      const ex = valAt(T, P.ex, 1420) + noise(T * 0.7, 3) * 30, ey = valAt(T, P.ey, 440) + Math.sin(T * 1.6) * 14;
      const ep = P.enemyPose ? POSES[P.enemyPose] : { ...POSES.fly, neck: -30, head: -10 };
      drawPerson(g, { who: 'hunter', x: ex, y: ey, s: P.es ?? 0.95, air: true, facing: P.ef ?? 1, view: 'side', pose: ep, t: T, light: [0.7, 0.5], rim: '#ff7a8a', rimW: 3 });
      g.save(); g.globalCompositeOperation = 'lighter'; glow(g, ex, ey - 10, 120, AB.hunter, 0.25); g.restore();
    }
    if (P.hero !== false) {
      const hx = valAt(T, P.hx, 640) + noise(T * 0.6, 1) * 20, hy = valAt(T, P.hy, 540) + Math.sin(T * 1.9) * 12;
      const hs = valAt(T, P.hs, 1.5);
      let pose;
      if (!fall) pose = { ...POSES.fly, hF: [6 + Math.sin(T * 9) * 4, 22], hB: [-6 - Math.sin(T * 9) * 4, 14], neck: -40 + noise(T, 2) * 6 };
      else pose = { ...POSES.fall, sB: [150 + Math.sin(T * 7) * 14, 40], sF: [120 + Math.sin(T * 6 + 1) * 18, 50], hB: [30 + Math.sin(T * 5) * 12, 70], hF: [-10 + Math.sin(T * 5.5) * 10, 40], rot: (P.spin ? T * P.spin * 57 : -10) };
      const flyGlow = !fall && P.flyGlow !== false;
      if (flyGlow) { g.save(); g.globalCompositeOperation = 'lighter'; glow(g, hx, hy, 200 * hs, AB.fly, 0.35); g.restore(); }
      if (hs > 0.02) drawPerson(g, { who: 'hero', x: hx, y: hy, s: hs, air: true, facing: 1, view: 'side', pose, expr: exprAt(T, P.expr, fall ? 'scream' : 'determined'), t: T, light: [0.8, 0.6], rim: '#ffd9a8', rimW: 3 * hs, bandOn: 1 });
      if (hs <= 0.06) { glow(g, hx, hy, 30, AB.shrink, 0.6); }
      // wind streaks around the hero
      if (!fall) K.hLines(g, T, { n: 14, a: 0.35, vx: -3200, y0: hy - 120 * hs, y1: hy + 120 * hs, len: [80, 260] });
    }
  });
  L(g, cam, 1.8, (g) => K.cloudField(g, T, { seed: 9, n: 3, y0: 900, y1: 1300, w0: 600, w1: 900, vx: vx * 1.6, vy: vy * 1.6, col: '#d6b6e0', colLo: '#8a6aa8', span: 4200 }));
  if (fall) K.hLines(g, T, { n: 30, a: 0.35, vx: 0, y0: 0, y1: 1080 }) ;
  if (fall) { g.save(); g.strokeStyle = 'rgba(255,255,255,.3)'; const r = rng(4); for (let i = 0; i < 30; i++) { const x = r() * 1920, y = ((r() * 1400 - T * 2600) % 1400 + 1400) % 1400 - 160, l = 80 + r() * 200; g.lineWidth = 1 + r() * 3; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + l); g.stroke(); } g.restore(); }
}
def('sky', (g, t, P) => { const cam = camOf(t, P); skyWorld(g, t, P, cam); if (P.altimeter) altimeter(g, P); });
function altimeter(g, P) { const T = P.globalT, a = P.altimeter; const k = clamp((T - a.t0) / (a.t1 - a.t0)); const m = lerp(a.from, a.to, k), s = lerp(a.sFrom ?? 25, a.sTo ?? 0, k);
  g.save(); g.fillStyle = 'rgba(14,10,34,.7)'; rr(g, 1440, 820, 420, 170, 20); g.fill(); g.strokeStyle = alpha(PAL.red, 0.6); g.lineWidth = 3; g.stroke();
  text(g, 'БИІКТІК', 1470, 856, { size: 22, align: 'left', weight: 900, color: alpha('#fff', 0.7), spacing: 3 }); text(g, `${Math.round(m).toLocaleString('ru-RU')} м`, 1830, 856, { size: 38, align: 'right', font: FONTS.mono, weight: 800, color: '#fff' });
  text(g, 'ЖЕРГЕ ДЕЙІН', 1470, 940, { size: 22, align: 'left', weight: 900, color: alpha('#fff', 0.7), spacing: 3 }); text(g, `${s.toFixed(1)} с`, 1830, 940, { size: 52, align: 'right', font: FONTS.mono, weight: 800, color: PAL.red }); g.restore(); }

// a close-up face in the sky (wind in the hair, clouds rushing)
def('skyFace', (g, t, P) => {
  const T = P.globalT, cam = camOf(t, P), fall = P.mode === 'fall';
  K.sky(g, fall ? ['#140f36', '#3d2a6e', '#a35a8a', '#f29a72'] : ['#1d1846', '#5b3f8f', '#c4708e', '#ffb27a']);
  L(g, cam, 0.4, (g) => { g.save(); g.filter = `blur(${8 * E.PX}px)`; K.cloudField(g, T, { seed: 6, n: 8, vx: fall ? 0 : -1600, vy: fall ? -2600 : 0, y0: 200, y1: 1200, col: '#c49ad0', colLo: '#6a4a8a' }); g.restore(); });
  K.hLines(g, T, fall ? { n: 0 } : { n: 26, a: 0.3, vx: -3600 });
  if (fall) { g.save(); g.strokeStyle = 'rgba(255,255,255,.35)'; const r = rng(7); for (let i = 0; i < 26; i++) { const x = r() * 1920, y = ((r() * 1400 - T * 3200) % 1400 + 1400) % 1400 - 160; g.lineWidth = 2 + r() * 3; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 200); g.stroke(); } g.restore(); }
  L(g, cam, 1, (g) => bigHead(g, P.x ?? 960, (P.y ?? 600) + Math.sin(T * 9) * (fall ? 10 : 3), P.r ?? 320, { who: P.who || 'hero', view: P.view || '34', facing: P.facing ?? 1, expr: exprAt(T, P.expr, 'determined'), t: T, tilt: valAt(T, P.tilt, 0) + noise(T * 3, 1) * (fall ? 8 : 2), light: [0.8, 0.5], look: P.look || [0.6, 0], rim: P.rim ?? '#ffd9a8', reveal: P.reveal, talk: 0 }));
});

// ---------- TITLE: frame shatters → title → VHS rewind 47 → 1 ----------
def('title', (g, t, P) => {
  const T = P.globalT, t0 = P.shot.start, sh = P.shatterAt ?? t0 + 0.05, rew = P.rewindAt ?? t0 + 2.4;
  if (T < rew) {
    // the frozen fall frame behind, then shattered
    const cam = { cx: 960, cy: 540, z: 1.12, r: 0.03 };
    skyWorld(g, 0, { ...P, mode: 'fall', globalT: sh, hx: 960, hy: 560, hs: 1.3, expr: 'scream', enemy: false }, cam);
    const k = clamp((T - sh) / 0.7); if (k > 0) K.shatterFrame(g, k, 11);
    if (T > sh + 0.25) {
      g.save(); g.setTransform(E.PX, 0, 0, E.PX, 0, 0);
      glow(g, 960, 540, 800, PAL.gold, 0.12);
      K.kText(g, 'ЕГЕР КҮН САЙЫН', 960, 400, T, { t0: sh + 0.3, size: 104, mode: 'drop', color: '#fff', stagger: 0.07 });
      K.kText(g, 'ЖАҢА ҚАБІЛЕТКЕ', 960, 530, T, { t0: sh + 0.5, size: 128, mode: 'slam', color: PAL.gold, stagger: 0.07 });
      K.kText(g, 'ИЕ БОЛСАҢ ШЕ?', 960, 660, T, { t0: sh + 0.75, size: 104, mode: 'drop', color: '#fff', stagger: 0.07 });
      g.restore();
    }
  } else {
    // VHS rewind: counter spins backwards 47 → 1, past days flicker by in reverse
    const k = clamp((T - rew) / (P.rewindDur ?? 1.6)), n = Math.max(1, Math.round(lerp(47, 1, ease.inOut(k))));
    const r = rng(n * 13); K.sky(g, [mix('#2a0a1e', '#1d1846', k), mix('#5a1a3a', '#2c2552', k), '#0b0718']);
    g.save(); g.setTransform(E.PX, 0, 0, E.PX, 0, 0);
    const cols = Object.values(AB); for (let i = 0; i < 5; i++) { g.fillStyle = alpha(cols[(n + i) % cols.length], 0.18); g.fillRect(r() * 1920 - 200, r() * 1080 - 100, 300 + r() * 500, 80 + r() * 300); }
    drawPerson(g, { who: 'hero', x: 600 + r() * 700, y: 1000, s: 1.4, view: ['side', '34', 'front'][n % 3], facing: n % 2 ? 1 : -1, pose: Object.values(POSES)[n % 20], expr: 'shock', t: T, alpha: 0.35 });
    text(g, String(n), 960, 520, { size: 420, font: FONTS.mono, weight: 800, color: '#fff' });
    text(g, '/100', 960, 760, { size: 70, font: FONTS.mono, weight: 800, color: alpha('#fff', 0.6) });
    text(g, '◀◀ REW', 80, 980, { size: 46, align: 'left', font: FONTS.mono, weight: 800, color: '#fff' });
    text(g, `КҮН ${String(n).padStart(2, '0')}`, 1840, 980, { size: 46, align: 'right', font: FONTS.mono, weight: 800, color: '#fff' });
    g.restore(); K.vhs(g, T, 1);
  }
});
