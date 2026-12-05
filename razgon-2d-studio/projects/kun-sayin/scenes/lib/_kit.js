// _kit.js — shared camera, set pieces, FX and UI components (each built once, reused everywhere).
import { E, clamp, lerp, ease, prog, key, noise, rng, mix, alpha, shade, linGrad, radGrad, glow, text, measure, FONTS, rr } from '/engine/core.js';

export const PAL = {
  night0: '#0c0a24', night1: '#1d1846', night2: '#35296a', violet: '#5b3f8f', mauve: '#8a5a9a', dawn: '#e98a6a', dawnHi: '#ffc98a',
  blue: '#2b3f8f', blueHi: '#4f6fd0', ink: '#120c22', gold: '#ffc94a', red: '#ff3a3a', redDeep: '#8e1028', cream: '#fff4e2', cyan: '#46f0ff',
  bp: '#0e2a5c', bpLine: '#8fd0ff', bpHi: '#ffd166', gray: '#8a8a9a',
};
export const AB = { // ability colour language
  invis: '#7fe8ff', strength: '#ff7a2a', speed: '#ffd23a', glow: '#fff1a0', nopain: '#ff6f8f', birds: '#9ef07a', none: '#9a9aa8',
  mind: '#c77dff', tele: '#3affc8', time: '#9fb4ff', shrink: '#7affb0', hear: '#5ad1ff', fly: '#ffe08a', hunter: '#ff2b3b',
};

// ---------------- camera ----------------
// info.cam = [[u, {cx, cy, z, r}], ...] (u = 0..1 of the shot), info.hand = handheld amp (px), info.hits = [[t, amp]]
export function camOf(t, info, extra = {}) {
  const keys = info.cam || [[0, { cx: 960, cy: 540, z: 1, r: 0 }]];
  const u = t / info.dur; let c;
  if (keys.length === 1) c = { cx: 960, cy: 540, z: 1, r: 0, ...keys[0][1] };
  else {
    const fn = ease[info.camEase || 'inOut'] || ease.inOut;
    c = { cx: 960, cy: 540, z: 1, r: 0, ...key(u, keys.map(([k, v]) => [k, { cx: 960, cy: 540, z: 1, r: 0, ...keys[0][1], ...v }]), fn) };
  }
  const h = info.hand ?? 3;
  if (h) { c.cx += noise(info.globalT * 0.9, 11) * h; c.cy += noise(info.globalT * 0.8, 12) * h * 0.8; c.r += noise(info.globalT * 0.6, 13) * h * 0.0008; }
  for (const [th, amp] of (info.hits || [])) { const k = t - th; if (k >= 0 && k < 0.8) { const d = Math.exp(-k * 7) * amp; c.cx += Math.sin(k * 70) * d; c.cy += Math.cos(k * 57) * d * 0.8; c.r += Math.sin(k * 40) * d * 0.0012; c.z *= 1 + d * 0.0012; } }
  return { ...c, ...extra };
}
// parallax layer: depth 1 = subject plane; <1 farther (moves less), >1 foreground
export function L(g, cam, depth, fn) {
  g.save(); const z = 1 + (cam.z - 1) * depth;
  g.translate(E.W / 2, E.H / 2); if (cam.r) g.rotate(cam.r * Math.min(1, depth)); g.scale(z, z);
  g.translate(-E.W / 2 - (cam.cx - 960) * depth, -E.H / 2 - (cam.cy - 540) * depth); fn(g); g.restore();
}
export const fill = (g, c) => { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = c; g.fillRect(0, 0, g.canvas.width, g.canvas.height); g.restore(); };
export function vgrad(g, x, y, w, h, stops) { g.fillStyle = linGrad(g, 0, y, 0, y + h, stops); g.fillRect(x, y, w, h); }
export function blurred(g, px, fn) { g.save(); g.filter = `blur(${px * E.PX}px)`; fn(g); g.restore(); }
export function softShadow(g, x, y, w, h = 18, a = 0.35) { g.fillStyle = radGrad(g, x, y, 0, w, [alpha('#000', a), alpha('#000', 0)]); g.save(); g.translate(x, y); g.scale(1, h / w); g.beginPath(); g.arc(0, 0, w, 0, Math.PI * 2); g.restore(); g.fill(); }

