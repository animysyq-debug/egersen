"""Project mixer for «Күн сайын жаңа қабілет»: voice + real CC0 recordings + procedural design SFX + ambience beds + score.
  python sound/mix_kun.py [--video build/video_silent.mp4] [--out out/final.mp4]
Voice normalised to −16 LUFS; music ducked under voice (sidechain), hard stops at intrigue moments; master −14 LUFS, TP ≤ −1 dBTP.
"""
import argparse, json, os, subprocess, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); P = os.path.dirname(HERE); KIT = os.path.abspath(os.path.join(P, '..', '..'))
sys.path.insert(0, os.path.join(KIT, 'audio')); sys.path.insert(0, os.path.join(KIT, 'tools'))
from dsp import SR, secs, db, rms_db, place, write_wav, as_stereo, lp, hp, reverb, sine, expdec, noise
from common import load_audio
import sfx as SFX, music as MUSIC
import pyloudnorm as pyln
METER = pyln.Meter(SR)
REAL = os.path.join(HERE, 'real')
_cache = {}
def real(name):
  p = os.path.join(REAL, name + '.mp3')
  if not os.path.exists(p): return None
  if name not in _cache:
    x = load_audio(p, sr=SR, mono=False).astype(np.float32); x = x - lp(x, 30)
    if name.startswith('crowd_'):  # walla: muffle so no individual words are intelligible (checked with Whisper)
      x = reverb(lp(lp(x, 450, 4), 450, 4), size=2.2, wet=0.5); x = x[::-1].copy() if name == 'crowd_whisper' else x
    pk = np.abs(x).max() + 1e-9; _cache[name] = x / pk * db(-1)
  return _cache[name].view(A)
class A(np.ndarray):
  """stereo clip whose + pads the shorter operand (so cue recipes can layer sounds of different lengths)"""
  def __add__(self, o):
    if isinstance(o, np.ndarray) and o.ndim == 2 and len(o) != len(self):
      n = max(len(self), len(o)); r = np.zeros((n, 2), np.float32); r[:len(self)] += np.asarray(self); r[:len(o)] += np.asarray(o); return r.view(A)
    return np.ndarray.__add__(self, o)
  __radd__ = __add__
