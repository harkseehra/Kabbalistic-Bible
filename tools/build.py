#!/usr/bin/env python3
"""Fetch Genesis and Exodus (Sefaria) and convert names: English story, Hebrew names inline.
Name detection: capitalised English tokens; Hebrew pointed form matched from the
same verse by consonantal transliteration similarity. Divine names by rule.
Output: assets/data.js  (window.GENESIS, window.EXODUS, window.NAMES)"""
import json, re, unicodedata, urllib.request, difflib, collections, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
def fetch(book, ch, lang):
    url = f"https://www.sefaria.org/api/v3/texts/{book}.{ch}?version={lang}&return_format=text_only"
    with urllib.request.urlopen(url, timeout=60) as r:
        return json.load(r)["versions"][0]["text"]

BOOKS = [("Genesis", 50), ("Exodus", 40)]
def load_book(book, nch):
    cache = ROOT / "tools" / f"{book.lower()}-cache.json"
    if cache.exists():
        chapters = json.loads(cache.read_text(encoding="utf-8"))
        for c in chapters:
            for v in c["verses"]:
                if "segments" in v:
                    v["en"] = "".join(seg[0] for seg in v.pop("segments"))
        return chapters
    chapters = []
    for ch in range(1, nch + 1):
        en, he = fetch(book, ch, "english"), fetch(book, ch, "hebrew")
        assert len(en) == len(he), (book, ch, len(en), len(he))
        chapters.append({"chapter": ch, "verses": [{"en": e.strip(), "he": h.strip()} for e, h in zip(en, he)]})
        print(book, ch, len(en))
    cache.write_text(json.dumps(chapters, ensure_ascii=False), encoding="utf-8")
    return chapters
books = {book: load_book(book, nch) for book, nch in BOOKS}

NIKKUD = re.compile(r"[\u0591-\u05bd\u05bf\u05c1\u05c2\u05c4\u05c5\u05c7]")
def bare(w): return NIKKUD.sub("", w).replace("־", " ").strip(".,:;׃")
FINAL = {"ך":"כ","ם":"מ","ן":"נ","ף":"פ","ץ":"צ"}
TRANS = {"א":"", "ב":"b", "ג":"g", "ד":"d", "ה":"h", "ו":"v", "ז":"z", "ח":"h",
         "ט":"t", "י":"y", "כ":"k", "ל":"l", "מ":"m", "נ":"n", "ס":"s", "ע":"",
         "פ":"p", "צ":"ts", "ק":"k", "ר":"r", "ש":"sh", "ת":"t"}
def skeleton(he):
    s = "".join(TRANS.get(FINAL.get(c, c), "") for c in bare(he))
    return s.replace("sh", "s").replace("ts", "z").replace("ph", "p")
def en_skel(en):
    s = en.lower().replace("ph", "p").replace("ch", "h").replace("sh", "s").replace("tz", "z").replace("ts", "z").replace("ck", "k").replace("c", "k").replace("j", "y").replace("v", "b").replace("f", "p")
    return re.sub(r"[aeiouhwy]", "", s)