// ---------------- skies, clouds, city ----------------
export function sky(g, stops, cam) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = linGrad(g, 0, 0, 0, g.canvas.height, stops); g.fillRect(0, 0, g.canvas.width, g.canvas.height); g.restore(); }
export function stars(g, T, n = 140, seed = 3, a = 0.8, area = [-400, -400, 2700, 900]) {
  const r = rng(seed); for (let i = 0; i < n; i++) { const x = area[0] + r() * area[2], y = area[1] + r() * area[3], s = 0.6 + r() * 1.8, tw = 0.5 + 0.5 * Math.sin(T * (1 + r() * 3) + i); g.fillStyle = alpha('#fff', a * (0.3 + 0.7 * tw)); g.fillRect(x, y, s, s); }
}
export function cloud(g, x, y, w, col, colLo, seed = 1) {
  const r = rng(seed), n = 6; g.fillStyle = linGrad(g, 0, y - w * 0.35, 0, y + w * 0.12, [col, colLo]);
  g.beginPath(); for (let i = 0; i < n; i++) { const cx = x + (i / (n - 1) - 0.5) * w * 0.85, rad = w * (0.13 + r() * 0.12) * (1 - Math.abs(i / (n - 1) - 0.5) * 0.9); g.moveTo(cx + rad, y - rad * 0.4); g.arc(cx, y - rad * 0.4, rad, 0, Math.PI * 2); }
  g.rect(x - w * 0.45, y - w * 0.06, w * 0.9, w * 0.08); g.fill();
}
// endless cloud field scrolling by (dx, dy): rows of clouds at a depth
export function cloudField(g, T, o) {
  const { seed = 1, n = 9, y0 = 400, y1 = 900, w0 = 260, w1 = 520, vx = -300, vy = 0, col = '#b89ad0', colLo = '#5b4a8a', span = 3200 } = o; const r = rng(seed);
  for (let i = 0; i < n; i++) { const bx = r() * span, by = lerp(y0, y1, r()), w = lerp(w0, w1, r()); const x = ((bx + T * vx) % span + span) % span - 600, y = ((by + T * vy - y0 + 4000) % (y1 - y0 + 1200)) + y0 - 600; cloud(g, x, y, w, col, colLo, seed * 31 + i); }
}
export function skyline(g, x0, base, w, o = {}) {
  const { seed = 2, hMin = 120, hMax = 420, col = '#2a2052', win = '#ffcf7a', lit = 0.25, bw = [40, 110], T = 0 } = o; const r = rng(seed); let x = x0;
  while (x < x0 + w) { const bwid = lerp(bw[0], bw[1], r()), h = lerp(hMin, hMax, r() ** 1.4); g.fillStyle = col; g.fillRect(x, base - h, bwid - 4, h + 4);
    if (r() < 0.35) { g.fillRect(x + bwid * 0.4, base - h - 30, 4, 30); }
    if (lit > 0) { for (let wy = base - h + 14; wy < base - 12; wy += 16) for (let wx = x + 6; wx < x + bwid - 12; wx += 12) { const q = r(); if (q < lit) { g.fillStyle = alpha(win, 0.5 + 0.5 * (q / lit) * (0.85 + 0.15 * Math.sin(T * 0.7 + wx))); g.fillRect(wx, wy, 5, 7); } } g.fillStyle = col; }
    x += bwid; }
}
export function mountains(g, x0, base, w, o = {}) {
  const { seed = 5, h = 260, col = '#3a2f6a', snow = '#d8d0f0' } = o; const r = rng(seed); g.fillStyle = col; g.beginPath(); g.moveTo(x0, base); let x = x0; const pk = [];
  while (x < x0 + w) { const ph = h * (0.5 + r() * 0.5), pw = 160 + r() * 220; g.lineTo(x + pw / 2, base - ph); pk.push([x + pw / 2, base - ph, pw]); x += pw; g.lineTo(x, base - ph * 0.3); }
  g.lineTo(x, base); g.closePath(); g.fill();
  if (snow) { g.fillStyle = snow; for (const [px, py, pw] of pk) { g.beginPath(); g.moveTo(px, py); g.lineTo(px + pw * 0.12, py + 36); g.lineTo(px + pw * 0.02, py + 28); g.lineTo(px - pw * 0.06, py + 40); g.lineTo(px - pw * 0.12, py + 34); g.closePath(); g.fill(); } }
}
// stylized Bayterek-like tower silhouette is a real landmark (no logo) — we use a generic sphere-tower instead
export function sphereTower(g, x, base, h, col, gold) { g.fillStyle = col; g.beginPath(); g.moveTo(x - 18, base); g.lineTo(x - 6, base - h * 0.78); g.lineTo(x + 6, base - h * 0.78); g.lineTo(x + 18, base); g.fill(); g.fillStyle = gold; g.beginPath(); g.arc(x, base - h * 0.86, h * 0.09, 0, Math.PI * 2); g.fill(); glow(g, x, base - h * 0.86, h * 0.3, gold, 0.35); }

