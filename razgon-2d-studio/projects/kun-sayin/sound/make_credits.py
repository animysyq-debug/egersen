"""Writes CREDITS.md from sound/real/credits.json (only files that are actually present)."""
import json, os
HERE = os.path.dirname(os.path.abspath(__file__)); P = os.path.dirname(HERE)
c = json.load(open(os.path.join(HERE, 'real', 'credits.json'), encoding='utf-8'))
rows = [(k, v) for k, v in sorted(c.items()) if os.path.exists(os.path.join(HERE, 'real', k + '.mp3'))]
L = ['# CREDITS — «Егер күн сайын жаңа қабілетке ие болсаң ше?»', '',
     '## Дауыс / Voiceover', 'Автордың өз дауысы (`input/voice.wav`). Сөздер өзгертілмеген; тек үзілістер ретке келтірілген (retime map: `timeline/`).', '',
     '## Анимация / Animation', 'Барлық кейіпкерлер («Сен», «Жинақшы»), фондар, HUD және эффектілер кодпен (Canvas 2D) осы жоба үшін салынған. Бренд логотиптері, нақты адамдардың беттері, бар суперқаһармандардың дизайны қолданылмаған.', '',
     '## Қаріптер / Fonts', '- Inter — Rasmus Andersson, SIL Open Font License 1.1 (барлық қазақ әріптерін қамтиды)', '- JetBrains Mono — JetBrains, SIL Open Font License 1.1', '',
     '## Музыка / Music', 'Бүкіл музыка осы жоба үшін процедуралық түрде синтезделген (`audio/music.py`, көңіл-күй жоспары `sound/mix_kun.py`). Үшінші тараптың трегі жоқ.', '',
     '## Дыбыс дизайны (синтезделген) / Designed SFX', 'Whoosh, impact, riser, glitch, UI blip, stinger, freeze, shimmer т.б. — осы жоба үшін кодпен синтезделген (`audio/sfx.py`).', '',
     f'## Нақты жазбалар / Real recordings — Freesound.org, CC0 1.0 ({len(rows)} файл)',
     'Тірі дыбыстар (адам, тыныс, тобыр, құстар, қадамдар, қала/дүкен/жел амбиенті, заттар) — нақты жазбалар. CC0 атрибуцияны талап етпейді, бірақ авторларға алғыс ретінде тізім:', '',
     '| Қолданылуы | Атауы | Автор | Сілтеме |', '|---|---|---|---|']
for k, v in rows:
  t = v['title'].replace('|', '/')
  L.append(f"| {k} | {t} | {v['user']} | {v['page']} |")
L += ['', 'Ескерту: тобыр дыбыстарындағы (crowd_*) сөздер естілмейтіндей етіп сүзілген (low-pass + reverb), Whisper арқылы тексерілген.']
open(os.path.join(P, 'CREDITS.md'), 'w', encoding='utf-8').write('\n'.join(L) + '\n'); print('CREDITS.md', len(rows))
