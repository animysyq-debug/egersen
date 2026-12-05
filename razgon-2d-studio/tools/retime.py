# retime.py — insert dramatic silences into the voiceover (only between words, 12 ms crossfades)
import json, re, subprocess, sys, numpy as np, soundfile as sf
P = sys.argv[1]
INSERTS = [  # (original time s, added silence s, reason)
  (19.20, 1.00, "06:00 drop: total silence before the fall"),
  (27.30, 1.50, "title card shatter + VHS rewind 47->1"),
  (152.50, 0.80, "day 7: dead silence, only the clock ticks"),
  (192.20, 1.00, "hook end: riser -> DUNK -> 1 s black"),
  (313.70, 1.00, "day 28: darkness before the footstep"),
]
raw = subprocess.run(["ffmpeg","-v","error","-i",f"{P}/input/voice_orig.mp3","-ac","1","-ar","48000","-f","f32le","-"],capture_output=True).stdout
x = np.frombuffer(raw, np.float32).copy(); sr = 48000; xf = int(0.012*sr)
out = []; pos = 0
for t, add, _ in INSERTS:
    i = int(t*sr); a = x[pos:i].copy()
    a[-xf:] *= np.linspace(1,0,xf)              # fade the edge into the silence
    out += [a, np.zeros(int(add*sr), np.float32)]
    pos = i
    x[pos:pos+xf] *= np.linspace(0,1,xf)
out.append(x[pos:])
y = np.concatenate(out); sf.write(f"{P}/input/voice.wav", y, sr, subtype="PCM_24")
def f(t): return t + sum(add for p, add, _ in INSERTS if t >= p)
json.dump({"inserts":[{"at":p,"add":a,"why":w} for p,a,w in INSERTS],"note":"new = old + sum(add for inserts with at <= old)"}, open(f"{P}/timeline/retime_map.json","w"), indent=1, ensure_ascii=False)
# words from the AI timeline + the words the timeline missed (found with faster-whisper small, kk)
words=[]
for line in open(f"{P}/input/timeline.txt",encoding="utf8"):
    for w,s in re.findall(r"(\S+)\[([\d.]+)\]", line.split("]",1)[1] if "]" in line else ""):
        words.append([float(s), w])
for s,w in [(18.6,"Үш."),(150.8,"Нан."),(321.4,"«Табылдың»,"),(321.7,"—деді ол."),(324.24,"Ол"),(324.52,"саған"),(324.74,"күнді айтып"),(325.24,"кетті."),(326.22,"Қырық"),(326.6,"жетінші"),(326.92,"күн.")]:
    words.append([s,w])
words.sort()
W=[]
for k,(s,w) in enumerate(words):
    e = min(words[k+1][0] if k+1<len(words) else s+0.6, s+0.9)
    W.append({"word":w,"start":round(f(s),3),"end":round(f(e)-0.02,3),"orig":s})
json.dump({"words":W}, open(f"{P}/timeline/words.json","w"), ensure_ascii=False, indent=0)
print("dur", len(y)/sr, "words", len(W))