// ---------------- particles & FX ----------------
export function dust(g, T, o = {}) { const { n = 40, seed = 7, col = '#ffe6c0', a = 0.35, area = [0, 0, 1920, 1080], vy = -8, size = 3 } = o; const r = rng(seed);
  for (let i = 0; i < n; i++) { const x = area[0] + ((r() * area[2] + T * (r() - 0.5) * 20) % area[2] + area[2]) % area[2], y = area[1] + ((r() * area[3] + T * vy) % area[3] + area[3]) % area[3], s = size * (0.4 + r()); g.fillStyle = alpha(col, a * (0.4 + 0.6 * Math.abs(Math.sin(T + i)))); g.beginPath(); g.arc(x, y, s, 0, Math.PI * 2); g.fill(); } }
export function speedLines(g, T, o = {}) { const { n = 60, seed = 9, col = '#ffffff', a = 0.5, cx = 960, cy = 540, r0 = 260, len = 900, w = 3, spin = 0 } = o; const r = rng(seed);
  g.save(); g.strokeStyle = col; g.lineCap = 'round'; for (let i = 0; i < n; i++) { const an = r() * Math.PI * 2 + spin * T, ph = (r() + T * (1.5 + r() * 2)) % 1, d0 = r0 + ph * len, d1 = d0 + 80 + r() * 260; g.globalAlpha = a * Math.sin(ph * Math.PI); g.lineWidth = w * (0.5 + r()); g.beginPath(); g.moveTo(cx + Math.cos(an) * d0, cy + Math.sin(an) * d0); g.lineTo(cx + Math.cos(an) * d1, cy + Math.sin(an) * d1); g.stroke(); } g.restore(); }
export function hLines(g, T, o = {}) { const { n = 40, seed = 4, col = '#fff', a = 0.45, vx = -2400, y0 = 0, y1 = 1080, len = [120, 600], w = [2, 5] } = o; const r = rng(seed);
  g.save(); g.strokeStyle = col; g.lineCap = 'round'; for (let i = 0; i < n; i++) { const y = lerp(y0, y1, r()), l = lerp(len[0], len[1], r()), sp = vx * (0.6 + r()), x = (((r() * 3000 + T * sp) % 3000) + 3000) % 3000 - 500; g.globalAlpha = a * (0.4 + r() * 0.6); g.lineWidth = lerp(w[0], w[1], r()); g.beginPath(); g.moveTo(x, y); g.lineTo(x + l * Math.sign(-vx || 1), y); g.stroke(); } g.restore(); }
export function rings(g, x, y, T, o = {}) { const { n = 4, period = 1.2, rMax = 600, col = '#5ad1ff', w = 4, a = 0.8 } = o; g.save(); g.strokeStyle = col; for (let i = 0; i < n; i++) { const k = ((T / period + i / n) % 1); g.globalAlpha = a * (1 - k) ** 1.5; g.lineWidth = w * (1 - k * 0.6); g.beginPath(); g.arc(x, y, k * rMax, 0, Math.PI * 2); g.stroke(); } g.restore(); }
export function shards(g, T, o = {}) { // flying glass shards from (x,y) starting at t0
  const { x = 960, y = 540, t0 = 0, n = 40, seed = 21, col = '#cfe8ff', spread = 1, vy = 0, grav = 900, speed = 900, dir = null } = o; const k = T - t0; if (k < 0) return; const r = rng(seed);
  g.save(); for (let i = 0; i < n; i++) { const an = dir != null ? dir + (r() - 0.5) * spread * 2 : r() * Math.PI * 2, sp = speed * (0.3 + r()), px = x + Math.cos(an) * sp * k, py = y + Math.sin(an) * sp * k + grav * k * k * 0.5 + vy * k, s = 6 + r() * 22, rot = r() * 6 + k * (r() - 0.5) * 14;
    g.save(); g.translate(px, py); g.rotate(rot); g.globalAlpha = clamp(1.4 - k * 0.8); g.fillStyle = alpha(col, 0.55 + r() * 0.4); g.beginPath(); g.moveTo(0, -s); g.lineTo(s * 0.6, s * 0.3); g.lineTo(-s * 0.4, s * 0.5); g.closePath(); g.fill(); g.strokeStyle = alpha('#ffffff', 0.8); g.lineWidth = 1.2; g.stroke(); g.restore(); } g.restore(); }
export function debris(g, T, o = {}) { const { x, y, t0 = 0, n = 24, seed = 5, col = '#3a3450', speed = 500, grav = 1400, up = -1 } = o; const k = T - t0; if (k < 0) return; const r = rng(seed);
  for (let i = 0; i < n; i++) { const an = -Math.PI / 2 + (r() - 0.5) * 2.2, sp = speed * (0.3 + r()), px = x + Math.cos(an) * sp * k, py = y + Math.sin(an) * sp * k * -up * -1 + grav * k * k * 0.5, s = 4 + r() * 12; if (py > y + 40) continue; g.fillStyle = col; g.save(); g.translate(px, py); g.rotate(k * 8 * (r() - 0.5)); g.fillRect(-s / 2, -s / 2, s, s * 0.7); g.restore(); } }
