// _rig.js — the cast of «Күн сайын қабілет»: flat-vector humans, soft gradient shading, rim light.
// Model-sheet law: proportions in HEAD UNITS (HU). 1 HU = 56 px at s = 1. «Сен» is 6.8 HU tall, «Жинақшы» 7.6 HU.
// Pose angles are degrees in the body frame: 0 = straight down, +90 = forward (facing side), 180 = straight up.
import { clamp, lerp, mix, alpha, shade, linGrad, radGrad, glow, noise, rgb, css } from '/engine/core.js';

export const HU = 56;
const D2R = Math.PI / 180;
const dir = (a) => [Math.sin(a * D2R), Math.cos(a * D2R)];
const add = (p, v, k) => [p[0] + v[0] * k, p[1] + v[1] * k];

// ---------------- CAST (model sheet colour codes) ----------------
export const CAST = {
  hero: {
    name: 'Сен', height: 6.8,
    skin: '#d99467', skinLo: '#a85f45', blush: '#e07a62',
    hair: '#1c1730', hairHi: '#4a4280',
    top: '#ef8a2c', topHi: '#ffbe62', topLo: '#a9471c', string: '#fff0d8',
    pants: '#2e3566', pantsLo: '#1a1d40', shoe: '#f3eee8', sole: '#ef8a2c',
    band: '#141126', bandGlow: '#46f0ff', eye: '#3b2314', mouth: '#5a1f22',
  },
  hunter: {
    name: 'Жинақшы', height: 7.6,
    skin: '#aeb0c6', skinLo: '#6c6a88', hair: '#e6e2f0', hairHi: '#ffffff',
    coat: '#2b1730', coatHi: '#5a2f55', coatLo: '#120814', lining: '#b0152f',
    pants: '#16101e', pantsLo: '#0a0710', shoe: '#0d0a12', sole: '#2a2030',
    eyes: '#ff2b3b', crack: '#ff5a3a', glove: '#1d1622',
  },
};
CAST.extra = { ...CAST.hero, name: 'extra', skin: '#c08a6a', top: '#4b3f6e', topHi: '#6a5a90', topLo: '#2a2246', pants: '#2c2546', hair: '#2a2236', shoe: '#2a2436', sole: '#3a3446', string: '#4b3f6e' };
export const EXTRAS = [ // background people: muted palettes, never the hero orange
  { top: '#4b3f6e', pants: '#2c2546', skin: '#c08a6a', hair: '#2a2236' }, { top: '#2f5a6e', pants: '#25304a', skin: '#e0a882', hair: '#4a2a1a' },
  { top: '#6e3f56', pants: '#2a2440', skin: '#a8705a', hair: '#151020' }, { top: '#3f6e4b', pants: '#30304a', skin: '#d8a07a', hair: '#3a2a20' },
  { top: '#5a5a7a', pants: '#22223a', skin: '#b88068', hair: '#c8c0b0' }, { top: '#7a5a3a', pants: '#2a2638', skin: '#e8b890', hair: '#2a1a12' },
].map(c => ({ ...c, string: c.top, sole: '#3a3446', shoe: '#2a2436' }));

