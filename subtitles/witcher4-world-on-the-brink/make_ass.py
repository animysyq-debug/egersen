#!/usr/bin/env python3
"""Build the Kazakh ASS subtitles for The Witcher IV — World on the Brink."""
import sys, os

OUT = sys.argv[1]
FONTDIR = sys.argv[2]
EMBED = len(sys.argv) > 3 and sys.argv[3] == "embed"

def ts(t):
    cs = int(round(t * 100))
    h, cs = divmod(cs, 360000)
    m, cs = divmod(cs, 6000)
    s, cs = divmod(cs, 100)
    return f"{h}:{m:02d}:{s:02d}.{cs:02d}"

# Narration (Ciri, voice-over): soft "breathing" reveal — letters settle in while fading
NARR = r"{\fad(380,420)\fsp6\t(0,750,0.5,\fsp1.2)}"
# On-screen speech: plain cinematic fade
SPEAK = r"{\fad(260,320)}"

# (start, end, style, text)  — timings from Whisper large-v3 word stamps, checked twice
LINES = [
    # Ciri — narration
    (10.00, 13.40, "Ciri", "Дүниеге зұлмат өзгеріс төніп тұр."),
    (17.05, 21.40, "Ciri", "Жан-жағымнан көрерім де, сезерім де — азап."),
    (23.25, 26.50, "Ciri", "Қай жаққа барсам да — қасірет."),
    (29.05, 33.25, "Ciri", "Қорқыныш... Бір-ақ түрлі қорқыныш —"),
    (33.30, 38.90, "Ciri", "жоқ-жітік шаруаның да,\\Nдәулетті графиняның да көзінде."),
    (41.80, 44.75, "Ciri", "Қорқыныш болмаса —"),
    (44.80, 50.20, "Ciri", "сананы улайтын ессіздік."),
    (54.30, 57.90, "Ciri", "Айналаның бәрі өзгеріп кеткендей..."),
    (58.90, 61.80, "Ciri", "...кері қайтар жол қалмағандай."),
    (102.35, 106.70, "Ciri", "Аумалы-төкпелі бұл дүниеге\\Nтаңдаулы жан керек емес."),
    (109.35, 113.90, "Ciri", "Оған іске кірісуді\\Nөзі таңдайтын жан керек."),
    (117.20, 121.50, "Ciri", "Бір жанды құтқарып, сосын — келесісін."),
    (123.85, 126.70, "Ciri", "Қала, ауыл, орман."),
    (127.90, 130.80, "Ciri", "Құбыжықтарды бірінен соң бірін жайрату."),
    (131.35, 136.00, "Ciri", "Өздері таңдаған жолмен алға аттану."),
    (137.55, 141.00, "Ciri", "Ведьмактардың ісі — осы."),
    # Geralt — on screen
    (155.80, 158.50, "Geralt", "Бұл жолды өзің таңдадың."),
    (159.15, 162.70, "Geralt", "Енді оған өз мәніңді дарыт."),
    # echo of the opening line
    (176.25, 179.80, "Ciri", "Дүниеге зұлмат өзгерістер төніп тұр."),
    # Aurelia — on screen
    (193.15, 197.50, "Aurelia", "Біз дүниені өзгертуге тиіспіз."),
    (204.35, 208.40, "Aurelia", "Әйтпесе сұмдықтар бізді жалмап қояды."),
]

HEADER = """[Script Info]
; Ведьмак IV — «Әлем шыңырау шетінде» | қазақша субтитр
Title: The Witcher IV — World on the Brink (қазақша)
Original Translation: қазақша әдеби аударма
ScriptType: v4.00+
WrapStyle: 0
ScaledBorderAndShadow: yes
YCbCr Matrix: TV.709
PlayResX: 1920
PlayResY: 1080

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Ciri,Cormorant Garamond SemiBold,70,&H00D9EAF4,&H000000FF,&H46100C0A,&A0000000,0,1,0,0,100,100,1.2,0,1,2.6,2.4,2,180,180,74,1
Style: Geralt,Cormorant Garamond SemiBold,70,&H00EAE3DA,&H000000FF,&H46161210,&A0000000,0,0,0,0,100,100,1.2,0,1,2.6,2.4,2,180,180,74,1
Style: Aurelia,Cormorant Garamond SemiBold,70,&H00E4E9F7,&H000000FF,&H3C0C0A3A,&A0000000,0,0,0,0,100,100,1.2,0,1,2.6,2.4,2,180,180,74,1
Style: AureliaGlow,Cormorant Garamond SemiBold,70,&HFF000000,&H000000FF,&H9A1A107E,&HFF000000,0,0,0,0,100,100,1.2,0,1,6.5,0,2,180,180,74,1
Style: Title,Cormorant SC SemiBold,104,&H00DCE8EE,&H000000FF,&H64000000,&HFF000000,0,0,0,0,100,100,16,0,1,1.5,0,5,60,60,60,1
Style: TitleSub,Cormorant Garamond SemiBold,48,&H00A9BCC7,&H000000FF,&H78000000,&HFF000000,0,1,0,0,100,100,3,0,1,1.2,0,5,60,60,60,1
Style: Sign,Cormorant SC SemiBold,34,&H00DCE3E8,&H000000FF,&H6E000000,&H96000000,0,0,0,0,100,100,4,0,1,1.4,1.2,2,60,60,60,1
""".replace("&A0000000", "&HA0000000")