export function smoke(g, T, o = {}) { const { x, y, n = 8, seed = 4, col = '#d8d0e8', a = 0.25, rise = 60, size = 40 } = o; const r = rng(seed); for (let i = 0; i < n; i++) { const ph = (T * (0.3 + r() * 0.3) + r()) % 1, px = x + (r() - 0.5) * 30 + Math.sin(ph * 6 + i) * 18, py = y - ph * rise * 3; g.fillStyle = radGrad(g, px, py, 0, size * (0.5 + ph), [alpha(col, a * (1 - ph)), alpha(col, 0)]); g.beginPath(); g.arc(px, py, size * (0.5 + ph), 0, Math.PI * 2); g.fill(); } }
export function godRays(g, x, y, T, o = {}) { const { n = 7, col = '#ffd9a0', a = 0.12, len = 1500, spread = 0.9, angle = Math.PI / 2, seed = 3 } = o; const r = rng(seed); g.save(); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) { const an = angle + (r() - 0.5) * spread + Math.sin(T * 0.3 + i) * 0.02, w = 0.03 + r() * 0.06; g.fillStyle = linGrad(g, x, y, x + Math.cos(an) * len, y + Math.sin(an) * len, [alpha(col, a * (0.5 + r() * 0.5)), alpha(col, 0)]); g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(an - w) * len, y + Math.sin(an - w) * len); g.lineTo(x + Math.cos(an + w) * len, y + Math.sin(an + w) * len); g.closePath(); g.fill(); } g.restore(); }
export function lensFlare(g, x, y, col = '#ffd9a0', a = 0.6) { glow(g, x, y, 220, col, a * 0.5); g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = linGrad(g, x - 900, y, x + 900, y, [alpha(col, 0), alpha(col, a * 0.5), alpha(col, 0)]); g.fillRect(x - 900, y - 2, 1800, 4); g.restore(); }

// ---------------- post FX on the current frame ----------------
const _c = {}; function tmp(n, w, h) { let c = _c[n]; if (!c) c = _c[n] = document.createElement('canvas'); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } return c; }
export function chroma(g, amt = 6) { if (amt < 0.5) return; const W = g.canvas.width, H = g.canvas.height, c = tmp('ch', W, H), x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, W, H); x.drawImage(g.canvas, 0, 0);
  const d = amt * E.PX; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.fillStyle = '#000'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'lighter';
  for (const [col, dx] of [['#ff0000', -d], ['#00ff00', 0], ['#0000ff', d]]) { const c2 = tmp('ch' + col, W, H), y = c2.getContext('2d'); y.setTransform(1, 0, 0, 1, 0, 0); y.globalCompositeOperation = 'source-over'; y.clearRect(0, 0, W, H); y.drawImage(c, 0, 0); y.globalCompositeOperation = 'multiply'; y.fillStyle = col; y.fillRect(0, 0, W, H); y.globalCompositeOperation = 'source-over'; g.drawImage(c2, dx, 0); }
  g.restore(); }
export function glitch(g, T, amt = 1, seed = 1) { if (amt <= 0) return; const W = g.canvas.width, H = g.canvas.height, c = tmp('gl', W, H), x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H); x.drawImage(g.canvas, 0, 0);
  const r = rng(seed + Math.floor(T * 24)); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); const n = Math.round(6 + amt * 10);
  for (let i = 0; i < n; i++) { const y = r() * H, h = (4 + r() * 60) * E.PX, dx = (r() - 0.5) * 120 * amt * E.PX; g.drawImage(c, 0, y, W, h, dx, y, W, h); }
  if (amt > 0.4) { g.globalCompositeOperation = 'lighter'; g.fillStyle = alpha(r() < 0.5 ? '#ff2a6a' : '#2affe0', 0.12 * amt); g.fillRect(0, r() * H, W, (10 + r() * 40) * E.PX); }
  g.restore(); chroma(g, 6 * amt); }
export function vhs(g, T, amt = 1) { const W = g.canvas.width, H = g.canvas.height; g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalAlpha = 0.18 * amt; g.fillStyle = '#000'; for (let y = 0; y < H; y += 4 * E.PX) g.fillRect(0, y, W, 2 * E.PX);
  const by = ((T * 0.7) % 1.2) * H; g.globalAlpha = 0.25 * amt; g.fillStyle = '#fff'; g.fillRect(0, by, W, 30 * E.PX); g.globalAlpha = 1; g.restore(); glitch(g, T, 0.6 * amt, 77); }
