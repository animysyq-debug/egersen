"""Fetch CC0 recordings from Freesound (HQ previews) for every 'real' cue. Writes sound/real/<name>.mp3 and sound/real/credits.json"""
import json, os, re, sys, time, urllib.parse, urllib.request, html
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, 'real'); os.makedirs(OUT, exist_ok=True)
# name: (query, min_dur, max_dur)
Q = {
 'footstep_soft': ('footstep', 0.2, 2), 'footsteps_walk': ('footsteps walking concrete', 3, 15), 'footstep_heavy': ('heavy boot footstep', 0.3, 4), 'footsteps_echo': ('footsteps hall', 2, 30),
 'strain_breath': ('grunt effort', 0.3, 5), 'sigh': ('male sigh tired', 0.5, 4), 'choke': ('gasping', 0.5, 8), 'whisper_breath': ('breath exhale', 0.5, 6), 'groan': ('male groan pain', 0.5, 4),
 'growl': ('male growl', 0.3, 5), 'teeth_chatter': ('teeth chattering cold', 1, 8), 'scream': ('male scream', 0.5, 5), 'laugh_evil': ('evil laugh male', 0.8, 6), 'crowd_gasp': ('crowd gasp', 0.5, 8),
 'crowd_whisper': ('whispering', 2, 30), 'crowd_bank': ('crowd indoor', 3, 60), 'eating': ('eating chewing crunch', 1, 10), 'stomach_growl': ('stomach growl', 0.5, 5),
 'heartbeat': ('heartbeat real stethoscope', 2, 20), 'birds_city': ('sparrows', 3, 60), 'birds_chirp': ('sparrow chirp', 0.3, 6), 'birds_flock': ('pigeons flying wings', 0.5, 10), 'birds_morning': ('morning birds dawn chorus', 4, 40),
 'street_amb': ('city street ambience traffic', 5, 60), 'rain_city': ('rain', 5, 60), 'metro_amb': ('metro', 5, 90), 'store_amb': ('supermarket ambience', 5, 60), 'city_night': ('city night', 5, 90), 'factory_amb': ('warehouse', 5, 90), 'room_tone': ('room tone quiet apartment', 5, 60),
 'wind_high': ('strong wind gust', 3, 30), 'wind_soft': ('gentle breeze wind', 3, 30),
 'glass_break': ('glass window shatter', 0.5, 5), 'glass_break_small': ('picture frame glass break', 0.3, 4), 'glass_crack': ('glass crack', 0.2, 3), 'metal_tear': ('metal tearing rip', 0.5, 5), 'metal_creak': ('car metal creak', 0.5, 5),
 'car_drop': ('car door slam', 0.3, 4), 'car_alarm': ('car alarm', 2, 20), 'car_crash': ('car crash impact', 0.8, 6), 'car_pass': ('car pass by fast', 1, 8),
 'kettle_boil': ('kettle boiling whistle', 2, 20), 'sizzle': ('sizzle hot pan', 1, 8), 'can_drop': ('can drop floor', 0.2, 3), 'plate_clinks': ('plates dishes clink', 0.5, 6), 'tv_static': ('tv static noise', 1, 10), 'tv_on': ('old tv turn on', 0.3, 3),
 'keyboard_typing': ('keyboard typing', 1, 10), 'click': ('mouse click', 0.05, 1), 'finger_snap': ('finger snap', 0.1, 2), 'finger_squeak': ('finger squeak on glass', 0.3, 4), 'body_fall': ('body fall floor thud', 0.3, 4),
 'debris': ('rubble', 0.5, 8), 'ground_crack': ('concrete crack break', 0.3, 5), 'ice_crackle': ('ice cracking', 0.5, 8), 'bone_crack': ('bone crack snap', 0.1, 2), 'leaf_rustle': ('leaf rustle', 0.3, 4),
 'cloth_whoosh': ('cloth fabric whoosh', 0.2, 2), 'pin_tap': ('thumbtack cork board', 0.1, 3), 'string_stretch': ('rope', 0.2, 3), 'record_scratch': ('record scratch', 0.3, 3), 'alarm_clock': ('alarm clock beeping', 1, 15),
 'clock_tick': ('clock ticking', 3, 30), 'drip': ('water drip single', 0.1, 2), 'squeak': ('mouse squeak animal', 0.1, 2), 'stone_scrape': ('stone scrape', 0.5, 5), 'electric_hum': ('electric hum buzz', 2, 20),
}
def search(q, lo, hi):
  url = 'https://freesound.org/search/?' + urllib.parse.urlencode({'q': q, 'f': f'license:"Creative Commons 0" duration:[{lo} TO {hi}]', 's': 'Rating highest first' if False else 'score'})
  h = urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'}), timeout=40).read().decode('utf8', 'ignore')
  res = []
  for m in re.finditer(r'data-sound-id="(\d+)"\s+data-username="([^"]+)".*?data-mp3="([^"]+)".*?data-title="([^"]*)"\s+data-duration="([\d.]+)".*?data-num-downloads="(\d+)"', h, re.S):
    sid, user, mp3, title, dur, dl = m.groups(); res.append(dict(id=int(sid), user=user, mp3=mp3.replace('-lq.mp3', '-hq.mp3'), title=html.unescape(title), dur=float(dur), downloads=int(dl)))
  return res
cred = json.load(open(os.path.join(OUT, 'credits.json'))) if os.path.exists(os.path.join(OUT, 'credits.json')) else {}
for name, (q, lo, hi) in Q.items():
  if name in cred and os.path.exists(os.path.join(OUT, name + '.mp3')): continue
  try:
    r = search(q, lo, hi)
    if not r: print('NONE', name); continue
    best = max(r[:8], key=lambda x: x['downloads'])
    urllib.request.urlretrieve(best['mp3'], os.path.join(OUT, name + '.mp3'))
    cred[name] = dict(best, query=q, license='CC0 1.0', page=f"https://freesound.org/people/{best['user']}/sounds/{best['id']}/")
    print('OK', name, best['id'], best['user'], best['title'][:40], best['dur'])
  except Exception as e: print('ERR', name, e)
  json.dump(cred, open(os.path.join(OUT, 'credits.json'), 'w'), ensure_ascii=False, indent=1); time.sleep(60)