EVENTS = """
[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""

def dlg(layer, a, b, style, name, text):
    return f"Dialogue: {layer},{ts(a)},{ts(b)},{style},{name},0,0,0,,{text}\n"

def build():
    ev = []
    ev.append("Comment: 0,0:00:00.00,0:00:00.00,Sign,,0,0,0,,=== Ашылу: тақырып (қара экран) ===\n")
    ev.append(dlg(0, 0.70, 4.55, "Title", "",
                  r"{\pos(960,505)\fad(700,600)\fsp26\t(0,3800,0.6,\fsp14)}ВЕДЬМАК IV"))
    ev.append(dlg(0, 1.30, 4.55, "TitleSub", "",
                  r"{\pos(960,610)\fad(800,600)}Әлем — шыңырау шетінде"))
    ev.append("Comment: 0,0:00:00.00,0:00:00.00,Sign,,0,0,0,,=== Экрандағы жазу ===\n")
    ev.append(dlg(0, 4.90, 13.50, "Sign", "жазу",
                  r"{\an2\pos(960,966)\fad(600,700)\fs26\fsp4\bord1\shad0\blur3.5\3a&H70&}ОЙЫН ҚОЗҒАЛТҚЫШЫНДАҒЫ КАДРЛАР — UNREAL ENGINE 5-ТЕ АЛДЫН АЛА РЕНДЕРЛЕНГЕН"))
    ev.append("Comment: 0,0:00:00.00,0:00:00.00,Sign,,0,0,0,,=== Сөйлеу ===\n")
    for a, b, st, txt in LINES:
        if st == "Ciri":
            ev.append(dlg(1, a, b, "Ciri", "Цири", NARR + txt))
        elif st == "Geralt":
            ev.append(dlg(1, a, b, "Geralt", "Геральт", SPEAK + txt))
        else:
            # faint crimson aura under Aurelia's words
            ev.append(dlg(0, a, b, "AureliaGlow", "Аурелия", r"{\fad(260,320)\blur10}" + txt))
            ev.append(dlg(1, a, b, "Aurelia", "Аурелия", SPEAK + r"{\blur0.6}" + txt))
    ev.append("Comment: 0,0:00:00.00,0:00:00.00,Sign,,0,0,0,,=== Соңғы кадр ===\n")
    ev.append(dlg(0, 215.40, 224.20, "Sign", "жазу",
                  r"{\an8\pos(960,815)\fad(700,400)\fs27\fsp5\bord0.8\blur2.5\3a&H80&}ТІЛЕКТЕР ТІЗІМІНЕ ҚОСЫҢЫЗ"))
    return "".join(ev)

def uuencode_ssa(data: bytes) -> str:
    out, line = [], ""
    for i in range(0, len(data), 3):
        chunk = data[i:i+3]
        n = len(chunk)
        b = chunk + b"\0" * (3 - n)
        v = (b[0] << 16) | (b[1] << 8) | b[2]
        chars = [((v >> s) & 0x3F) + 33 for s in (18, 12, 6, 0)]
        chars = chars[: {1: 2, 2: 3, 3: 4}[n]]
        for c in chars:
            line += chr(c)
            if len(line) == 80:
                out.append(line); line = ""
    if line:
        out.append(line)
    return "\n".join(out)

def fonts_section():
    s = "\n[Fonts]\n"
    for fn in sorted(os.listdir(FONTDIR)):
        if fn.startswith("sub_") and fn.endswith(".ttf"):
            name = fn[4:-4] + "_0.ttf"
            s += f"fontname: {name}\n" + uuencode_ssa(open(os.path.join(FONTDIR, fn), "rb").read()) + "\n"
    return s

doc = HEADER + (fonts_section() if EMBED else "") + EVENTS + build()
with open(OUT, "w", encoding="utf-8-sig", newline="\n") as f:
    f.write(doc)
print("wrote", OUT, len(doc.encode()), "bytes")
