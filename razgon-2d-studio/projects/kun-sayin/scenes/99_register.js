import { E, registerShot, text, clamp, FONTS } from '/engine/core.js';
import { TPL } from './lib/_tpl.js';
import * as K from './lib/_kit.js';
import { drawPerson, bigHead } from './lib/_rig.js';
// overlays: params.ov = [{k, at (global s), ...}] drawn after the template, in screen space
function overlay(g, t, info, o) {
  const T = info.globalT, at = o.at ?? info.shot.start, k = T - at;
  switch (o.k) {
    case 'title': K.topTitle(g, o.lines, T, { t0: at, y: o.y ?? 110, size: o.size ?? 64, hiColor: o.hc, out: o.out, mode: o.mode, stroke: o.stroke }); break;
    case 'kt': K.kText(g, o.s, o.x ?? 960, o.y ?? 540, T, { t0: at, size: o.size ?? 120, hi: o.hi, hiColor: o.hc, color: o.col, mode: o.mode || 'slam', out: o.out, stroke: o.stroke, spacing: o.sp ?? 2 }); break;
    case 'sfx': K.sfxWord(g, o.s, o.x ?? 960, o.y ?? 540, T, { t0: at, col: o.col, col2: o.col2, size: o.size ?? 150, rot: o.rot ?? -0.12, dur: o.dur ?? 1.0, seed: o.seed ?? 3 }); break;
    case 'card': K.abilityCard(g, T, { ...o, t0: at }); break;
    case 'cost': K.costMeter(g, T, { ...o, t0: at }); break;
    case 'flash': K.flashWhite(g, 1 - k / (o.dur ?? 0.3), o.col); break;
    case 'glitch': if (k >= 0 && k < (o.dur ?? 0.3)) K.glitch(g, T, o.amt ?? 1, o.seed ?? 1); break;
    case 'chroma': K.chroma(g, o.amt ?? 5); break;
    case 'vhs': K.vhs(g, T, o.amt ?? 1); break;
    case 'desat': K.desat(g, o.v ?? 1); break;
    case 'shatter': if (k >= 0) K.shatterFrame(g, clamp(k / (o.dur ?? 0.6)), o.seed ?? 3); break;
    case 'black': if (k >= 0 && k < (o.dur ?? 99)) K.tint(g, '#000', o.a ?? 1); break;
    case 'tint': K.tint(g, o.col, o.a ?? 0.3, o.op || 'source-over'); break;
    case 'half': K.halftone(g, o.a ?? 0.07); break;
    case 'vig': K.vignette(g, o.a ?? 0.6, o.col || '#000'); break;
  }
}
const ERR = new Set();
for (const s of E.shots) {
  const p = s.params || {};
  registerShot(s.id, { draw(g, t, info) {
    const fn = TPL[p.tpl];
    if (!fn) { g.fillStyle = '#301020'; g.fillRect(0, 0, E.W, E.H); text(g, 'TPL? ' + p.tpl, 960, 540, { size: 60, color: '#f66' }); return; }
    g.save(); fn(g, t, info); g.restore();
    g.setTransform(E.PX, 0, 0, E.PX, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.filter = 'none';
    for (const o of (p.ov || [])) { g.save(); overlay(g, t, info, o); g.restore(); g.setTransform(E.PX, 0, 0, E.PX, 0, 0); }
    if (p.hud !== false && p.day != null) K.hud(g, info.globalT, { day: p.day, ab: p.ab || '', col: p.abCol || K.PAL.cyan, time: p.time || '06:00', a: p.hudA ?? 0.92 });
  } });
}