def proc(name, **kw): return as_stereo(SFX.make(name, **{k: v for k, v in kw.items() if v is not None})).view(A)
def trim(x, dur, fo=0.05):
  x = x[:secs(dur)].copy(); f = min(secs(fo), len(x) // 2)
  if f > 0: x[-f:] *= np.linspace(1, 0, f)[:, None]
  return x.view(A)
def first_onset(x, thr_db=-30):
  e = np.abs(x).mean(1); i = np.argmax(e > db(thr_db)); return x[max(0, i - secs(0.01)):]
def heartbeat(rate=1.0, dur=4.0):
  x = real('heartbeat')
  if x is None: return proc('heartbeat', dur=dur)
  y = x[secs(1.0):secs(1.0 + dur / rate)]
  if rate != 1.0: idx = np.clip((np.arange(int(len(y) / rate)) * rate).astype(int), 0, len(y) - 1); y = y[idx]
  return trim(y, dur)
# ---------- cue name → sound ----------
def make_cue(nm):
  R = real
  def pick(r, fallback, dur=None, onset=True):
    x = R(r)
    if x is not None: x = first_onset(x) if onset else x; return trim(x, dur) if dur else x
    return fallback() if callable(fallback) else fallback
  m = {
    'alarm_beep': lambda: pick('alarm_clock', lambda: proc('phonebuzz'), 2.0), 'alarm_soft': lambda: proc('buzz', dur=1.2) * 0.6,
    'bass_drop': lambda: proc('impact', pitch=0.6), 'bass_hit': lambda: proc('impact', dur=2.0), 'braam': lambda: proc('stinger', dur=3.0), 'braam_small': lambda: proc('stinger', dur=1.8) * 0.7,
    'birds_chirp': lambda: pick('birds_chirp', lambda: pick('birds_morning', None, 1.5), 1.5), 'birds_city': lambda: pick('birds_city', lambda: pick('birds_morning', None, 6), 6),
    'birds_flock': lambda: pick('birds_flock', None, 4), 'birds_morning': lambda: pick('birds_morning', None, 8, onset=False),
    'body_fall': lambda: pick('body_fall', lambda: proc('hit', pitch=0.6), 1.5), 'bone_crack': lambda: pick('bone_crack', lambda: proc('hit', pitch=1.6)),
    'can_drop': lambda: pick('can_drop', None, 1.0), 'car_alarm': lambda: pick('car_alarm', lambda: proc('phonering'), 4.0, onset=False), 'car_crash': lambda: pick('car_crash', lambda: proc('impact') + pick('glass_break', 0, 2) * 0.6, 3.0),
    'car_drop': lambda: pick('car_drop', lambda: proc('hit', pitch=0.5), 1.0), 'car_pass': lambda: pick('car_pass', lambda: proc('carpass'), 3.0),
    'card_flick_fast': lambda: proc('swish', dur=0.2), 'card_whoosh': lambda: proc('whoosh', dur=0.5, pitch=1.3), 'choir_hit': lambda: proc('stinger', minor=False), 'choir_swell': lambda: proc('shimmer', dur=3.0),
    'choke': lambda: pick('choke', lambda: pick('whisper_breath', None, 2.5), 2.5), 'click': lambda: pick('click', lambda: proc('pop')), 'clock_tick_fast': lambda: proc('clock', dur=5.0, rate=8.0),
    'clock_tick_room': lambda: pick('clock_tick', lambda: proc('clock', dur=4.0), 6.0, onset=False), 'clock_wind': lambda: proc('counter', dur=1.2), 'cloth_whoosh': lambda: pick('cloth_whoosh', lambda: proc('swish', pitch=0.7)),
    'counter_roll': lambda: proc('counter', dur=2.5), 'crowd_bank': lambda: pick('crowd_bank', lambda: proc('murmur'), 3.0, onset=False), 'crowd_gasp': lambda: pick('crowd_gasp', lambda: proc('murmur', dur=1.5), 2.0),
    'crowd_whisper': lambda: pick('crowd_whisper', lambda: proc('murmur'), 4.0, onset=False), 'dark_drone': lambda: lp(proc('hum', dur=5.0), 400) * 1.5, 'debris': lambda: pick('debris', lambda: pick('ground_crack', None, 2), 2.0),
    'debris_settle': lambda: pick('debris', lambda: pick('ground_crack', None, 2), 2.0) * 0.5, 'drip': lambda: pick('drip', lambda: proc('pop', pitch=0.6)), 'eating': lambda: pick('eating', None, 2.0),
    'ecg_beep': lambda: proc('blip', pitch=1.4), 'factory_amb': lambda: None, 'finger_snap': lambda: pick('finger_snap', lambda: proc('pop'), 0.6), 'finger_squeak': lambda: pick('finger_squeak', lambda: pick('squeak', None, 0.6), 1.2),
    'fire_whoosh': lambda: proc('whoosh', dur=1.0, pitch=0.6) + lp(proc('rain', dur=1.0), 2000) * 0.3, 'flip_clock': lambda: proc('tick', pitch=0.6) + np.pad(proc('tick', pitch=0.8), ((secs(0.06), 0), (0, 0)))[:secs(0.12)] * 0.6,
    'footstep_echo': lambda: reverb(pick('footstep_heavy', lambda: proc('footstep'), 0.5), size=2.5, wet=0.45), 'footstep_heavy': lambda: pick('footstep_heavy', lambda: proc('footstep'), 0.6), 'footstep_soft': lambda: pick('footstep_soft', lambda: proc('footstep'), 0.5) * 0.7,
    'freeze_crack': lambda: proc('freeze', dur=1.5) * 0.6 + pick('ice_crackle', 0, 1.5) * 0.5, 'glass_break': lambda: pick('glass_break', None), 'glass_break_small': lambda: pick('glass_break_small', None), 'glass_crack': lambda: pick('glass_crack', None, 1.0),
    'glitch': lambda: proc('glitch'), 'groan': lambda: pick('groan', lambda: pick('sigh', None), 2.0), 'ground_crack': lambda: pick('ground_crack', None) + proc('impact', pitch=0.7) * 0.6, 'growl': lambda: pick('growl', lambda: lp(pick('sigh', None), 500) * 2, 2.0),
    'heartbeat': lambda: heartbeat(1.0), 'heartbeat_far': lambda: lp(heartbeat(1.0, 4), 300), 'heartbeat_fast': lambda: heartbeat(1.7, 3.5), 'heartbeat_irregular': lambda: np.concatenate([heartbeat(1.0, 1.2), heartbeat(1.6, 0.8), np.zeros((secs(0.5), 2), np.float32), heartbeat(1.2, 1.4)]),
    'heartbeat_slow': lambda: heartbeat(0.8, 4.5), 'hum_glow': lambda: proc('hum', dur=2.5) * 0.5, 'ice_crack': lambda: pick('ice_crackle', None, 1.5) + proc('hit', pitch=1.5) * 0.4, 'ice_crackle': lambda: pick('ice_crackle', None, 2.5),
    'impact': lambda: proc('impact'), 'impact_huge': lambda: proc('impact', pitch=0.75) + proc('hit', pitch=0.6) * 0.7, 'kettle_boil': lambda: pick('kettle_boil', None, 3.5, onset=False), 'keyboard_typing': lambda: pick('keyboard_typing', None, 2.5),
    'laugh_evil': lambda: pick('laugh_evil', None, 3.0), 'leaf_rustle': lambda: pick('leaf_rustle', None), 'low_whoosh': lambda: proc('whoosh', dur=1.2, pitch=0.55), 'metal_creak': lambda: pick('metal_creak', None, 1.6),
    'metal_tear': lambda: pick('metal_tear', lambda: pick('metal_creak', None, 1.2) + pick('glass_crack', 0, 0.8) * 0.4, 1.6), 'meter_fill': lambda: proc('counter', dur=1.0) * 0.7, 'metro_amb': lambda: None, 'music_cut': lambda: None,
    'news_sting': lambda: proc('stinger', minor=False, dur=2.0), 'orb_hum': lambda: proc('hum', dur=3.0) * 0.6, 'orbs_release': lambda: proc('shimmer', dur=3.0) + proc('whoosh', dur=1.5, pitch=0.8), 'pin_tap': lambda: pick('pin_tap', lambda: proc('pop', pitch=0.7)),
    'plate_clinks': lambda: pick('plate_clinks', lambda: proc('ding', pitch=2.0) * 0.4, 1.5), 'pop_soft': lambda: proc('pop'), 'power_down': lambda: proc('slowmo'), 'power_up': lambda: proc('powerup'), 'rain_city': lambda: None,
    'record_scratch': lambda: pick('record_scratch', None), 'reveal_hit': lambda: proc('stinger', dur=3.0) + proc('impact') * 0.6, 'reverse_swell': lambda: proc('freeze', dur=1.5), 'riser_big': lambda: proc('riser', dur=3.0), 'riser_short': lambda: proc('riser', dur=1.3),
    'room_tone_bath': lambda: None, 'room_tone_morning': lambda: None, 'room_tone_night': lambda: None, 'rumble_low': lambda: proc('impact', pitch=0.45), 'scan_sweep': lambda: proc('riser', dur=0.8, pitch=1.6) * 0.5, 'scanner': lambda: proc('buzz', dur=1.0) * 0.5,
    'scream': lambda: pick('scream', None, 1.5), 'shimmer': lambda: proc('shimmer'), 'shrink_whoosh': lambda: proc('whoosh', dur=1.5, pitch=1.8) + proc('slowmo') * 0.4, 'sigh': lambda: pick('sigh', None), 'silence': lambda: None, 'silence_tone': lambda: None,
    'sizzle': lambda: pick('sizzle', None, 2.0), 'slowmo_whoosh': lambda: proc('slowmo'), 'sonic_boom': lambda: proc('impact', pitch=0.9) + proc('thunder', dur=2.0) * 0.6, 'squeak': lambda: pick('squeak', None), 'stamp': lambda: proc('hit', pitch=0.8),
    'sting_short': lambda: proc('stinger', dur=1.5) * 0.8, 'stomach_growl': lambda: pick('stomach_growl', None), 'stone_scrape': lambda: pick('stone_scrape', None, 2.0), 'store_amb': lambda: None, 'strain_breath': lambda: pick('strain_breath', lambda: pick('whisper_breath', None, 2), 2.0),
    'street_amb': lambda: None, 'string_stretch': lambda: pick('string_stretch', lambda: proc('swish', pitch=0.5) * 0.5, 0.8), 'success_chime': lambda: proc('ding'), 'suck': lambda: proc('freeze', dur=0.8), 'synapse_zap': lambda: proc('glitch') * 0.7,
    'teeth_chatter': lambda: pick('teeth_chatter', None), 'teleport_zap': lambda: proc('glitch') + proc('shimmer', dur=1.0) * 0.5, 'thud_soft': lambda: proc('kick'), 'tick': lambda: proc('tick'), 'time_stop': lambda: proc('freeze'),
    'tinnitus': lambda: (sine(4200, secs(2.0)) * expdec(secs(2.0), 0.9) * 0.15)[:, None].repeat(2, 1).astype(np.float32), 'tv_on': lambda: pick('tv_on', lambda: proc('flash')), 'tv_static': lambda: pick('tv_static', None, 1.5, onset=False) * 0.6,
    'ui_blip': lambda: proc('blip'), 'ui_blip_many': lambda: proc('counter', dur=1.5), 'ui_draw': lambda: proc('swish', pitch=1.6) * 0.5, 'ui_error': lambda: proc('buzz', dur=0.35), 'ui_glow': lambda: proc('shimmer', dur=1.5) * 0.7,
    'vhs_rewind': lambda: proc('slowmo') + proc('glitch') * 0.4, 'whisper_breath': lambda: pick('whisper_breath', None, 2.0), 'whoosh': lambda: proc('whoosh'), 'whoosh_big': lambda: proc('whoosh', dur=1.2, pitch=0.7),
    'wind_cold': lambda: pick('wind_soft', lambda: proc('wind'), 4.0, onset=False), 'wind_fall': lambda: pick('wind_high', lambda: proc('wind'), 5.0, onset=False), 'wind_high': lambda: pick('wind_high', lambda: proc('wind'), 4.0, onset=False),
    'wind_soft': lambda: pick('wind_soft', lambda: proc('wind'), 4.0, onset=False), 'wind_whoosh_pass': lambda: proc('whoosh', dur=1.5, pitch=0.6), 'world_shift': lambda: proc('glitch') * 0.8 + proc('impact', pitch=0.6) * 0.7, 'zap': lambda: proc('glitch'),
    'whoosh_soft': lambda: proc('whoosh') * 0.5, 'fall_whistle': lambda: proc('whistle', dur=2.0) * 0.6 + proc('wind', dur=2.0) * 0.4, 'city_night': lambda: None, 'swish': lambda: proc('swish'), 'impact_soft': lambda: proc('hit') * 0.5, 'sonic': lambda: proc('impact'),
  }
  f = m.get(nm)
  if f is not None:
    _f = f; f = lambda: (lambda r: None if r is None or isinstance(r, (int, float)) else np.ascontiguousarray(r, np.float32))(_f())
  if f is None:
    try: return proc(nm)
    except Exception: print('  ! no sound for', nm); return None
  return f()
def mixsum(*xs):
  xs = [as_stereo(x) for x in xs if x is not None and not isinstance(x, (int, float))]
  n = max(len(x) for x in xs); out = np.zeros((n, 2), np.float32)
  for x in xs: out[:len(x)] += x
  return out
# ---------- ambience beds (real recordings) ----------
AMB = [ # start, end, file, gain dB
  (0.0, 15.0, 'wind_high', -18), (20.3, 26.1, 'wind_high', -14), (37.6, 45.0, 'room_tone', -24), (42.8, 51.0, 'room_tone', -26), (69.0, 72.0, 'room_tone', -26),
  (73.8, 98.6, 'street_amb', -22), (100.4, 116.0, 'street_amb', -22), (129.1, 134.2, 'store_amb', -20), (136.9, 140.4, 'room_tone', -26), (141.2, 146.3, 'room_tone', -24), (147.1, 153.0, 'birds_city', -16),
  (155.0, 172.4, 'room_tone', -22), (199.1, 208.5, 'metro_amb', -18), (248.2, 251.1, 'street_amb', -22), (251.1, 254.0, 'street_amb', -24), (265.1, 276.0, 'street_amb', -24),
  (287.7, 289.0, 'rain_city', -16), (333.6, 346.8, 'wind_high', -16), (349.6, 360.7, 'wind_high', -12), (360.7, 413.5, 'wind_soft', -22), (413.5, 435.6, 'room_tone', -24), (437.2, 446.4, 'city_night', -18),
  (453.0, 460.1, 'room_tone', -22), (460.1, 491.9, 'factory_amb', -20), (494.4, 508.5, 'factory_amb', -22), (510.3, 534.6, 'birds_morning', -20),
]
# ---------- score plan (sections start on their own downbeat) and hard stops ----------
MUSIC_PLAN = [
  (0.0, 15.0, 'epic', 0.7), (20.3, 26.1, 'action', 0.9), (26.1, 36.8, 'epic', 0.85), (36.8, 72.0, 'mystery', 0.5), (72.0, 98.6, 'action', 0.65), (98.6, 136.3, 'action', 0.85), (136.3, 155.0, 'playful', 0.6),
  (170.6, 193.9, 'tension', 0.65), (196.6, 202.8, 'wonder', 0.5), (202.8, 223.5, 'tension', 0.8), (223.5, 243.9, 'dark', 0.55), (244.5, 251.75, 'wonder', 0.6), (254.0, 284.4, 'mystery', 0.55),
  (285.0, 293.6, 'wonder', 0.5), (293.6, 316.0, 'dark', 0.6), (323.4, 333.6, 'dark', 0.85), (333.6, 344.0, 'epic', 0.8), (349.6, 357.1, 'action', 0.9), (357.1, 398.6, 'wonder', 0.5), (398.6, 404.9, 'sad', 0.45),
  (404.9, 413.5, 'hopeful', 0.6), (413.5, 446.4, 'mystery', 0.6), (446.4, 451.5, 'epic', 0.75), (460.1, 477.9, 'tension', 0.75), (477.9, 491.9, 'epic', 1.0), (494.5, 508.5, 'triumph', 0.6),
  (508.5, 553.4, 'hopeful', 0.5), (553.4, 558.4, 'tension', 0.8),
]
def score(total):
  out = np.zeros((secs(total) + secs(4), 2), np.float32)
  for i, (st, en, mood, it) in enumerate(MUSIC_PLAN):
    y = as_stereo(MUSIC.render_section(mood, it, en - st + 1.5, seed=11 + i * 7))
    y = y * db(-20 - rms_db(y))
    fin = secs(0.03 if i and abs(MUSIC_PLAN[i - 1][1] - st) > 0.1 else 0.6); y[:fin] *= np.linspace(0, 1, fin)[:, None]
    nxt = MUSIC_PLAN[i + 1][0] if i + 1 < len(MUSIC_PLAN) else total
    if abs(nxt - en) < 0.05: L = secs(en - st + 0.8); y = y[:L]; fo = secs(0.8)   # crossfade into the next section
    else: L = secs(en - st + 0.04); y = y[:L]; fo = secs(0.04)                     # hard stop on the cut
    y[-fo:] *= np.linspace(1, 0, fo)[:, None]
    place(out, y, secs(st))
  return out[:secs(total)]
def envelope(x, att=0.02, rel=0.35):
  e = np.abs(x).mean(1); k = secs(0.01); e = np.convolve(e, np.ones(k) / k, 'same')
  thr = db(-38); a = (e > thr).astype(np.float32); out = np.zeros_like(a); ga, gr = np.exp(-1 / (att * SR)), np.exp(-1 / (rel * SR)); s = 0.0
  # vectorised-ish one-pole on a decimated signal
  dec = 48; ad = a[::dec]; od = np.zeros_like(ad); ga, gr = np.exp(-dec / (att * SR)), np.exp(-dec / (rel * SR))
  for i, v in enumerate(ad): s = ga * s + (1 - ga) * v if v > s else gr * s + (1 - gr) * v; od[i] = s
  return np.repeat(od, dec)[:len(x)]
def lufs(x): return METER.integrated_loudness(x.astype(np.float64))
def main():
  ap = argparse.ArgumentParser(); ap.add_argument('--video'); ap.add_argument('--out'); a = ap.parse_args()
  story = json.load(open(os.path.join(P, 'story', 'shots.json'), encoding='utf-8')); total = story['duration']; n = secs(total)
  voice = load_audio(os.path.join(P, 'input', 'voice.wav'), sr=SR, mono=False).astype(np.float32)
  voice = np.concatenate([voice, np.zeros((max(0, n - len(voice)), 2), np.float32)])[:n]
  voice = voice - lp(voice, 70); voice *= db(-16 - lufs(voice)); print(f'voice → {lufs(voice):.1f} LUFS')
  env = envelope(voice)
  # music
  mus = score(total); mus *= db(-23 - lufs(mus[np.abs(mus).mean(1) > 1e-4]) if np.any(np.abs(mus) > 1e-4) else 0)
  mus *= db(-9 * env)[:, None]
  # ambience
  bed = np.zeros((n, 2), np.float32)
  for st, en, nm, g in AMB:
    x = real(nm)
    if x is None: x = proc({'rain_city': 'rain', 'city_night': 'city', 'metro_amb': 'murmur', 'factory_amb': 'roomtone', 'birds_city': 'wind'}.get(nm, 'roomtone'), dur=6.0)
    L = secs(en - st); off = secs(np.random.default_rng(int(st)).uniform(0, max(0.01, len(x) / SR - 1)))
    loop = np.concatenate([x[off:]] + [x] * int(np.ceil(L / len(x)) + 1))[:L].copy(); f = min(secs(0.5), L // 3)
    loop[:f] *= np.linspace(0, 1, f)[:, None]; loop[-f:] *= np.linspace(1, 0, f)[:, None]; place(bed, loop, secs(st), db(g))
  bed *= db(4 - 6 * env)[:, None]
  # sfx
  hits = np.zeros((n, 2), np.float32); cache = {}; miss = set()
  for c in story['sfx']:
    nm = c['name']
    if nm not in cache: cache[nm] = make_cue(nm)
    x = cache[nm]
    if x is None: miss.add(nm); continue
    place(hits, x, secs(c['t']), db(c.get('gain', -8) + 2))
  # auto layer: punctuate every cut and every on-screen text / comic word / card so nothing lands silently
  ts = np.array(sorted(c['t'] for c in story['sfx'])); auto = 0
  def free(t, w): return not np.any(np.abs(ts - t) < w)
  VAR = {}
  def var(nm, k, fn):
    if (nm, k) not in VAR: VAR[(nm, k)] = np.asarray(fn(), np.float32)
    return VAR[(nm, k)]
  for i, sh in enumerate(story['shots']):
    SP = sh["params"]; tpl = SP.get('tpl'); quiet = tpl == 'black' or any(c[0] in ('silence', 'silence_tone', 'music_cut') for c in [(q['name'],) for q in story['sfx'] if abs(q['t'] - sh['start']) < 0.3])
    if i and not quiet and free(sh['start'], 0.22):
      k = i % 4; x = var('cut', k, lambda: proc('swish', pitch=[0.8, 1.0, 1.25, 0.9][k], seed=40 + k) + (proc('whoosh', dur=0.45, pitch=1.4, seed=50 + k) * 0.5 if k % 2 else 0))
      place(hits, x, secs(max(0, sh['start'] - 0.08)), db(-13)); auto += 1
    for j, o in enumerate(SP.get("ov", [])):
      at = o.get('at', sh['start']); kk = (i + j) % 3; g = None
      if o['k'] == 'sfx' and free(at, 0.12): x = var('sfxw', kk, lambda: proc('impact', dur=1.2, pitch=[1.1, 0.9, 1.3][kk], seed=60 + kk) + proc('pop', pitch=0.7) * 0.8 + proc('hit', pitch=1.2) * 0.7); g = -5
      elif o['k'] == 'kt' and free(at, 0.12): x = var('kt', kk, lambda: proc('hit', pitch=[1.0, 0.85, 1.2][kk], seed=70 + kk) + proc('impact', dur=1.0, pitch=1.4, seed=75) * 0.45); g = -11
      elif o['k'] == 'title' and free(at, 0.12): x = var('title', kk, lambda: proc('swish', pitch=1.5, seed=80 + kk) * 0.8 + proc('tick', pitch=1.3) * 0.6); g = -15
      elif o['k'] == 'card' and free(at, 0.12): x = var('card', 0, lambda: proc('whoosh', dur=0.5, pitch=1.3) + proc('blip')); g = -9
      elif o['k'] == 'cost' and free(at, 0.12): x = var('cost', 0, lambda: proc('counter', dur=1.0) * 0.7); g = -13
      elif o['k'] == 'flash' and free(at, 0.12): x = var('flash', 0, lambda: proc('flash')); g = -9
      elif o['k'] == 'glitch' and free(at, 0.12): x = var('glitch', kk, lambda: proc('glitch', seed=90 + kk)); g = -11
      if g is not None: place(hits, x, secs(at), db(g)); auto += 1
  print('auto accents added:', auto)
  hits *= db(-2 * env)[:, None]
  print('cues with no sound (intentional silence):', sorted(miss))
  mix = voice + mus + bed + hits * db(1.5)
  mix = mix - lp(mix, 25)
  raw = os.path.join(P, 'build', 'mix_raw.wav'); write_wav(raw, mix); print(f'pre-master {lufs(mix):.1f} LUFS, peak {20*np.log10(np.abs(mix).max()+1e-9):.1f} dBFS')
  out_wav = os.path.join(P, 'build', 'mix.wav')
  subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', raw, '-af', 'alimiter=limit=0.78:attack=3:release=60:level=disabled,loudnorm=I=-14:TP=-2.2:LRA=13:linear=false', '-ar', str(SR), out_wav], check=True)
  stems = dict(voice=voice, music=mus, amb=bed, sfx=hits * db(1.5))
  for k, v in stems.items(): write_wav(os.path.join(P, 'build', f'stem_{k}.wav'), v)
  print('wrote', out_wav)
  if a.video:
    out = a.out or os.path.join(P, 'out', 'kun_sayin_qabilet_1080p.mp4'); os.makedirs(os.path.dirname(out), exist_ok=True)
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', a.video, '-i', out_wav, '-map', '0:v:0', '-map', '1:a:0', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-ar', '48000', '-shortest', '-movflags', '+faststart', out], check=True)
    print('FINAL:', out)
if __name__ == '__main__': main()
