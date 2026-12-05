// actors on sets: every set template = background → actors (keyed tracks, global time) → foreground → FX
import { E, clamp, lerp, ease, key, noise, alpha, glow } from '/engine/core.js';
import { def, TPL } from './lib/_tpl.js';
import * as K from './lib/_kit.js';
import { camOf, L } from './lib/_kit.js';
import { drawPerson, POSES, runPose, poseAt, alive, blendPose } from './lib/_rig.js';
import { exprAt, valAt } from './01_common.js';
export const SETS = {};
// actor: {who, x, y, s, view, facing, pose: 'name' | [[t,'name'],...] | {run: speed}, expr, alpha, glow, rim, light, depth, filter, reveal}
export function actorPose(T, a) {
  if (a.pose && a.pose.run != null) return runPose(T * a.pose.run * Math.PI * 2, { run: a.pose.k ?? 1 });
  let p = typeof a.pose === 'string' ? POSES[a.pose] : Array.isArray(a.pose) ? poseAt(T, a.pose, a.blend ?? 0.28) : (a.pose || POSES.stand);
  if (a.mod) p = { ...p, ...a.mod };
  return a.still ? p : alive(p, T, a.breath ?? 1, a.seed ?? 1);
}
export function drawActors(g, T, actors, ctx = {}) {
  const out = [];
  for (const a of actors || []) {
    if (a.from != null && T < a.from) { out.push(null); continue; } if (a.to != null && T > a.to) { out.push(null); continue; }
    const o = { who: a.who || 'hero', x: valAt(T, a.x, 960), y: valAt(T, a.y, 900), s: valAt(T, a.s, 1.4), view: a.view ? (typeof a.view === 'string' ? a.view : exprAt(T, a.view)) : '34', facing: a.facing != null ? (typeof a.facing === 'number' ? a.facing : +exprAt(T, a.facing)) : 1,
      pose: actorPose(T, a), expr: exprAt(T, a.expr), t: T + (a.seed || 0), light: a.light || ctx.light, rim: a.rim !== undefined ? a.rim : ctx.rim, alpha: valAt(T, a.alpha, 1), air: a.air, reveal: a.reveal, look: a.look, band: a.band, bandOn: a.bandOn, bandColor: a.bandColor, glowBody: a.glowBody, colors: a.colors, filter: a.filter, rimW: a.rimW, ghost: a.ghost, ghostW: a.ghostW };
    if (a.shadow !== false && !a.air) K.softShadow(g, o.x, o.y + 4, 110 * o.s, 16 * o.s, 0.4);
    if (a.aura) { g.save(); g.globalCompositeOperation = 'lighter'; glow(g, o.x, o.y - 200 * o.s, 320 * o.s, a.aura, a.auraA ?? 0.4); g.restore(); }
    out.push(drawPerson(g, o));
  }
  return out;
}
// generic set template
def('set', (g, t, P) => {
  const T = P.globalT, cam = camOf(t, P), S = SETS[P.set];
  if (!S) throw new Error('no set ' + P.set);
  const ctx = S.ctx ? S.ctx(T, P) : {};
  S.bg && S.bg(g, T, cam, P, ctx);
  L(g, cam, 1, (g) => { S.mid && S.mid(g, T, P, ctx); P.res = drawActors(g, T, P.actors, ctx); S.front && S.front(g, T, P, ctx, P.res); });
  S.fg && S.fg(g, T, cam, P, ctx);
  S.post && S.post(g, T, cam, P, ctx);
});