// ---------------- POSES ----------------
// sB/sF = [shoulder, elbow] back(far)/front(near) arm; hB/hF = [hip, knee]; fB/fF = ankle; y = pelvis drop (HU); rot = whole body
const P = (o) => ({ lean: 0, spine: 0, neck: 0, head: 0, sB: [-8, 14], sF: [6, 12], hB: [-4, 2], hF: [5, 3], fB: 0, fF: 0, handB: 'relax', handF: 'relax', y: 0, rot: 0, ...o });
export const POSES = {
  stand: P({}),
  relaxed: P({ sB: [-4, 10], sF: [3, 8], hB: [-3, 1], hF: [4, 2] }),
  alert: P({ lean: -3, sB: [-22, 30], sF: [20, 34], hB: [-10, 4], hF: [10, 6], handB: 'open', handF: 'open' }),
  scared: P({ lean: -10, spine: -6, neck: 8, sB: [30, 100], sF: [40, 105], hB: [-14, 8], hF: [12, 10], y: 0.12, handB: 'open', handF: 'open' }),
  shock: P({ lean: -8, spine: -4, head: -6, sB: [-30, 40], sF: [-26, 44], hB: [-8, 2], hF: [8, 4], handB: 'open', handF: 'open' }),
  handsHead: P({ lean: -4, sB: [150, 120], sF: [155, 120], hB: [-6, 2], hF: [6, 3], handB: 'open', handF: 'open', head: 4 }),
  point: P({ sF: [88, 2], sB: [-10, 20], handF: 'point', hB: [-6, 2], hF: [7, 4] }),
  reach: P({ lean: 10, sF: [80, 6], sB: [50, 10], handF: 'open', handB: 'open', hB: [-12, 4], hF: [14, 6] }),
  think: P({ sF: [20, 140], sB: [10, 80], handF: 'fist', head: 8, neck: 4 }),
  determined: P({ lean: 4, sB: [-14, 30], sF: [10, 36], handB: 'fist', handF: 'fist', hB: [-10, 3], hF: [12, 4] }),
  ready: P({ lean: 12, sB: [-30, 70], sF: [30, 80], handB: 'fist', handF: 'fist', hB: [-24, 30], hF: [26, 34], y: 0.32 }),
  crouch: P({ lean: 26, spine: 10, sB: [20, 40], sF: [40, 50], hB: [40, 110], hF: [70, 120], fB: -20, fF: -10, y: 1.25 }),
  kneel: P({ lean: 6, spine: 8, neck: 10, sB: [6, 10], sF: [12, 14], hB: [-10, 95], hF: [85, 90], fB: 60, y: 1.25 }),
  kneelDown: P({ lean: 22, spine: 16, neck: 20, head: 10, sB: [14, 20], sF: [24, 18], hB: [-10, 95], hF: [85, 90], fB: 60, y: 1.25, handF: 'open', handB: 'open' }),
  lift: P({ lean: -4, spine: -6, sB: [40, 70], sF: [54, 60], handB: 'grip', handF: 'grip', hB: [-22, 24], hF: [24, 30], y: 0.28 }),
  liftUp: P({ lean: -10, spine: -10, neck: -8, head: -8, sB: [150, 20], sF: [160, 18], handB: 'grip', handF: 'grip', hB: [-18, 14], hF: [20, 18], y: 0.12 }),
  push: P({ lean: 22, sB: [80, 10], sF: [86, 6], handB: 'open', handF: 'open', hB: [-30, 6], hF: [24, 24], y: 0.2 }),
  fly: P({ rot: 82, lean: 0, neck: -40, head: -20, sF: [170, 4], sB: [-20, 10], handF: 'fist', handB: 'relax', hB: [-6, 12], hF: [4, 20], fB: 30, fF: 30 }),
  fall: P({ rot: -10, lean: -16, neck: -20, head: -10, sB: [150, 40], sF: [120, 50], hB: [30, 70], hF: [-10, 40], fB: 20, fF: 20, handB: 'open', handF: 'open' }),
  fallFlat: P({ rot: 80, neck: -30, head: -20, sB: [130, 30], sF: [60, 30], hB: [-20, 40], hF: [20, 50], handB: 'open', handF: 'open' }),
  lie: P({ rot: -90, neck: 0, sB: [10, 10], sF: [20, 30], hB: [-4, 6], hF: [8, 20] }),
  sitBed: P({ lean: 4, sB: [10, 30], sF: [20, 40], hB: [86, 88], hF: [90, 92], y: 1.55, handB: 'relax', handF: 'relax' }),
  sitFloor: P({ lean: 10, spine: 6, neck: 6, sB: [30, 70], sF: [40, 80], hB: [80, 20], hF: [86, 26], y: 2.55, handF: 'grip', handB: 'grip' }),
  stretch: P({ lean: -6, spine: -6, neck: -10, sB: [175, 20], sF: [170, 20], handB: 'open', handF: 'open' }),
  feel: P({ sF: [20, 110], sB: [-6, 20], handF: 'open', head: 8, neck: 6 }),
  grope: P({ lean: 4, sF: [82, 14], sB: [64, 24], handF: 'open', handB: 'open', hB: [-12, 4], hF: [14, 6], head: -6 }),
  eat: P({ lean: 8, spine: 6, sF: [40, 120], sB: [30, 90], handF: 'grip', handB: 'grip', hB: [80, 20], hF: [86, 26], y: 2.55 }),
  collapse: P({ rot: -84, lean: 0, neck: 10, sB: [100, 30], sF: [130, 40], hB: [10, 30], hF: [20, 60], handB: 'relax', handF: 'relax' }),
  burnt: P({ lean: -6, sF: [40, 120], sB: [20, 60], handF: 'open', hB: [-8, 2], hF: [8, 4] }),
  snap: P({ sF: [60, 80], sB: [-8, 16], handF: 'point', hB: [-6, 2], hF: [6, 3] }),
  step: P({ lean: 2, sB: [16, 10], sF: [-18, 14], hB: [-18, 6], hF: [20, 10] }),
  hunterStand: P({ lean: 0, sB: [-6, 10], sF: [4, 8], hB: [-3, 1], hF: [4, 2], handF: 'relax' }),
  hunterLift: P({ lean: -2, sF: [178, 2], sB: [-12, 20], handF: 'open', hB: [-8, 2], hF: [8, 2] }),
  hunterLaugh: P({ lean: -6, neck: -14, head: -10, sB: [-14, 30], sF: [10, 30], hB: [-4, 1], hF: [6, 2] }),
  hunterPower: P({ lean: -4, spine: -6, neck: -10, sB: [-60, 20], sF: [60, 20], handB: 'open', handF: 'open', hB: [-14, 2], hF: [14, 2] }),
  hunterKneel: P({ lean: 24, spine: 18, neck: 30, head: 12, sB: [0, 10], sF: [18, 10], hB: [-10, 95], hF: [85, 90], fB: 60, y: 1.25, handF: 'open', handB: 'open' }),
};
export function blendPose(a, b, k) {
  const o = {};
  for (const key in a) {
    const va = a[key], vb = b[key] ?? va;
    if (typeof va === 'number') o[key] = lerp(va, vb, k);
    else if (Array.isArray(va)) o[key] = va.map((v, i) => lerp(v, vb[i], k));
    else o[key] = k < 0.5 ? va : vb;
  }
  return o;
}
// keyed poses with anticipation-friendly smoothstep blends: [[t, 'stand'], [0.4, 'point']]
export function poseAt(t, keys, blend = 0.3) {
  const get = (p) => (typeof p === 'string' ? POSES[p] : p);
  let cur = get(keys[0][1]);
  for (let i = 1; i < keys.length; i++) {
    const [tk, pk, bl] = keys[i]; const b = bl ?? blend;
    if (t >= tk) { const k = clamp((t - tk) / b); const e = k * k * (3 - 2 * k); cur = blendPose(cur, get(pk), e); }
  }
  return cur;
}
// breathing / idle life on any pose (moving hold)
export function alive(p, t, amt = 1, seed = 1) {
  const b = Math.sin(t * 2.1 + seed) * amt;
  return { ...p, spine: p.spine + b * 1.2, neck: p.neck + noise(t * 0.5, seed) * 2.5 * amt, sF: [p.sF[0] + b * 1.6, p.sF[1] + noise(t * 0.4, seed + 3) * 3 * amt], sB: [p.sB[0] - b * 1.2, p.sB[1]], y: (p.y || 0) + b * 0.012 };
}
// run / walk cycle (phase in radians)
export function runPose(ph, o = {}) {
  const r = o.run ?? 1, s = Math.sin(ph), c = Math.cos(ph);
  return P({ lean: lerp(4, 16, r), neck: lerp(0, -8, r), sF: [-s * lerp(26, 60, r), lerp(14, 90, r) + c * 8], sB: [s * lerp(26, 60, r), lerp(14, 90, r) - c * 8],
    hF: [s * lerp(24, 48, r) + lerp(0, 14, r), lerp(6, 30, r) + Math.max(0, -c) * lerp(30, 86, r)], hB: [-s * lerp(24, 48, r) + lerp(0, 14, r), lerp(6, 30, r) + Math.max(0, c) * lerp(30, 86, r)],
    fF: s * 10, fB: -s * 10, y: lerp(0.02, 0.22, r) - Math.abs(c) * lerp(0.04, 0.16, r), handF: r > 0.5 ? 'fist' : 'relax', handB: r > 0.5 ? 'fist' : 'relax' });
}

// ---------------- EXPRESSIONS ----------------
// brow: raise (HU), tilt (+ = inner end down = angry), eye: openness, mouth: shape
export const EXPR = {
  neutral: { br: 0, bt: 0, eye: 1, mouth: 'line' },
  calm: { br: 0, bt: 0, eye: 0.85, mouth: 'smallSmile' },
  happy: { br: 0.04, bt: -0.1, eye: 0.85, mouth: 'smile' },
  joy: { br: 0.08, bt: -0.15, eye: 0.6, mouth: 'openSmile' },
  surprised: { br: 0.1, bt: -0.15, eye: 1.25, mouth: 'o' },
  shock: { br: 0.14, bt: -0.25, eye: 1.4, mouth: 'O' },
  scared: { br: 0.1, bt: -0.45, eye: 1.25, mouth: 'grimace' },
  determined: { br: -0.03, bt: 0.35, eye: 0.85, mouth: 'line' },
  angry: { br: -0.05, bt: 0.6, eye: 0.85, mouth: 'grit' },
  pain: { br: 0.02, bt: -0.5, eye: 0.35, mouth: 'grit' },
  tired: { br: -0.02, bt: -0.2, eye: 0.45, mouth: 'line' },
  sad: { br: 0.03, bt: -0.5, eye: 0.8, mouth: 'frown' },
  think: { br: 0.02, bt: 0.15, eye: 0.8, mouth: 'side' },
  sleep: { br: -0.01, bt: 0, eye: 0, mouth: 'line' },
  scream: { br: 0.12, bt: -0.4, eye: 1.3, mouth: 'scream' },
  sly: { br: -0.02, bt: 0.45, eye: 0.7, mouth: 'smirk' },
  laugh: { br: 0.0, bt: 0.3, eye: 0.55, mouth: 'openSmile' },
  awe: { br: 0.1, bt: -0.2, eye: 1.15, mouth: 'o' },
};