export function halftone(g, a = 0.08, step = 10) { g.save(); g.setTransform(E.PX, 0, 0, E.PX, 0, 0); g.globalAlpha = a; g.fillStyle = '#000'; for (let y = 0; y < E.H; y += step) for (let x = (y / step) % 2 ? step / 2 : 0; x < E.W; x += step) { g.beginPath(); g.arc(x, y, 1.6, 0, Math.PI * 2); g.fill(); } g.restore(); }
export function flashWhite(g, k, col = '#fff') { if (k <= 0) return; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = clamp(k); g.fillStyle = col; g.fillRect(0, 0, g.canvas.width, g.canvas.height); g.restore(); }
export function tint(g, col, a, op = 'source-over') { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = op; g.globalAlpha = a; g.fillStyle = col; g.fillRect(0, 0, g.canvas.width, g.canvas.height); g.restore(); }
export function desat(g, k) { if (k <= 0) return; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'saturation'; g.globalAlpha = clamp(k); g.fillStyle = '#808080'; g.fillRect(0, 0, g.canvas.width, g.canvas.height); g.restore(); }
export function vignette(g, a = 0.6, col = '#000') { g.save(); g.setTransform(E.PX, 0, 0, E.PX, 0, 0); g.fillStyle = radGrad(g, 960, 540, 300, 1150, [alpha(col, 0), alpha(col, a)]); g.fillRect(0, 0, 1920, 1080); g.restore(); }
// shatter the current frame into shards that fly toward camera (k 0..1)
export function shatterFrame(g, k, seed = 3) { if (k <= 0) return; const W = g.canvas.width, H = g.canvas.height, c = tmp('sh', W, H), x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H); x.drawImage(g.canvas, 0, 0);
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#000'; g.fillRect(0, 0, W, H); const r = rng(seed), cols = 7, rows = 5;
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) { const x0 = (i / cols) * W, y0 = (j / rows) * H, w = W / cols, h = H / rows, cx = x0 + w / 2, cy = y0 + h / 2, dx = (cx - W / 2) / W, dy = (cy - H / 2) / H, sp = 0.6 + r(), kk = ease.in(k) * sp;
    g.save(); g.translate(cx + dx * kk * W * 1.4, cy + dy * kk * H * 1.4 + kk * kk * H * 0.3); g.rotate((r() - 0.5) * kk * 3); g.scale(1 + kk * 0.8, 1 + kk * 0.8); g.globalAlpha = clamp(1 - kk * 0.7);
    g.beginPath(); const jx = (r() - 0.5) * w * 0.3, jy = (r() - 0.5) * h * 0.3; g.moveTo(-w / 2, -h / 2); g.lineTo(w / 2 + jx, -h / 2); g.lineTo(w / 2, h / 2 + jy); g.lineTo(-w / 2 + jx, h / 2); g.closePath(); g.clip(); g.drawImage(c, x0, y0, w * 1.3, h * 1.3, -w / 2, -h / 2, w * 1.3, h * 1.3);
    g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 3; g.stroke(); g.restore(); }
  g.restore(); }
// crack lines over the frame (k 0..1 grows)
export function cracks(g, x, y, k, o = {}) { const { seed = 8, n = 9, len = 900, col = 'rgba(255,255,255,.9)', w = 3 } = o; if (k <= 0) return; const r = rng(seed); g.save(); g.strokeStyle = col; g.lineCap = 'round'; g.lineJoin = 'round';
  for (let i = 0; i < n; i++) { let an = (i / n) * Math.PI * 2 + r() * 0.5, px = x, py = y, L = len * (0.5 + r() * 0.5) * ease.out(k); g.lineWidth = w; g.beginPath(); g.moveTo(px, py); const steps = 6; for (let s = 0; s < steps; s++) { an += (r() - 0.5) * 0.7; px += Math.cos(an) * L / steps; py += Math.sin(an) * L / steps; g.lineTo(px, py); } g.stroke(); } g.restore(); }

