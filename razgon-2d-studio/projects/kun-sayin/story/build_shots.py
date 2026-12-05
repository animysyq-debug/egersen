# build_shots.py — the shot list (single source of truth). Writes story/shots.json + story/shotlist.md
# Times are on the RETIMED voiceover (timeline/retime_map.json). Each shot: start, template, size, description, params.
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
SH = []; SFX = []; CTX = {}
def day(n, ab='', col='#46f0ff', time='06:00'): CTX.update(day=n, ab=ab, abCol=col, time=time)
def s(t, tpl, fsize='', desc='', tr=None, sfx=(), mb=0, **p):
    q = {k: v for k, v in CTX.items()}; q.update(p); q['tpl'] = tpl
    SH.append(dict(t=round(t, 3), size=fsize, desc=desc, tr=tr, p=q, mb=mb))
    for c in sfx: SFX.append(dict(t=round(t + c[1], 3) if len(c) > 2 and c[2] == 'rel' else round(c[1], 3), name=c[0], gain=c[3] if len(c) > 3 else (c[2] if len(c) > 2 and c[2] != 'rel' else -6)))
def fx(name, t, gain=-6): SFX.append(dict(t=round(t, 3), name=name, gain=gain))
C = lambda cx=960, cy=540, z=1.0, r=0.0: dict(cx=cx, cy=cy, z=z, r=r)
def cam(*keys):  # cam((0, C(...)), (1, C(...)))
    return [[k, v] for k, v in keys]
AB = dict(invis='#7fe8ff', strength='#ff7a2a', speed='#ffd23a', glow='#fff1a0', nopain='#ff6f8f', birds='#9ef07a', none='#9a9aa8', mind='#c77dff', tele='#3affc8', time='#9fb4ff', shrink='#7affb0', hear='#5ad1ff', fly='#ffe08a', hunter='#ff2b3b', gold='#ffc94a')
TITLE = lambda at, *lines, **kw: dict(k='title', at=at, lines=[list(l) if isinstance(l, (list, tuple)) else [l, None] for l in lines], **kw)
KT = lambda at, s, **kw: dict(k='kt', at=at, s=s, **kw)
SFXW = lambda at, s, **kw: dict(k='sfx', at=at, s=s, **kw)
exec(open(os.path.join(HERE, 'shots_hook.py'), encoding='utf8').read())
for f in sorted(os.listdir(HERE)):
    if f.startswith('shots_') and f != 'shots_hook.py' and f.endswith('.py'): exec(open(os.path.join(HERE, f), encoding='utf8').read())
END = 563.0
SH.sort(key=lambda x: x['t'])
shots = []
for i, x in enumerate(SH):
    e = SH[i + 1]['t'] if i + 1 < len(SH) else END
    if e - x['t'] < 0.15: print('WARNING tiny shot', x['t'], x['p']['tpl'])
    sh = dict(id=f"s{i+1:03d}", start=x['t'], end=round(e, 3), line=x['desc'], scene=x['desc'], params=x['p'])
    if x['tr']: sh['in'] = x['tr']
    if x['mb']: sh['mb'] = x['mb']
    shots.append(sh)
json.dump(dict(title='Егер күн сайын жаңа қабілетке ие болсаң ше?', duration=END, shots=shots, sfx=sorted(SFX, key=lambda c: c['t'])), open(os.path.join(HERE, 'shots.json'), 'w'), ensure_ascii=False, indent=1)
with open(os.path.join(HERE, 'shotlist.md'), 'w', encoding='utf8') as f:
    f.write('# Shot list — «Егер күн сайын жаңа қабілетке ие болсаң ше?»\n\nУақыт retime-дан кейінгі дауыс бойынша. Камера/кадр/переход/SFX — әр жол бір кадр.\n\n| # | Уақыт | Ұзақ. | Кадр | Не көрінеді / әрекет | Шаблон | Переход | Күн |\n|---|---|---|---|---|---|---|---|\n')
    for s_ in shots:
        tr = s_.get('in', {}).get('type', 'cut')
        f.write(f"| {s_['id']} | {s_['start']:.2f} | {s_['end']-s_['start']:.2f} | {[x for x in SH if x['t']==s_['start']][0]['size']} | {s_['line']} | {s_['params']['tpl']} | {tr} | {s_['params'].get('day','')} |\n")
d = [s_['end'] - s_['start'] for s_ in shots]
print(len(shots), 'shots; median %.2f s; hook(<196.6) %d shots' % (sorted(d)[len(d)//2], sum(1 for s_ in shots if s_['start'] < 196.6)), '; sfx', len(SFX))