// ---------------- low-level shapes ----------------
function capsulePath(g, a, b, ra, rb) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 0.001, nx = -dy / L, ny = dx / L, an = Math.atan2(dy, dx);
  g.moveTo(a[0] + nx * ra, a[1] + ny * ra); g.lineTo(b[0] + nx * rb, b[1] + ny * rb);
  g.arc(b[0], b[1], rb, an + Math.PI / 2, an - Math.PI / 2, true);
  g.lineTo(a[0] - nx * ra, a[1] - ny * ra);
  g.arc(a[0], a[1], ra, an - Math.PI / 2, an + Math.PI / 2, true); g.closePath();
}
function smoothPath(g, pts, closed = true) {
  const n = pts.length; if (n < 3) return;
  const m = (i) => { const a = pts[(i + n) % n], b = pts[(i + 1 + n) % n]; return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; };
  if (closed) { const s = m(n - 1); g.moveTo(s[0], s[1]); for (let i = 0; i < n; i++) { const e = m(i); g.quadraticCurveTo(pts[i][0], pts[i][1], e[0], e[1]); } g.closePath(); }
  else { g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < n - 1; i++) { const e = m(i); g.quadraticCurveTo(pts[i][0], pts[i][1], e[0], e[1]); } g.lineTo(pts[n - 1][0], pts[n - 1][1]); }
}
// a part = drawFn(path builder); paint with rim (behind, shifted toward light) then shaded fill
function part(R, build, color, o = {}) {
  const g = R.g;
  g.beginPath(); build(g); g.fillStyle = R.shadeFill(color, o.far); g.fill();
}

// ---------------- the figure ----------------
// drawPerson(g, { who:'hero'|'hunter'|'extra', x, y (ground under feet, or pelvis if air:true), s, facing:1|-1, view:'side'|'34'|'front'|'back',
//   pose, expr, look:[x,y], blink, talk, light:[dx,dy] (toward the light), rim:'#color'|null, alpha, glowBody, hood:'up'|'down' })
function _drawPerson(g, o) {
  const who = o.who || 'hero', C = { ...CAST[who], ...(o.colors || {}) }, s = (o.s ?? 1) * HU * (who === 'hunter' ? 1.06 : 1), f = o.facing ?? 1, view = o.view || 'side';
  const pose = o.pose || POSES.stand, Lr = o.light || [-0.6, -0.8], ll = Math.hypot(Lr[0], Lr[1]) || 1, L = [Lr[0] / ll, Lr[1] / ll];
  const legLen = who === 'hunter' ? 3.6 : 3.17;
  const lens = who === 'hunter' ? { waist: 1.05, chest: 1.4, neck: 0.4, ua: 1.35, fa: 1.25, th: 1.8, sh: 1.75, foot: 0.78 } : { waist: 1.0, chest: 1.25, neck: 0.33, ua: 1.18, fa: 1.08, th: 1.55, sh: 1.5, foot: 0.7 };
  g.save(); g.globalAlpha *= o.alpha ?? 1;
  // pelvis position
  const px = o.x, py = o.air ? o.y : o.y - (legLen - (pose.y || 0)) * s;
  g.translate(px, py); g.rotate(((pose.rot || 0) * D2R) * f); g.scale(s * f, s);
  // light vector in local (scaled, flipped, rotated) space
  const rr = -(pose.rot || 0) * D2R * f; const Lx = L[0] * Math.cos(rr) - L[1] * Math.sin(rr), Ly = L[0] * Math.sin(rr) + L[1] * Math.cos(rr);
  const Ll = [Lx * f, Ly];
  const R = { g, L: Ll, rw: (o.rimW ?? 4.5) / s, rim: o.rim === undefined ? '#ffe2b8' : o.rim,
    shadeFill: (c, far) => { const c0 = far ? shade(c, -0.28) : c; const gr = g.createLinearGradient(Ll[0] * 3.5, Ll[1] * 3.5, -Ll[0] * 3.5, -Ll[1] * 3.5); gr.addColorStop(0, shade(c0, 0.1)); gr.addColorStop(0.45, c0); gr.addColorStop(1, shade(c0, -0.32)); return gr; } };
  // skeleton
  const wv = { side: 0.12, '34': 0.42, front: 0.72, back: 0.72 }[view] ?? 0.12;
  const upA = 180 - pose.lean, waist = add([0, 0], dir(upA), lens.waist), chA = upA - pose.spine, neckB = add(waist, dir(chA), lens.chest);
  const shY = add(neckB, dir(chA), -0.22);
  const near = view === 'front' || view === 'back' ? 1 : -1;
  const shF = [shY[0] - wv * (view === 'front' ? -1 : 1) * 0.95 * (view === 'back' ? -1 : 1), shY[1]], shB = [shY[0] + wv * 0.95 * (view === 'front' || view === 'back' ? -1 : 0.7), shY[1] - (view === 'side' || view === '34' ? 0.04 : 0)];
  const arm = (sh, a) => { const el = add(sh, dir(a[0]), lens.ua); const wr = add(el, dir(a[0] + a[1]), lens.fa); return { sh, el, wr, ang: a[0] + a[1] }; };
  const fold = (view === 'front' || view === 'back');
  const fa = (a, sg) => [sg * (9 + Math.max(0, a[0] - 15) * 0.6), sg * a[1] * 0.35];
  const aF = arm(shF, fold ? fa(pose.sF, view === 'back' ? -1 : 1) : pose.sF), aB = arm(shB, fold ? fa(pose.sB, view === 'back' ? 1 : -1) : pose.sB);
  const hipW = { side: 0.06, '34': 0.2, front: 0.32, back: 0.32 }[view] ?? 0.06;
  const leg = (hx, h, fa) => { const hip = [hx, 0.1]; const kn = add(hip, dir(h[0]), lens.th); const shA = h[0] - h[1]; const an = add(kn, dir(shA), lens.sh); const ft = add(an, dir(shA + 90 + fa), lens.foot); return { hip, kn, an, ft, shA, fa }; };
  const lF = leg(fold ? -hipW : -hipW * 0.5, fold ? [-pose.hF[0] * 0.25 - 3, pose.hF[1] * 0.3] : pose.hF, pose.fF), lB = leg(fold ? hipW : hipW * 0.5, fold ? [-pose.hB[0] * 0.25 + 3, pose.hB[1] * 0.3] : pose.hB, pose.fB);
  const headA = chA - pose.neck, neckT = add(neckB, dir(headA), lens.neck), headC = add(neckT, dir(headA), 0.48);
  const bodyGlow = o.glowBody;
  // ---- draw order ----
  const isH = who === 'hunter';
  if (view !== 'back') { drawArm(R, C, aB, pose.handB, true, who, view); }
  drawLeg(R, C, lB, true, who);
  drawLeg(R, C, lF, false, who);
  drawTorso(R, C, waist, neckB, chA, view, who, o.t || 0, aF, aB);
  if (isH) drawCoatLong(R, C, waist, neckB, chA, lF, lB, o.t || 0, view);
  if (view === 'back') drawArm(R, C, aB, pose.handB, true, who, view);
  drawHead(R, C, neckB, neckT, headC, headA - 180 + (pose.head || 0), view, who, o);
  drawArm(R, C, aF, pose.handF, false, who, view);
  if (o.band !== false && who === 'hero') drawBand(R, C, o.bandArm === 'back' ? aB : aF, o);
  if (isH && o.hood !== 'down') {} // hood drawn in head
  if (bodyGlow) { g.save(); g.globalCompositeOperation = 'lighter'; glow(g, 0, -1.2, 5.5, bodyGlow, 0.55); g.restore(); }
  g.restore();
  // world points for props / effects
  const toW = (p) => { const c = Math.cos((pose.rot || 0) * D2R * f), sn = Math.sin((pose.rot || 0) * D2R * f); const x = p[0] * s * f, y = p[1] * s; return [px + x * c - y * sn, py + x * sn + y * c]; };
  return { head: toW(headC), handF: toW(aF.wr), handB: toW(aB.wr), pelvis: [px, py], chest: toW(neckB), footF: toW(lF.ft), footB: toW(lB.ft), wrist: toW(add(aF.el, dir(aF.ang), lens.fa * 0.78)), s, headR: 0.55 * s };
}