// ---------------- typography ----------------
export function kText(g, str, x, y, T, o = {}) {
  const { size = 90, color = '#fff', hi = null, hiColor = PAL.gold, t0 = 0, mode = 'slam', weight = 900, font = FONTS.title, spacing = 2, shadow = true, align = 'center', stroke = 0, out = null } = o;
  const k = T - t0; if (k < 0) return; const words = str.split(' ');
  g.save(); g.font = `${weight} ${size}px "${font}"`; if ('letterSpacing' in g) g.letterSpacing = `${spacing}px`;
  const ws = words.map(w => g.measureText(w + ' ').width), tot = ws.reduce((a, b) => a + b, 0) - g.measureText(' ').width;
  let cx = align === 'center' ? x - tot / 2 : align === 'right' ? x - tot : x; const fo = out != null ? clamp(1 - (T - out) / 0.25) : 1;
  words.forEach((w, i) => { const kk = k - i * (o.stagger ?? 0.06); const a = clamp(kk / 0.12) * fo; if (a <= 0) { cx += ws[i]; return; }
    let sc = 1, dy = 0; if (mode === 'slam') sc = 1 + 1.4 * (1 - ease.out(clamp(kk / 0.18))); if (mode === 'drop') dy = -60 * (1 - ease.outBack(clamp(kk / 0.3))); if (mode === 'rise') dy = 40 * (1 - ease.out(clamp(kk / 0.35)));
    const isHi = hi && (Array.isArray(hi) ? hi.includes(i) : hi === i); const col = isHi ? hiColor : color;
    g.save(); g.globalAlpha *= a; g.translate(cx + ws[i] / 2, y + dy); g.scale(sc, sc); g.textAlign = 'center'; g.textBaseline = 'middle';
    if (shadow) { g.fillStyle = 'rgba(10,6,24,.55)'; g.fillText(w, 3, 6); }
    if (stroke) { g.lineJoin = 'round'; g.lineWidth = stroke; g.strokeStyle = '#120c22'; g.strokeText(w, 0, 0); }
    g.fillStyle = col; g.fillText(w, 0, 0); g.restore(); cx += ws[i]; });
  g.restore();
}
// top caption in the reference style: bold caps, keyword coloured, two lines max
export function topTitle(g, lines, T, o = {}) { const { y = 120, size = 64, t0 = 0, hiColor = PAL.gold, out = null } = o; lines.forEach((ln, i) => { const [s, hi, col] = Array.isArray(ln) ? ln : [ln, null]; kText(g, s, 960, y + i * size * 1.1, T, { size, hi, hiColor: col || hiColor, t0: t0 + i * 0.12, mode: o.mode || 'rise', out, stroke: o.stroke ?? 0 }); }); }
// comic SFX word: star burst + angled outlined letters, shake, pop, fade
export function sfxWord(g, str, x, y, T, o = {}) { const { t0 = 0, col = PAL.gold, col2 = '#ff3a3a', size = 150, rot = -0.12, dur = 1.1, seed = 3 } = o; const k = T - t0; if (k < 0 || k > dur) return;
  const sc = k < 0.1 ? 0.3 + 7 * k : 1 + 0.05 * Math.sin(k * 40) * Math.exp(-k * 5), a = clamp((dur - k) / 0.25), r = rng(seed);
  g.save(); g.globalAlpha *= a; g.translate(x + Math.sin(k * 60) * 4 * Math.exp(-k * 6), y); g.rotate(rot); g.scale(sc, sc);
  g.fillStyle = col2; g.beginPath(); const N = 14; for (let i = 0; i <= N * 2; i++) { const an = (i / (N * 2)) * Math.PI * 2, rad = (i % 2 ? 0.55 : 1) * size * (1.2 + r() * 0.25); g.lineTo(Math.cos(an) * rad * 1.25, Math.sin(an) * rad * 0.8); } g.closePath(); g.globalAlpha *= 0.85; g.fill(); g.globalAlpha /= 0.85;
  g.font = `900 ${size}px "${FONTS.title}"`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = size * 0.16; g.strokeStyle = '#120c22'; g.strokeText(str, 0, 0); g.fillStyle = col; g.fillText(str, 0, 0);
  g.restore(); }

// ---------------- HUD: the day counter — the thread of the story ----------------
export function hud(g, T, o = {}) { const { day = 1, ab = '', col = PAL.cyan, time = '06:00', a = 1, x = 46, y = 40, pulse = 0 } = o; if (a <= 0) return;
  g.save(); g.globalAlpha *= a; g.fillStyle = 'rgba(14,10,34,.62)'; rr(g, x, y, 440, 64, 16); g.fill(); g.strokeStyle = alpha(col, 0.5); g.lineWidth = 2; g.stroke();
  g.fillStyle = col; g.beginPath(); g.arc(x + 30, y + 32, 7 + pulse * 3, 0, Math.PI * 2); g.fill(); glow(g, x + 30, y + 32, 26, col, 0.4);
  text(g, `КҮН ${String(day).padStart(2, '0')}/100`, x + 52, y + 24, { size: 24, align: 'left', font: FONTS.mono, weight: 800, color: '#fff' });
  text(g, ab ? ab.toUpperCase() : '—', x + 52, y + 47, { size: 17, align: 'left', font: FONTS.ui, weight: 800, color: col, spacing: 1 });
  text(g, time, x + 420, y + 34, { size: 26, align: 'right', font: FONTS.mono, weight: 800, color: alpha('#fff', 0.85) });
  const bw = 120, prog = day / 100; g.fillStyle = 'rgba(255,255,255,.15)'; g.fillRect(x + 200, y + 44, bw, 5); g.fillStyle = col; g.fillRect(x + 200, y + 44, bw * prog, 5);
  g.restore(); }