# Curated pointed forms (Tanakh spellings, Sefaria) for major/divine names.
CURATED = {
 "Adam":"אָדָם","Eve":"חַוָּה","Cain":"קַיִן","Abel":"הֶבֶל","Seth":"שֵׁת","Enoch":"חֲנוֹךְ",
 "Noah":"נֹחַ","Shem":"שֵׁם","Ham":"חָם","Japheth":"יֶפֶת","Abram":"אַבְרָם","Abraham":"אַבְרָהָם",
 "Sarai":"שָׂרַי","Sarah":"שָׂרָה","Lot":"לוֹט","Hagar":"הָגָר","Ishmael":"יִשְׁמָעֵאל","Isaac":"יִצְחָק",
 "Rebekah":"רִבְקָה","Esau":"עֵשָׂו","Jacob":"יַעֲקֹב","Israel":"יִשְׂרָאֵל","Rachel":"רָחֵל","Leah":"לֵאָה",
 "Joseph":"יוֹסֵף","Judah":"יְהוּדָה","Benjamin":"בִּנְיָמִן","Reuben":"רְאוּבֵן","Simeon":"שִׁמְעוֹן",
 "Levi":"לֵוִי","Dan":"דָּן","Naphtali":"נַפְתָּלִי","Gad":"גָּד","Asher":"אָשֵׁר","Issachar":"יִשָּׂשכָר",
 "Zebulun":"זְבוּלֻן","Dinah":"דִּינָה","Tamar":"תָּמָר","Pharaoh":"פַּרְעֹה","Egypt":"מִצְרַיִם",
 "Canaan":"כְּנַעַן","Hebron":"חֶבְרוֹן","Bethel":"בֵּית־אֵל","Beersheba":"בְּאֵר שֶׁבַע",
 "Jerusalem":"יְרוּשָׁלַיִם","Eden":"עֵדֶן","Babel":"בָּבֶל","Ararat":"אֲרָרָט","Sodom":"סְדֹם",
 "Gomorrah":"עֲמֹרָה","Mamre":"מַמְרֵא","Machpelah":"מַכְפֵּלָה","Paddan":"פַּדַּן","Aram":"אֲרָם",
 "Laban":"לָבָן","Bethuel":"בְּתוּאֵל","Nahor":"נָחוֹר","Terah":"תֶּרַח","Melchizedek":"מַלְכִּי־צֶדֶק",
 "Salem":"שָׁלֵם","Abimelech":"אֲבִימֶלֶךְ","Ger":"גְּרָר","Gerar":"גְּרָר","Philistines":"פְּלִשְׁתִּים",
 "Ephraim":"אֶפְרַיִם","Manasseh":"מְנַשֶּׁה","Asenath":"אָסְנַת","Potiphar":"פּוֹטִיפַר","On":"אֹן",
 "Goshen":"גֹּשֶׁן","Nile":"יְאֹר","Midianites":"מִדְיָנִים","Ishmaelites":"יִשְׁמְעֵאלִים",
 "El":"אֵל","Shaddai":"שַׁדַּי","Elohim":"אֱלֹהִים",
}
CURATED_EXODUS = {
 "Moses":"מֹשֶׁה","Aaron":"אַהֲרֹן","Miriam":"מִרְיָם","Joshua":"יְהוֹשֻׁעַ",
 "Jethro":"יִתְרוֹ","Reuel":"רְעוּאֵל","Zipporah":"צִפֹּרָה","Gershom":"גֵּרְשֹׁם",
 "Eliezer":"אֱלִיעֶזֶר","Shiphrah":"שִׁפְרָה","Puah":"פּוּעָה","Hur":"חוּר",
 "Bezalel":"בְּצַלְאֵל","Oholiab":"אָהֳלִיאָב","Uri":"אוּרִי","Ahisamach":"אֲחִיסָמָךְ",
 "Nadab":"נָדָב","Abihu":"אֲבִיהוּא","Eleazar":"אֶלְעָזָר","Ithamar":"אִיתָמָר",
 "Amram":"עַמְרָם","Jochebed":"יוֹכֶבֶד","Kohath":"קְהָת","Gershon":"גֵּרְשׁוֹן",
 "Merari":"מְרָרִי","Izhar":"יִצְהָר","Hebron":"חֶבְרוֹן","Uzziel":"עֻזִּיאֵל",
 "Korah":"קֹרַח","Elisheba":"אֱלִישֶׁבַע","Amminadab":"עַמִּינָדָב","Nahshon":"נַחְשׁוֹן",
 "Phinehas":"פִּינְחָס","Putiel":"פּוּטִיאֵל","Sinai":"סִינַי","Horeb":"חֹרֵב",
 "Amalek":"עֲמָלֵק","Midian":"מִדְיָן","Pithom":"פִּתֹם","Raamses":"רַעַמְסֵס",
 "Rameses":"רַעַמְסֵס","Succoth":"סֻכֹּת","Etham":"אֵתָם","Migdol":"מִגְדֹּל",
 "Marah":"מָרָה","Elim":"אֵילִם","Rephidim":"רְפִידִים","Massah":"מַסָּה",
 "Meribah":"מְרִיבָה","Shur":"שׁוּר","Sin":"סִין","Abib":"אָבִיב",
 "Israelites":"יִשְׂרָאֵל","Israelite":"יִשְׂרָאֵל","Egyptians":"מִצְרִים",
 "Egyptian":"מִצְרִי","Hebrews":"עִבְרִים","Hebrew":"עִבְרִי","Levites":"לְוִיִּם",
 "Levite":"לֵוִי","Canaanites":"כְּנַעֲנִי","Canaanite":"כְּנַעֲנִי",
 "Hittites":"חִתִּי","Hivites":"חִוִּי","Amorites":"אֱמֹרִי","Jebusites":"יְבוּסִי",
 "Perizzites":"פְּרִזִּי","Philistia":"פְּלֶשֶׁת","Edom":"אֱדוֹם","Moab":"מוֹאָב",
 "Ehyeh":"אֶהְיֶה","Ehyeh-Asher":"אֶהְיֶה אֲשֶׁר אֶהְיֶה","Jether":"יֶתֶר","Zichri":"זִכְרִי","Mahli":"מַחְלִי","Mushi":"מוּשִׁי","Carmi":"כַּרְמִי","Saul":"שָׁאוּל","Elkanah":"אֶלְקָנָה","Abiasaph":"אֲבִיאָסָף","Assir":"אַסִּיר","Libni":"לִבְנִי","Shimei":"שִׁמְעִי","Nepheg":"נֶפֶג","Mishael":"מִישָׁאֵל","Elzaphan":"אֶלְצָפָן","Sithri":"סִתְרִי","Zohar":"צוֹחַר","Jamin":"יָמִין","Yah":"יָהּ","Adonai":"אֲדֹנָי","Urim":"אוּרִים","Thummim":"תֻּמִּים",
}
STOP = set("""The And But For When Then Thus Now So If As At By In On Of To From With Without After Before
He She It They We You I His Her Their My Your Our Me Him Them Us This That These Those There Here
God LORD Eternal One Two Three Four Five Six Seven Eight Nine Ten First Second Third
Let May Shall Will Would Can Could Do Did Done Is Was Were Are Be Been Being Have Has Had
Not No Yes All Any Some Every Each Other Another Same Own Such Only Also Even Still Yet
Morning Evening Day Night Year Years Month Months Earth Heaven Heavens Water Waters Land
Man Woman Men Women Son Sons Daughter Daughters Father Mother Brother Brothers Sister
King Kings People Nation Nations City Cities House Household Servant Servants Master
Name Names Place Word Words Voice Hand Hands Eye Eyes Face Heart Soul Life Death
Good Evil Great Small Young Old New Long High Low Full Empty""".split())
# God / LORD handled by divine rule below, not STOP in practice.
STOP |= set("About Beware Bury Come Like More Raise Until Valley Very Whose Into Most Angel Away Back Down Up Out Over Under Again Once Twice Now Then Here There Where Why How What Who Whom Which While During Between Through Against Toward Upon Within Without Behind Beyond Beside Among Along Across Around Behind Below Above After Before Since Because Although Though Unless Whether Either Neither Both Few Many Much Several Own Same Than Too Very Just Only Even Also Still Already Always Never Often Sometimes Together Apart Away Far Near".split())
STOP.discard("God"); STOP.discard("LORD"); STOP.discard("Eternal")
STOP_EXODUS = set("Pi Make Take Set Till Having Ark See Hold Say Inside Everyone Write Put Ever Tabernacle Tent Meeting Pact Presence Sovereign Feast Holy Unleavened Bread Ingathering Weeks Passover Commandments Teaching Destroyer Warrior Awesome Impassioned Deity Holies Reeds Mount Human Myself Self Mine Anyone Whoever Nevertheless Moreover Therefore Afterward Throughout Thereupon Indeed Blessed Honor Keep Remember Slaughter Consecrate Dedicate Pardon Forgive Locusts Ruthlessly Clearly Heavy Leaving Depart Advance Bake Eat Give Pass Strike Inscribe Station Carve Suspend Cut Add Beat Hurry Alas Look Remove Cast Bring Plead Lead Early Tomorrow Overlay Hang Mark Next Six Seven Ten Three Five Two One".split())