function drawLeg(R, C, l, far, who) {
  const pants = far ? shade(C.pants, -0.2) : C.pants, w0 = who === 'hunter' ? 0.3 : 0.33, w1 = 0.25, w2 = who === 'hunter' ? 0.2 : 0.2;
  part(R, (g) => { capsulePath(g, l.hip, l.kn, w0, w1); }, pants, { far });
  part(R, (g) => { capsulePath(g, l.kn, l.an, w1, w2); }, pants, { far });
  // shoe: rounded wedge along foot direction
  const fd = [l.ft[0] - l.an[0], l.ft[1] - l.an[1]], up = dir(l.shA + 180);
  const toe = add(l.ft, fd, 0.12), heel = add(l.an, fd, -0.25);
  part(R, (g) => { smoothPath(g, [add(heel, up, 0.02), add(heel, up, 0.28), add(add(l.an, fd, 0.35), up, 0.3), add(toe, up, 0.16), add(toe, up, -0.06), add(heel, up, -0.1)]); }, who === 'hunter' ? C.shoe : (far ? shade(C.shoe, -0.25) : C.shoe), { far });
  if (who !== 'hunter') { R.g.beginPath(); smoothPath(R.g, [add(heel, up, -0.02), add(toe, up, 0.0), add(toe, up, -0.08), add(heel, up, -0.12)]); R.g.fillStyle = far ? shade(C.sole, -0.3) : C.sole; R.g.fill(); }
}
function drawArm(R, C, a, hand, far, who, view) {
  const col = who === 'hunter' ? C.coat : C.top;
  part(R, (g) => capsulePath(g, a.sh, a.el, who === 'hunter' ? 0.3 : 0.31, 0.25), far ? shade(col, -0.22) : col, { far });
  part(R, (g) => capsulePath(g, a.el, a.wr, 0.25, 0.21), far ? shade(col, -0.22) : col, { far });
  // cuff
  const d = dir(a.ang); const cuff = add(a.wr, d, -0.08);
  R.g.beginPath(); capsulePath(R.g, add(cuff, d, -0.12), cuff, 0.215, 0.215); R.g.fillStyle = shade(col, far ? -0.4 : -0.15); R.g.fill();
  drawHand(R, who === 'hunter' ? C.glove : C.skin, add(a.wr, d, 0.12), a.ang, hand, far);
}
// hands: palm + 4 fingers + thumb, always 5 digits
export function drawHand(R, skin, w, ang, shape = 'relax', far = false) {
  const g = R.g, d = dir(ang), n = [d[1], -d[0]], col = far ? shade(skin, -0.25) : skin;
  const palm = add(w, d, 0.13);
  part(R, (gg) => { gg.ellipse(palm[0], palm[1], 0.19, 0.16, Math.atan2(d[1], d[0]), 0, Math.PI * 2); }, col, { far });
  const fing = (base, a, len, r) => { const tip = add(base, dir(a), len); part(R, (gg) => capsulePath(gg, base, tip, r, r * 0.9), col, { far, noRim: true }); };
  const A = ang; const sp = { relax: [14, 0.26, 6], open: [18, 0.32, 14], fist: [150, 0.12, 2], grip: [110, 0.2, 4], point: [150, 0.12, 2] }[shape] || [14, 0.26, 6];
  for (let i = 0; i < 4; i++) { const off = (i - 1.5) * 0.065; const base = add(add(palm, d, 0.12), n, off); const a2 = A + (i - 1.5) * sp[2] * (shape === 'open' ? 1 : 0.4); if (shape === 'point' && i === 0) fing(base, A - 4, 0.36, 0.05); else fing(base, a2 + (shape === 'fist' || shape === 'grip' || shape === 'point' ? sp[0] * 0.5 : 0), sp[1], 0.052); }
  const tb = add(palm, n, -0.12); fing(tb, A + (shape === 'open' ? -55 : -30), shape === 'fist' ? 0.16 : 0.22, 0.055);
}
function drawBand(R, C, a, o) {
  const g = R.g, d = dir(a.ang), c = add(a.wr, d, -0.22), n = [d[1], -d[0]];
  g.save(); g.translate(c[0], c[1]); g.rotate(Math.atan2(d[1], d[0]));
  g.fillStyle = C.band; g.beginPath(); g.roundRect(-0.14, -0.25, 0.28, 0.5, 0.06); g.fill();
  const on = o.bandOn ?? 1; if (on > 0) { g.fillStyle = alpha(C.bandGlow, 0.9 * on); g.beginPath(); g.roundRect(-0.08, -0.17, 0.16, 0.34, 0.03); g.fill(); g.globalCompositeOperation = 'lighter'; glow(g, 0, 0, 0.6, o.bandColor || C.bandGlow, 0.5 * on); }
  g.restore();
}
function drawTorso(R, C, waist, neckB, chA, view, who, t, aF, aB) {
  const up = dir(chA), side = [up[1], -up[0]]; // side points "backward" for a right-facing body? (perpendicular)
  if (who === 'hunter') {
    // long coat body
    const wS = view === 'side' ? 0.62 : view === '34' ? 0.95 : 1.2, wW = view === 'side' ? 0.55 : 0.8;
    part(R, (g) => smoothPath(g, [add(add(neckB, side, -wS), up, -0.05), add(add(neckB, side, wS * 0.9), up, -0.05), add(add(waist, side, wW), up, 0), add([0, 0], side, wW * 0.95), add([0, 0], side, -wW * 0.95), add(add(waist, side, -wW), up, 0)]), C.coat);
    // collar
    part(R, (g) => smoothPath(g, [add(add(neckB, side, -0.45), up, 0.45), add(add(neckB, side, 0.5), up, 0.5), add(add(neckB, side, 0.55), up, -0.1), add(add(neckB, side, -0.55), up, -0.1)]), C.coatLo);
    R.g.strokeStyle = alpha(C.lining, 0.9); R.g.lineWidth = 0.06; R.g.beginPath(); const a1 = add(add(neckB, side, view === 'side' ? -0.5 : 0.05), up, -0.1); R.g.moveTo(a1[0], a1[1]); const a2 = add(add([0, 0], side, view === 'side' ? -0.55 : 0.08), up, -0.2); R.g.lineTo(a2[0], a2[1]); R.g.stroke();
    return;
  }
  const wS = view === 'side' ? 0.55 : view === '34' ? 0.88 : 1.05, wW = view === 'side' ? 0.5 : view === '34' ? 0.72 : 0.85;
  const hip = add([0, 0], up, 0.2);
  // hoodie body (slightly baggy), pants top
  part(R, (g) => smoothPath(g, [add(add(neckB, side, -wS), up, -0.12), add(add(neckB, side, -wS * 0.3), up, 0.08), add(add(neckB, side, wS * 0.4), up, 0.08), add(add(neckB, side, wS), up, -0.12), add(add(waist, side, wW + 0.06), up, 0), add(add(hip, side, wW), up, -0.1), add(add(hip, side, -wW), up, -0.1), add(add(waist, side, -wW - 0.06), up, 0)]), C.top);
  // hem band
  R.g.beginPath(); capsulePath(R.g, add(add(hip, side, -wW + 0.05), up, 0.02), add(add(hip, side, wW - 0.05), up, 0.02), 0.09, 0.09); R.g.fillStyle = shade(C.top, -0.18); R.g.fill();
  if (view !== 'back') {
    // kangaroo pocket + strings
    if (view !== 'side') { R.g.beginPath(); const pc = add(waist, up, -0.35); smoothPath(R.g, [add(pc, side, -0.45), add(add(pc, side, -0.3), up, 0.35), add(add(pc, side, 0.3), up, 0.35), add(pc, side, 0.45)]); R.g.fillStyle = alpha(shade(C.top, -0.3), 0.45); R.g.fill(); }
    const sx = view === 'side' ? 0.38 : 0.12; R.g.strokeStyle = C.string; R.g.lineWidth = 0.045; R.g.lineCap = 'round';
    for (const k of view === 'side' ? [0] : [-1, 1]) { const a = add(add(neckB, side, view === 'side' ? -sx : k * sx), up, -0.05), b = add(a, up, -0.55); R.g.beginPath(); R.g.moveTo(a[0], a[1]); R.g.lineTo(b[0] + 0.02, b[1]); R.g.stroke(); }
  } else {
    // hood hanging on the back
    part(R, (g) => smoothPath(g, [add(add(neckB, side, -0.5), up, 0.1), add(add(neckB, side, 0.5), up, 0.1), add(add(neckB, side, 0.35), up, -0.6), add(add(neckB, side, -0.35), up, -0.6)]), shade(C.top, -0.1));
  }
}
function drawCoatLong(R, C, waist, neckB, chA, lF, lB, t, view) {
  // coat tails flowing to the knees + lining
  const up = dir(chA), side = [up[1], -up[0]], fl = noise(t * 1.3, 4) * 0.25;
  const hemY = Math.max(lF.kn[1], lB.kn[1]) + 0.45, kx = (lF.kn[0] + lB.kn[0]) / 2;
  const w = view === 'side' ? 0.62 : 0.95, spread = Math.abs(lF.kn[0] - lB.kn[0]) * 0.45 - 0.1;
  const wl = add(waist, side, -0.62), wr = add(waist, side, 0.62);
  part(R, (g) => smoothPath(g, [add(wl, up, 0.3), add(wr, up, 0.3), wr, [kx + w + spread + 0.12 + fl * 0.5, hemY - 0.05], [kx + 0.1 + fl, hemY + 0.08], [kx - w - spread - 0.12 + fl, hemY], wl]), C.coat);
  // front opening with the red lining flashing as the coat moves
  R.g.beginPath(); smoothPath(R.g, [add(waist, side, view === 'side' ? -0.5 : 0.02), [kx - (view === 'side' ? 0.62 : 0.04) + fl, hemY], [kx - (view === 'side' ? 0.3 : -0.25) + fl * 1.5, hemY + 0.02]]); R.g.fillStyle = alpha(C.lining, 0.85); R.g.fill();

}