// chapter / day card: "КҮН 03 / 100" with flip digits
export function dayCard(g, T, o = {}) { const { day = 3, col = PAL.gold, t0 = 0, sub = '' } = o; const k = T - t0; if (k < 0) return;
  g.save(); const a = clamp(k / 0.15); g.globalAlpha *= a;
  text(g, 'КҮН', 960, 330, { size: 70, weight: 900, color: alpha('#fff', 0.9), spacing: 20 });
  const ds = String(day).padStart(2, '0'); ds.split('').forEach((ch, i) => flipDigit(g, 960 + (i - 0.5) * 190, 540, ch, k - i * 0.08, { size: 260, col }));
  text(g, '/ 100', 960, 740, { size: 54, weight: 800, color: alpha('#fff', 0.6), font: FONTS.mono });
  if (sub) kText(g, sub, 960, 830, T, { size: 46, t0: t0 + 0.25, mode: 'rise', color: col });
  g.restore(); }
export function flipDigit(g, x, y, ch, k, o = {}) { const { size = 200, col = '#fff', bg = 'rgba(16,12,40,.92)' } = o; const w = size * 0.72, h = size * 1.05;
  g.save(); g.fillStyle = bg; rr(g, x - w / 2, y - h / 2, w, h, 18); g.fill(); g.strokeStyle = alpha(col, 0.35); g.lineWidth = 3; g.stroke();
  const roll = clamp(k / 0.35), prev = String((+ch + 9) % 10); const off = (1 - ease.outBack(roll)) * h;
  g.save(); rr(g, x - w / 2, y - h / 2, w, h, 18); g.clip();
  text(g, prev, x, y - off + h, { size, font: FONTS.mono, weight: 800, color: alpha(col, 0.5) });
  text(g, ch, x, y - off, { size, font: FONTS.mono, weight: 800, color: col });
  g.restore(); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x - w / 2, y - 2, w, 4); g.restore(); }
// ability card: КҮН / ҚАБІЛЕТ / БАҒАСЫ / ҚАУІП
export function abilityCard(g, T, o = {}) { const { day = 1, name = '', cost = '', danger = 0.5, col = PAL.cyan, t0 = 0, x = 960, y = 540, scale = 1, out = null } = o; const k = T - t0; if (k < 0) return;
  const a = clamp(k / 0.12) * (out != null ? clamp(1 - (T - out) / 0.2) : 1), sp = ease.outBack(clamp(k / 0.35));
  g.save(); g.globalAlpha *= a; g.translate(x, y); g.scale(scale * (0.7 + 0.3 * sp), scale * (0.7 + 0.3 * sp)); g.rotate(-0.03 * (1 - sp));
  g.fillStyle = 'rgba(14,10,34,.9)'; rr(g, -380, -250, 760, 500, 30); g.fill(); g.strokeStyle = col; g.lineWidth = 4; g.stroke();
  glow(g, 0, -250, 300, col, 0.25);
  text(g, `КҮН ${String(day).padStart(2, '0')}/100`, -340, -195, { size: 30, font: FONTS.mono, weight: 800, align: 'left', color: alpha('#fff', 0.75) });
  text(g, 'ҚАБІЛЕТ', -340, -120, { size: 26, align: 'left', weight: 800, color: alpha('#fff', 0.6), spacing: 4 });
  text(g, name, -340, -62, { size: name.length > 12 ? 58 : 70, align: 'left', weight: 900, color: col });
  if (k > 0.3) { text(g, 'БАҒАСЫ', -340, 20, { size: 26, align: 'left', weight: 800, color: alpha('#fff', 0.6), spacing: 4 }); kText(g, cost, -340, 78, T, { t0: t0 + 0.3, size: 64, align: 'left', color: PAL.red, mode: 'slam' }); }
  if (k > 0.55) { text(g, 'ҚАУІП', -340, 160, { size: 26, align: 'left', weight: 800, color: alpha('#fff', 0.6), spacing: 4 }); const v = danger * ease.out(clamp((k - 0.55) / 0.5)); for (let i = 0; i < 10; i++) { g.fillStyle = i / 10 < v ? mix('#ffd23a', '#ff2a3a', i / 9) : 'rgba(255,255,255,.12)'; rr(g, -150 + i * 50, 145, 40, 30, 6); g.fill(); } }
  g.restore(); }