names = {}   # english -> {hebrew, count}
def register(en, he):
    if en not in names: names[en] = {"hebrew": he, "count": 0}
    names[en]["count"] += 1

TOKEN = re.compile(r"[A-Z][a-z]+(?:-[A-Z][a-z]+)?")
for book, chapters in books.items():
  curated = {**CURATED, **CURATED_EXODUS} if book == "Exodus" else CURATED
  stop = STOP | STOP_EXODUS if book == "Exodus" else STOP
  for chap in chapters:
      for verse in chap["verses"]:
          en, he = verse["en"], verse["he"]
          he_tokens = [t for t in re.split(r"\s+", he) if bare(t)]
          segments = []  # (text, name_en or None)
          pos = 0
          for m in TOKEN.finditer(en):
              word = m.group(0)
              # sentence-initial capitalisation of a common word
              before = en[:m.start()].rstrip()
              sentence_start = (not before) or before[-1] in ".—:;“\""
              if word in stop or (sentence_start and word.lower() in {s.lower() for s in stop}):
                  continue
              if sentence_start and word not in curated and word not in ("God", "LORD"):
                  # keep only if it also appears capitalised mid-sentence somewhere (checked later pass)
                  pass
              he_form = None
              if word == "God":
                  he_form = "יְהוָה" if "יְהוָ" in he or "יהוה" in bare(he) else "אֱלֹהִים"
                  word_disp = "Elohim" if he_form == "אֱלֹהִים" else "YHWH"
              elif word == "LORD" or word == "Eternal":
                  he_form, word_disp = "יְהוָה", "YHWH"
              elif word in curated:
                  he_form, word_disp = curated[word], word
              else:
                  word_disp = word
                  target = en_skel(word)
                  best, score = None, 0.0
                  for t in he_tokens:
                      sk = skeleton(t)
                      if not sk: continue
                      sk2 = sk.replace("b", "v").replace("p", "f")
                      s = max(difflib.SequenceMatcher(None, target, x).ratio() for x in (sk, sk2))
                      if s > score: best, score = t, s
                  if best and score >= 0.62:
                      he_form = bare(best) if False else re.sub(r"[\u0591-\u05af]", "", best).strip(".,:;׃")
                  else:
                      continue
              if m.start() > pos: segments.append([en[pos:m.start()], None])
              segments.append([word, word_disp, he_form])
              pos = m.end()
              register(word_disp, he_form)
          if pos < len(en): segments.append([en[pos:], None])
          verse["segments"] = segments
          del verse["en"]

out = ROOT / "assets" / "data.js"
out.write_text("window.GENESIS=" + json.dumps(books["Genesis"], ensure_ascii=False) +
               ";\nwindow.EXODUS=" + json.dumps(books["Exodus"], ensure_ascii=False) +
               ";\nwindow.NAMES=" + json.dumps(names, ensure_ascii=False) + ";\n", encoding="utf-8")
for book, chapters in books.items():
    print(book, "chapters", len(chapters), "verses", sum(len(c["verses"]) for c in chapters))
print("names", len(names), "appearances", sum(v["count"] for v in names.values()))
print(sorted(names.items(), key=lambda kv: -kv[1]["count"])[:15])