// ---------------- head & face ----------------
function drawHead(R, C, neckB, neckT, hc, tiltDeg, view, who, o) {
  const g = R.g;
  // neck
  if (!(who === 'hunter' && !o.reveal)) part(R, (gg) => capsulePath(gg, add(neckB, [0, 1], 0.05), neckT, 0.2, 0.19), who === 'hunter' ? C.skinLo : shade(C.skin, -0.12));
  g.save(); g.translate(hc[0], hc[1]); g.rotate(tiltDeg * D2R);
  drawFace(R, C, view, who, o);
  g.restore();
}
// face in local head units (0,0 = head centre, radius ~0.5); also used for giant close-ups
export function drawFace(R, C, view, who, o) {
  const g = R.g, ex = EXPR[o.expr || 'neutral'] || EXPR.neutral, t = o.t || 0;
  const blink = o.blink ?? ((t + (o.seed || 0)) % 3.3 > 3.18);
  const eyeOpen = blink ? 0.06 : ex.eye;
  const look = o.look || [0, 0];
  if (who === 'hunter' && !o.reveal) { drawHood(R, C, view, o, eyeOpen); return; }
  // back hair mass (behind the skull)
  const hair = C.hair;
  if (view === 'back') {
    part(R, (gg) => { gg.ellipse(0, 0, 0.5, 0.56, 0, 0, Math.PI * 2); }, C.skin);
    part(R, (gg) => smoothPath(gg, [[-0.52, 0.05], [-0.5, -0.45], [0, -0.66], [0.5, -0.45], [0.52, 0.05], [0.35, 0.42], [-0.35, 0.42]]), hair);
    hairShine(g, C, 0, -0.3); return;
  }
  const side = view === 'side', front = view === 'front';
  // skull + jaw
  const skin = C.skin;
  if (side) part(R, (gg) => smoothPath(gg, [[-0.46, 0.12], [-0.5, -0.28], [-0.15, -0.6], [0.32, -0.5], [0.46, -0.18], [0.5, -0.02], [0.6, 0.12], [0.5, 0.2], [0.5, 0.33], [0.4, 0.5], [0.1, 0.56], [-0.2, 0.42]]), skin);
  else if (front) part(R, (gg) => smoothPath(gg, [[-0.47, 0.0], [-0.46, -0.42], [0, -0.62], [0.46, -0.42], [0.47, 0.0], [0.38, 0.38], [0.12, 0.56], [-0.12, 0.56], [-0.38, 0.38]]), skin);
  else part(R, (gg) => smoothPath(gg, [[-0.48, 0.02], [-0.44, -0.44], [0.02, -0.62], [0.44, -0.44], [0.5, -0.1], [0.52, 0.12], [0.46, 0.38], [0.24, 0.56], [0.0, 0.56], [-0.3, 0.42]]), skin);
  // ear
  const earX = side ? -0.08 : front ? null : -0.3;
  if (earX != null) { g.beginPath(); g.ellipse(earX, 0.04, 0.09, 0.14, 0.1, 0, Math.PI * 2); g.fillStyle = shade(skin, -0.12); g.fill(); g.beginPath(); g.ellipse(earX + 0.01, 0.05, 0.045, 0.08, 0.1, 0, Math.PI * 2); g.fillStyle = shade(skin, -0.28); g.fill(); }
  else for (const k of [-1, 1]) { g.beginPath(); g.ellipse(k * 0.48, 0.04, 0.08, 0.13, 0, 0, Math.PI * 2); g.fillStyle = shade(skin, -0.15); g.fill(); }
  // cheek blush
  if (who === 'hero') { const bx = side ? 0.28 : front ? 0.26 : 0.3; for (const k of side ? [1] : [-1, 1]) { if (!front && k < 0) continue; g.fillStyle = radGrad(g, k * bx, 0.22, 0, 0.14, [alpha(C.blush, 0.35), alpha(C.blush, 0)]); g.fillRect(k * bx - 0.15, 0.08, 0.3, 0.3); } if (!side && !front) { g.fillStyle = radGrad(g, -0.12, 0.24, 0, 0.11, [alpha(C.blush, 0.25), alpha(C.blush, 0)]); g.fillRect(-0.25, 0.1, 0.26, 0.28); } }
  // eyes
  const eyes = side ? [[0.33, -0.04, 1]] : front ? [[-0.19, -0.04, 1], [0.19, -0.04, 1]] : [[0.02, -0.04, 0.95], [0.36, -0.04, 0.72]];
  for (const [x, y, sc] of eyes) drawEye(g, C, x, y, sc, eyeOpen, look, side, who, ex, o);
  // brows
  g.strokeStyle = who === 'hunter' ? C.hair : C.hair; g.lineCap = 'round'; g.lineWidth = 0.065;
  for (const [x, y, sc] of eyes) {
    const inner = side ? 1 : front ? (x < 0 ? 1 : -1) : (x < 0.2 ? 1 : -1);
    const by = y - 0.17 - ex.br; const w = 0.11 * sc;
    g.beginPath(); g.moveTo(x - w * inner * -1 * -1 - (inner > 0 ? 0 : 0), by); // reset
    const xi = x + w * inner, xo = x - w * inner; g.moveTo(xo, by + 0.01); g.quadraticCurveTo(x, by - 0.04, xi, by + ex.bt * 0.12); g.stroke();
  }
  // nose
  g.fillStyle = shade(skin, -0.2);
  if (side) { /* profile nose is part of the silhouette */ g.beginPath(); g.ellipse(0.52, 0.16, 0.03, 0.02, 0, 0, Math.PI * 2); g.fill(); }
  else if (front) { g.beginPath(); g.moveTo(0.0, 0.0); g.quadraticCurveTo(0.06, 0.14, 0.0, 0.19); g.quadraticCurveTo(-0.05, 0.19, -0.06, 0.16); g.lineWidth = 0.03; g.strokeStyle = shade(skin, -0.25); g.stroke(); }
  else { g.beginPath(); g.moveTo(0.4, -0.02); g.quadraticCurveTo(0.52, 0.14, 0.44, 0.19); g.lineTo(0.34, 0.18); g.closePath(); g.fillStyle = shade(skin, -0.08); g.fill(); g.beginPath(); g.moveTo(0.44, 0.19); g.lineTo(0.35, 0.18); g.lineWidth = 0.025; g.strokeStyle = shade(skin, -0.3); g.stroke(); }
  // mouth
  const mx = side ? 0.42 : front ? 0 : 0.24, my = 0.33;
  drawMouth(g, C, mx, my, ex.mouth, o.talk || 0, side, who);
  // hair on top
  if (who === 'hero') drawHeroHair(R, C, view);
  else if (who === 'hunter') drawHunterHair(R, C, view, o);
  else { part(R, (gg) => smoothPath(gg, [[-0.5, 0.05], [-0.48, -0.45], [0, -0.66], [0.45, -0.48], [0.42, -0.28], [-0.1, -0.34], [-0.36, -0.1]]), C.hair); }
  if (who === 'hunter' && o.reveal) drawCracks(g, C, o);
}
function drawEye(g, C, x, y, sc, open, look, side, who, ex, o) {
  const w = 0.12 * sc * (side ? 0.8 : 1), h = 0.1 * sc * Math.max(0.05, open);
  if (open < 0.12) { g.strokeStyle = shade(C.skin, -0.5); g.lineWidth = 0.035; g.beginPath(); g.moveTo(x - w, y + 0.01); g.quadraticCurveTo(x, y + 0.05, x + w, y + 0.01); g.stroke(); return; }
  g.save(); g.beginPath(); g.ellipse(x, y, w, h, 0, 0, Math.PI * 2); g.fillStyle = who === 'hunter' ? '#efe6ea' : '#fbf6ee'; g.fill(); g.clip();
  const ix = x + clamp(look[0], -1, 1) * w * 0.45 + (side ? w * 0.3 : 0), iy = y + clamp(look[1], -1, 1) * h * 0.4;
  const irisC = who === 'hunter' ? C.eyes : C.eye;
  g.fillStyle = irisC; g.beginPath(); g.arc(ix, iy, 0.068 * sc, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#0b0710'; g.beginPath(); g.arc(ix, iy, 0.036 * sc * (o.pupil || 1), 0, Math.PI * 2); g.fill();
  g.fillStyle = '#ffffff'; g.beginPath(); g.arc(ix + 0.025 * sc, iy - 0.025 * sc, 0.018 * sc, 0, Math.PI * 2); g.fill();
  // upper lid shadow
  g.fillStyle = alpha('#2a1520', 0.25); g.fillRect(x - w, y - h, w * 2, h * 0.35);
  g.restore();
  g.strokeStyle = '#21141c'; g.lineWidth = 0.035; g.lineCap = 'round'; g.beginPath(); g.ellipse(x, y, w, h, 0, Math.PI * 1.05, Math.PI * 1.95); g.stroke();
}
function drawMouth(g, C, x, y, m, talk, side, who) {
  const col = C.mouth || '#4a1a20', lip = shade(C.skin, -0.3); g.lineCap = 'round'; g.lineWidth = 0.035; g.strokeStyle = lip;
  const sw = side ? 0.6 : 1, open = talk * 0.06;
  const dark = (rx, ry, dy = 0) => { g.beginPath(); g.ellipse(x, y + dy, rx * sw, ry, 0, 0, Math.PI * 2); g.fillStyle = col; g.fill(); g.save(); g.clip(); g.fillStyle = '#c8505a'; g.beginPath(); g.ellipse(x, y + dy + ry * 0.8, rx * 0.7 * sw, ry * 0.5, 0, 0, Math.PI * 2); g.fill(); g.restore(); };
  if (open > 0.01 && (m === 'line' || m === 'smallSmile')) m = 'talk';
  switch (m) {
    case 'line': g.beginPath(); g.moveTo(x - 0.08 * sw, y); g.quadraticCurveTo(x, y + 0.01, x + 0.08 * sw, y - 0.005); g.stroke(); break;
    case 'side': g.beginPath(); g.moveTo(x - 0.06 * sw, y + 0.01); g.quadraticCurveTo(x, y + 0.01, x + 0.08 * sw, y - 0.03); g.stroke(); break;
    case 'smallSmile': g.beginPath(); g.moveTo(x - 0.08 * sw, y - 0.01); g.quadraticCurveTo(x, y + 0.05, x + 0.08 * sw, y - 0.01); g.stroke(); break;
    case 'smile': g.beginPath(); g.moveTo(x - 0.12 * sw, y - 0.03); g.quadraticCurveTo(x, y + 0.09, x + 0.12 * sw, y - 0.03); g.stroke(); break;
    case 'smirk': g.beginPath(); g.moveTo(x - 0.1 * sw, y + 0.01); g.quadraticCurveTo(x + 0.02, y + 0.04, x + 0.12 * sw, y - 0.05); g.stroke(); break;
    case 'openSmile': g.beginPath(); g.moveTo(x - 0.13 * sw, y - 0.03); g.quadraticCurveTo(x, y + 0.2, x + 0.13 * sw, y - 0.03); g.closePath(); g.fillStyle = col; g.fill(); g.fillStyle = '#fff'; g.fillRect(x - 0.1 * sw, y - 0.03, 0.2 * sw, 0.035); break;
    case 'o': dark(0.05, 0.06, 0.01); break;
    case 'O': dark(0.075, 0.1, 0.03); break;
    case 'scream': dark(0.11, 0.14, 0.05); break;
    case 'talk': dark(0.07, 0.02 + open, 0.0); break;
    case 'frown': g.beginPath(); g.moveTo(x - 0.1 * sw, y + 0.03); g.quadraticCurveTo(x, y - 0.04, x + 0.1 * sw, y + 0.03); g.stroke(); break;
    case 'grimace': case 'grit': { g.beginPath(); g.roundRect(x - 0.11 * sw, y - 0.035, 0.22 * sw, m === 'grimace' ? 0.08 : 0.065, 0.025); g.fillStyle = '#fff6f0'; g.fill(); g.strokeStyle = lip; g.stroke(); g.beginPath(); g.moveTo(x - 0.1 * sw, y); g.lineTo(x + 0.1 * sw, y); g.lineWidth = 0.015; g.stroke(); break; }
  }
}
function hairShine(g, C, x, y) { g.strokeStyle = alpha(C.hairHi, 0.55); g.lineWidth = 0.04; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - 0.2, y + 0.02); g.quadraticCurveTo(x, y - 0.12, x + 0.22, y - 0.02); g.stroke(); }
function drawHeroHair(R, C, view) {
  const side = view === 'side', front = view === 'front';
  // signature: short sides, voluminous top with a forward-swept tuft pointing in the facing direction
  if (side) part(R, (g) => smoothPath(g, [[-0.5, 0.12], [-0.56, -0.3], [-0.3, -0.66], [0.15, -0.72], [0.55, -0.62], [0.62, -0.5], [0.42, -0.4], [0.36, -0.28], [0.12, -0.34], [-0.02, -0.18], [-0.2, -0.02], [-0.3, 0.14]]), C.hair);
  else if (front) part(R, (g) => smoothPath(g, [[-0.5, 0.0], [-0.54, -0.42], [-0.2, -0.7], [0.25, -0.72], [0.56, -0.5], [0.5, -0.05], [0.42, -0.28], [0.18, -0.36], [0.28, -0.24], [-0.05, -0.32], [-0.36, -0.24], [-0.44, -0.04]]), C.hair);
  else part(R, (g) => smoothPath(g, [[-0.5, 0.06], [-0.54, -0.38], [-0.24, -0.7], [0.2, -0.74], [0.58, -0.6], [0.62, -0.46], [0.46, -0.36], [0.42, -0.26], [0.2, -0.32], [-0.05, -0.26], [-0.26, -0.1], [-0.36, 0.1]]), C.hair);
  hairShine(R.g, C, side ? 0.12 : 0.05, -0.52);
}
function drawHunterHair(R, C, view, o) {
  // revealed: thin white hair swept back
  part(R, (g) => smoothPath(g, [[-0.52, 0.2], [-0.56, -0.3], [-0.2, -0.66], [0.3, -0.66], [0.5, -0.46], [0.3, -0.42], [-0.1, -0.4], [-0.38, -0.1]]), C.hair);
}
function drawCracks(g, C, o) {
  const k = o.crack ?? 1; if (k <= 0) return;
  g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = alpha(C.crack, 0.8 * k); g.lineWidth = 0.025; g.lineCap = 'round';
  const lines = [[[0.1, 0.5], [0.15, 0.32], [0.08, 0.2], [0.18, 0.05]], [[-0.3, 0.35], [-0.22, 0.2], [-0.28, 0.05]], [[0.3, -0.3], [0.2, -0.42], [0.25, -0.55]]];
  for (const L of lines) { g.beginPath(); g.moveTo(L[0][0], L[0][1]); for (const p of L.slice(1)) g.lineTo(p[0], p[1]); g.stroke(); }
  g.restore();
}
function drawHood(R, C, view, o, eyeOpen) {
  const g = R.g;
  // pointed hood, deep shadow, two glowing red eyes
  part(R, (gg) => smoothPath(gg, [[-0.72, 1.05], [-0.7, -0.2], [-0.44, -0.74], [0.0, -0.95], [0.44, -0.72], [0.7, -0.22], [0.72, 1.05]]), C.coat);
  g.beginPath(); const fx = view === 'side' ? 0.22 : view === '34' ? 0.12 : 0;
  smoothPath(g, [[fx - 0.36, 0.5], [fx - 0.4, -0.12], [fx, -0.48], [fx + 0.38, -0.12], [fx + 0.36, 0.5]]);
  g.fillStyle = radGrad(g, fx, 0.05, 0, 0.55, ['#000000', '#05030a', alpha(C.coatLo, 0.95)]); g.fill();
  const ey = 0.0, pts = view === 'side' ? [[fx + 0.22, ey]] : [[fx - 0.13, ey], [fx + 0.13, ey]];
  for (const [x, y] of pts) { g.save(); g.globalCompositeOperation = 'lighter'; glow(g, x, y, 0.32, C.eyes, 0.55 * Math.max(0.2, eyeOpen)); g.fillStyle = '#ffd0d4'; g.beginPath(); g.ellipse(x, y, 0.06, 0.03 * Math.max(0.15, eyeOpen), 0, 0, Math.PI * 2); g.fill(); g.restore(); }
}