// cost meter: "БАҒАСЫ: 92%" fills, number turns red
export function costMeter(g, T, o = {}) { const { v = 0.9, t0 = 0, x = 960, y = 900, label = 'БАҒАСЫ', w = 900 } = o; const k = T - t0; if (k < 0) return; const p = ease.inOut(clamp(k / 0.9)) * v, a = clamp(k / 0.1);
  g.save(); g.globalAlpha *= a; g.fillStyle = 'rgba(14,10,34,.75)'; rr(g, x - w / 2 - 30, y - 50, w + 60, 100, 22); g.fill();
  text(g, label, x - w / 2, y - 18, { size: 26, align: 'left', weight: 900, color: '#fff', spacing: 3 });
  g.fillStyle = 'rgba(255,255,255,.12)'; rr(g, x - w / 2, y + 8, w, 22, 11); g.fill(); g.fillStyle = linGrad(g, x - w / 2, 0, x + w / 2, 0, ['#ffd23a', '#ff7a2a', '#ff2a3a']); rr(g, x - w / 2, y + 8, Math.max(22, w * p), 22, 11); g.fill();
  const done = k > 0.95; text(g, `${Math.round(p * 100)}%`, x + w / 2, y - 18, { size: done ? 44 : 36, align: 'right', weight: 900, color: done ? PAL.red : '#fff', font: FONTS.mono });
  g.restore(); }

// ---------------- blueprint / science mode ----------------
export function blueprintBG(g, T, o = {}) { const { a = 1, col = PAL.bp } = o; g.save(); g.globalAlpha *= a; g.setTransform(E.PX, 0, 0, E.PX, 0, 0);
  g.fillStyle = radGrad(g, 960, 540, 100, 1200, [shade(col, 0.15), col, shade(col, -0.45)]); g.fillRect(0, 0, 1920, 1080);
  g.strokeStyle = alpha(PAL.bpLine, 0.08); g.lineWidth = 1; for (let x = 0; x < 1920; x += 40) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 1080); g.stroke(); } for (let y = 0; y < 1080; y += 40) { g.beginPath(); g.moveTo(0, y); g.lineTo(1920, y); g.stroke(); }
  g.strokeStyle = alpha(PAL.bpLine, 0.18); for (let x = 0; x < 1920; x += 200) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 1080); g.stroke(); } for (let y = 0; y < 1080; y += 200) { g.beginPath(); g.moveTo(0, y); g.lineTo(1920, y); g.stroke(); }
  g.restore(); }
// a path that draws itself: pts list, k = 0..1
export function drawOn(g, pts, k, o = {}) { const { col = PAL.bpLine, w = 4, dash = null, close = false } = o; if (k <= 0) return; const seg = []; let tot = 0; for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(l); tot += l; }
  let rem = tot * clamp(k); g.save(); g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; if (dash) g.setLineDash(dash); g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length && rem > 0; i++) { const l = seg[i - 1], f = Math.min(1, rem / l); g.lineTo(lerp(pts[i - 1][0], pts[i][0], f), lerp(pts[i - 1][1], pts[i][1], f)); rem -= l; } g.stroke(); g.restore(); }
export function arrow(g, x0, y0, x1, y1, k, o = {}) { const { col = PAL.bpHi, w = 6, head = 22 } = o; if (k <= 0) return; const x = lerp(x0, x1, ease.out(k)), y = lerp(y0, y1, ease.out(k)); g.save(); g.strokeStyle = col; g.fillStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x, y); g.stroke(); const an = Math.atan2(y1 - y0, x1 - x0); g.beginPath(); g.moveTo(x + Math.cos(an) * head * 0.6, y + Math.sin(an) * head * 0.6); g.lineTo(x + Math.cos(an + 2.5) * head, y + Math.sin(an + 2.5) * head); g.lineTo(x + Math.cos(an - 2.5) * head, y + Math.sin(an - 2.5) * head); g.closePath(); g.fill(); g.restore(); }
export function label(g, str, x, y, T, o = {}) { const { t0 = 0, col = PAL.bpLine, size = 30, align = 'left', weight = 800, font = FONTS.mono } = o; const k = T - t0; if (k < 0) return; const n = Math.floor(clamp(k / 0.5) * str.length); text(g, str.slice(0, Math.max(1, n)), x, y, { size, color: col, align, weight, font }); }
export function counter(g, x, y, T, o = {}) { const { t0 = 0, t1 = 1, from = 0, to = 100, fmt = (v) => Math.round(v).toLocaleString('ru-RU').replace(/,/g, ' '), size = 120, col = PAL.bpHi, suffix = '', align = 'center', font = FONTS.mono } = o; if (T < t0 - 0.05) return; const v = lerp(from, to, ease.out(clamp((T - t0) / (t1 - t0)))); text(g, fmt(v) + suffix, x, y, { size, color: col, align, weight: 800, font }); }
