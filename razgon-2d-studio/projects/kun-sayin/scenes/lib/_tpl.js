// template registry: shots in shots.json name a template (params.tpl) + params; overlays are global-timed
export const TPL = {};
export const def = (name, fn) => { TPL[name] = fn; };