// ---------------- giant close-up face ----------------
// bigHead(g, cx, cy, r, {who, view, expr, look, t, light, rim, tilt, sweat, bleed})
function _bigHead(g, cx, cy, r, o = {}) {
  const who = o.who || 'hero', C = { ...CAST[who], ...(o.colors || {}) };
  const L = o.light || [-0.6, -0.7], l = Math.hypot(L[0], L[1]); const Ln = [L[0] / l, L[1] / l];
  g.save(); g.translate(cx, cy); g.scale(r * (o.facing ?? 1), r); g.rotate((o.tilt || 0) * D2R);
  const R = { g, L: [Ln[0] * (o.facing ?? 1), Ln[1]], rw: (o.rimW ?? 10) / r, rim: o.rim === undefined ? '#ffe2b8' : o.rim,
    shadeFill: (c, far) => { const gr = g.createLinearGradient(R.L[0] * 0.8, R.L[1] * 0.8, -R.L[0] * 0.8, -R.L[1] * 0.8); gr.addColorStop(0, shade(c, 0.1)); gr.addColorStop(0.5, c); gr.addColorStop(1, shade(c, -0.35)); return gr; } };
  // shoulders + neck
  const top = who === 'hunter' ? C.coat : C.top;
  part(R, (gg) => smoothPath(gg, [[-1.4, 2.2], [-1.3, 1.15], [-0.6, 0.85], [0.6, 0.85], [1.3, 1.15], [1.4, 2.2]]), top);
  if (who === 'hero') { g.strokeStyle = C.string; g.lineWidth = 0.035; g.lineCap = 'round'; for (const k of [-1, 1]) { g.beginPath(); g.moveTo(k * 0.16, 0.92); g.lineTo(k * 0.18, 1.5); g.stroke(); } part(R, (gg) => smoothPath(gg, [[-0.75, 0.95], [-0.5, 0.75], [0.5, 0.75], [0.75, 0.95], [0.3, 1.05], [-0.3, 1.05]]), shade(top, -0.12)); }
  part(R, (gg) => capsulePath(gg, [0, 0.9], [0, 0.4], 0.24, 0.24), shade(C.skin, -0.15));
  drawFace(R, C, o.view || 'front', who, { ...o, t: o.t || 0 });
  if (o.sweat) { g.fillStyle = alpha('#cfe8ff', 0.8); g.beginPath(); g.ellipse(-0.36, -0.2 + (o.t % 1.4) * 0.12, 0.025, 0.04, 0, 0, Math.PI * 2); g.fill(); }
  if (o.bleed) { const k = clamp(o.bleed); g.fillStyle = '#b3122a'; const nx = (o.view === 'front' ? 0.03 : 0.38); g.beginPath(); g.moveTo(nx - 0.025, 0.19); g.quadraticCurveTo(nx - 0.03, 0.19 + 0.18 * k, nx, 0.2 + 0.2 * k); g.quadraticCurveTo(nx + 0.03, 0.19 + 0.18 * k, nx + 0.025, 0.19); g.fill(); }
  g.restore();
}

// ---------- silhouette compositor: one clean rim crescent around the whole figure, no inner outlines ----------
const _pool = {};
function buf(name, w, h) { let c = _pool[name]; if (!c) { c = _pool[name] = document.createElement('canvas'); } if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } return c; }
export function figure(g, o, fn) {
  const W = g.canvas.width, H = g.canvas.height, A = buf('figA', W, H), B = buf('figB', W, H);
  const a = A.getContext('2d'); a.setTransform(1, 0, 0, 1, 0, 0); a.clearRect(0, 0, W, H); a.setTransform(g.getTransform()); a.globalAlpha = 1;
  const ret = fn(a);
  const m = g.getTransform(), sc = Math.hypot(m.a, m.b);
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  if (o.filter) g.filter = o.filter;
  g.globalAlpha *= o.alpha ?? 1;
  if (o.ghost) { // invisible body: only a refracting outline + faint distortion
    const b = B.getContext('2d'); b.setTransform(1, 0, 0, 1, 0, 0); b.globalCompositeOperation = 'source-over'; b.clearRect(0, 0, W, H);
    const rw = (o.ghostW ?? 3) * sc; for (const [dx, dy] of [[rw, 0], [-rw, 0], [0, rw], [0, -rw]]) b.drawImage(A, dx, dy);
    b.globalCompositeOperation = 'source-in'; b.fillStyle = o.ghost; b.fillRect(0, 0, W, H);
    b.globalCompositeOperation = 'destination-out'; b.drawImage(A, 0, 0); b.globalCompositeOperation = 'source-over';
    g.globalAlpha *= 0.08; g.drawImage(A, 0, 0); g.globalAlpha /= 0.08; g.globalCompositeOperation = 'lighter'; g.drawImage(B, 0, 0); g.restore(); return ret;
  }
  if (o.rim) {
    const b = B.getContext('2d'); b.setTransform(1, 0, 0, 1, 0, 0); b.globalCompositeOperation = 'source-over'; b.clearRect(0, 0, W, H); b.drawImage(A, 0, 0); b.globalCompositeOperation = 'source-in'; b.fillStyle = o.rim; b.fillRect(0, 0, W, H); b.globalCompositeOperation = 'source-over';
    const L = o.light || [-0.6, -0.8], l = Math.hypot(L[0], L[1]) || 1, rw = (o.rimW ?? 4) * sc;
    const ga = g.globalAlpha; g.globalAlpha = ga * (o.rimA ?? 0.95); g.drawImage(B, (L[0] / l) * rw, (L[1] / l) * rw); g.globalAlpha = ga;
  }
  g.drawImage(A, 0, 0);
  g.restore();
  return ret;
}
export function drawPerson(g, o) {
  const rim = o.rim === undefined ? (o.who === 'hunter' ? '#ff5a6a' : '#ffe2b8') : o.rim;
  return figure(g, { rim, rimW: o.rimW ?? 3.2, light: o.light, alpha: o.alpha, filter: o.filter, ghost: o.ghost, ghostW: o.ghostW }, (a) => _drawPerson(a, { ...o, alpha: 1 }));
}
export function bigHead(g, cx, cy, r, o = {}) {
  const rim = o.rim === undefined ? '#ffe2b8' : o.rim;
  return figure(g, { rim, rimW: o.rimW ?? Math.max(3, r * 0.03), light: o.light, alpha: o.alpha, filter: o.filter }, (a) => _bigHead(a, cx, cy, r, { ...o, alpha: 1 }));
}
