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
CANTILLATION = re.compile(r"[\u0591-\u05af\u05bd\u05c0\u05c3\u05c6]")
ENTITY_OR_MARK = re.compile(r"&[a-z]+;|\{[^}]*\}")
LEADING_PREFIX = re.compile(r"^([והבלמ])[\u05b0-\u05bc\u05bf\u05c1\u05c2\u05c4\u05c5\u05c7]*")
HE_PARTICLES = {"את", "אל", "מן", "כל", "שם", "גם", "פן", "על", "עד", "אשר", "כי", "לא"}
def clean_he(w):
    return CANTILLATION.sub("", ENTITY_OR_MARK.sub("", w)).strip(".,:;׃׀־")
def bare(w): return NIKKUD.sub("", ENTITY_OR_MARK.sub("", w)).replace("־", " ").strip(".,:;׃׀")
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

def strip_leading_dagesh(w):
    # Remove gemination dagesh (U+05BC) left on the first consonant after stripping הַ/מִ/בַּ.
    return re.sub(r"^([\u05d0-\u05ea])\u05bc", r"\1", w)

def match_he_token(word, he_tokens):
    """Find best Hebrew pointed token matching an English name, splitting prefixes only when it improves the score."""
    target = en_skel(word)
    if not target:
        return None
    best, score = None, 0.0
    for raw_t in he_tokens:
        t = clean_he(raw_t)
        if not t:
            continue
        candidates = [(t, 0)]
        cur = t
        for idx in (1, 2):
            m_pref = LEADING_PREFIX.match(cur)
            if not m_pref or len(bare(cur)) <= 2:
                break
            cur = strip_leading_dagesh(cur[m_pref.end():])
            if cur:
                candidates.append((cur, idx))
        for cand, idx in candidates:
            b = bare(cand)
            if b in HE_PARTICLES:
                continue
            sk = skeleton(cand)
            if not sk:
                continue
            sk2 = sk.replace("b", "v").replace("p", "f")
            s = max(difflib.SequenceMatcher(None, target, x).ratio() for x in (sk, sk2))
            if len(target) <= 2 and s < 1.0:
                continue
            # Prefer unstripped form unless stripping a prefix meaningfully improves the match.
            adj = s - (0.04 * idx)
            if adj > score:
                best, score = cand, adj
    min_score = 0.72 if len(target) <= 3 else 0.62
    return best if best and score >= min_score else None

# Curated pointed forms (Tanakh spellings, Sefaria) for major/divine names.
CURATED = {
 "Adam":"אָדָם","Eve":"חַוָּה","Cain":"קַיִן","Abel":"הֶבֶל","Seth":"שֵׁת","Enoch":"חֲנוֹךְ",
 "Noah":"נֹחַ","Shem":"שֵׁם","Ham":"חָם","Japheth":"יֶפֶת","Abram":"אַבְרָם","Abraham":"אַבְרָהָם",
 "Sarai":"שָׂרַי","Sarah":"שָׂרָה","Lot":"לוֹט","Hagar":"הָגָר","Ishmael":"יִשְׁמָעֵאל","Isaac":"יִצְחָק",
 "Rebekah":"רִבְקָה","Esau":"עֵשָׂו","Jacob":"יַעֲקֹב","Israel":"יִשְׂרָאֵל","Rachel":"רָחֵל","Leah":"לֵאָה",
 "Joseph":"יוֹסֵף","Judah":"יְהוּדָה","Benjamin":"בִּנְיָמִן","Reuben":"רְאוּבֵן","Simeon":"שִׁמְעוֹן",
 "Levi":"לֵוִי","Dan":"דָּן","Naphtali":"נַפְתָּלִי","Gad":"גָּד","Asher":"אָשֵׁר","Issachar":"יִשָּׂשכָר",
 "Zebulun":"זְבוּלֻן","Dinah":"דִּינָה","Tamar":"תָּמָר","Pharaoh":"פַּרְעֹה","Egypt":"מִצְרַיִם",
 "Canaan":"כְּנַעַן","Hebron":"חֶבְרוֹן","Bethel":"בֵּית־אֵל","Beersheba":"בְּאֵר שֶׁבַע","Beer-sheba":"בְּאֵר שֶׁבַע",
 "Jerusalem":"יְרוּשָׁלַיִם","Eden":"עֵדֶן","Babel":"בָּבֶל","Ararat":"אֲרָרָט","Sodom":"סְדֹם",
 "Gomorrah":"עֲמֹרָה","Mamre":"מַמְרֵא","Machpelah":"מַכְפֵּלָה","Paddan":"פַּדַּן","Paddan-aram":"פַּדַּן אֲרָם","Aram":"אֲרָם",
 "Laban":"לָבָן","Bethuel":"בְּתוּאֵל","Nahor":"נָחוֹר","Terah":"תֶּרַח","Melchizedek":"מַלְכִּי־צֶדֶק",
 "Salem":"שָׁלֵם","Abimelech":"אֲבִימֶלֶךְ","Ger":"גְּרָר","Gerar":"גְּרָר","Philistines":"פְּלִשְׁתִּים",
 "Ephraim":"אֶפְרַיִם","Manasseh":"מְנַשֶּׁה","Asenath":"אָסְנַת","Potiphar":"פּוֹטִיפַר","Poti-phera":"פּוֹטִי פֶרַע","On":"אֹן",
 "Goshen":"גֹּשֶׁן","Nile":"יְאֹר","Midianites":"מִדְיָנִים","Midianite":"מִדְיָנִי","Ishmaelites":"יִשְׁמְעֵאלִים",
 "Israelites":"יִשְׂרָאֵל","Israelite":"יִשְׂרָאֵל","Egyptians":"מִצְרִים","Egyptian":"מִצְרִי",
 "Hebrews":"עִבְרִים","Hebrew":"עִבְרִי","Canaanites":"כְּנַעֲנִי","Canaanite":"כְּנַעֲנִי",
 "Hittites":"חִתִּי","Hittite":"חִתִּי","Hivites":"חִוִּי","Hivite":"חִוִּי","Amorites":"אֱמֹרִי","Amorite":"אֱמֹרִי",
 "Jebusites":"יְבוּסִי","Jebusite":"יְבוּסִי","Perizzites":"פְּרִזִּי","Perizzite":"פְּרִזִּי",
 "Aramean":"אֲרַמִּי","Tubal-cain":"תּוּבַל קַיִן","Beer-lahai-roi":"בְּאֵר לַחַי רֹאִי",
 "Kiriath-arba":"קִרְיַת אַרְבַּע","Gal-ed":"גַּלְעֵד","Baal-hanan":"בַּעַל חָנָן","Adonai-yireh":"יְהֹוָה יִרְאֶה",
 "El-bethel":"אֵל בֵּית־אֵל","El-elohe-yisrael":"אֵל אֱלֹהֵי יִשְׂרָאֵל","El-paran":"אֵיל פָּארָן","El-roi":"אֵל רֳאִי",
 "En-mishpat":"עֵין מִשְׁפָּט","Hazazon-tamar":"חַצְצֹן תָּמָר","Aram-naharaim":"אֲרַם נַהֲרַיִם",
 "Ben-ammi":"בֶּן־עַמִּי","Ben-oni":"בֶּן־אוֹנִי","Allon-bacuth":"אַלּוֹן בָּכוּת","Migdal-eder":"מִגְדַּל־עֵדֶר",
 "Me-zahab":"מֵי זָהָב","Zaphenath-paneah":"צָפְנַת פַּעְנֵחַ","Abel-mizraim":"אָבֵל מִצְרַיִם",
 "Ashteroth-karnaim":"עַשְׁתְּרֹת קַרְנַיִם","Shaveh-kiriathaim":"שָׁוֵה קִרְיָתַיִם","Rehoboth-ir":"רְחֹבֹת עִיר",
 "Yegar-sahadutha":"יְגַר שָׂהֲדוּתָא",
 "Admah":"אַדְמָה","Alvan":"עַלְוָן","Asshur":"אַשּׁוּר","Beriah":"בְּרִיעָה","Bozrah":"בָּצְרָה",
 "Chedorlaomer":"כְּדָרְלָעֹמֶר","Cheran":"כְּרָן","Chesed":"כֶּשֶׂד","Ebal":"עֵיבָל",
 "Hamor":"חֲמוֹר","Haran":"הָרָן","Heth":"חֵת","Husham":"חוּשָׁם","Irad":"עִירָד",
 "Jabal":"יָבָל","Javan":"יָוָן","Jeush":"יְעוּשׁ","Jubal":"יוּבָל","Lamech":"לֶמֶךְ","Ludim":"לוּדִים",
 "Moriah":"מֹרִיָּה","Naamah":"נַעֲמָה","Onan":"אוֹנָן","Sabtah":"סַבְתָּה","Seir":"שֵׂעִיר",
 "Serah":"שֶׂרַח","Shaveh":"שָׁוֵה","Sheba":"שְׁבָא","Shechem":"שְׁכֶם","Zillah":"צִלָּה",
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
 "Pi-hahiroth":"פִּי הַחִירֹת","Baal-zephon":"בַּעַל צְפֹן","Adonai-nissi":"יְהֹוָה נִסִּי",
 "Levites":"לְוִיִּם","Levite":"לֵוִי","Philistia":"פְּלֶשֶׁת","Edom":"אֱדוֹם","Moab":"מוֹאָב",
 "Ehyeh":"אֶהְיֶה","Ehyeh-Asher-Ehyeh":"אֶהְיֶה אֲשֶׁר אֶהְיֶה","Jether":"יֶתֶר","Zichri":"זִכְרִי","Mahli":"מַחְלִי","Mushi":"מוּשִׁי","Carmi":"כַּרְמִי","Saul":"שָׁאוּל","Elkanah":"אֶלְקָנָה","Abiasaph":"אֲבִיאָסָף","Assir":"אַסִּיר","Libni":"לִבְנִי","Shimei":"שִׁמְעִי","Nepheg":"נֶפֶג","Mishael":"מִישָׁאֵל","Elzaphan":"אֶלְצָפָן","Sithri":"סִתְרִי","Zohar":"צוֹחַר","Jamin":"יָמִין","Yah":"יָהּ","Adonai":"אֲדֹנָי","Urim":"אוּרִים","Thummim":"תֻּמִּים",
}
STOP = set("""The And But For When Then Thus Now So If As At By In On Of To From With Without After Before
He She It They We You I His Her Their My Your Our Me Him Them Us This That These Those There Here
God GOD LORD ETERNAL Eternal One Two Three Four Five Six Seven Eight Nine Ten First Second Third
Let May Shall Will Would Can Could Do Did Done Is Was Were Are Be Been Being Have Has Had
Not No Yes All Any Some Every Each Other Another Same Own Such Only Also Even Still Yet
Morning Evening Day Night Year Years Month Months Earth Heaven Heavens Water Waters Land
Man Woman Men Women Son Sons Daughter Daughters Father Mother Brother Brothers Sister
King Kings People Nation Nations City Cities House Household Servant Servants Master
Name Names Place Word Words Voice Hand Hands Eye Eyes Face Heart Soul Life Death
Good Evil Great Small Young Old New Long High Low Full Empty""".split())
# Common English words that occasionally appear capitalised at sentence start and must not fuzzy-match as names.
STOP |= set("""About Beware Bury Come Like More Raise Until Valley Very Whose Into Most Angel Away Back Down Up Out Over Under
Again Once Twice Now Then Here There Where Why How What Who Whom Which While During Between Through Against Toward Upon Within Without
Behind Beyond Beside Among Along Across Around Below Above Since Because Although Though Unless Whether Either Neither Both Few Many Much
Several Than Too Just Already Always Never Often Sometimes Together Apart Far Near
Human See Look Looking Take Wait Hear Put Say Pray Please Note Swear Leaving In-laws
Cold Drink Exactly Lie Meanwhile Plain Quickly""".split())
# Divine titles handled explicitly below.
STOP -= {"God", "GOD", "LORD", "ETERNAL", "Eternal"}
STOP_EXODUS = set("Pi Make Take Set Till Having Ark See Hold Say Inside Everyone Write Put Ever Tabernacle Tent Meeting Pact Presence Sovereign Feast Holy Unleavened Bread Ingathering Weeks Passover Commandments Teaching Destroyer Warrior Awesome Impassioned Deity Holies Reeds Mount Human Myself Self Mine Anyone Whoever Nevertheless Moreover Therefore Afterward Throughout Thereupon Indeed Blessed Honor Keep Remember Slaughter Consecrate Dedicate Pardon Forgive Locusts Ruthlessly Clearly Heavy Leaving Depart Advance Bake Eat Give Pass Strike Inscribe Station Carve Suspend Cut Add Beat Hurry Alas Look Remove Cast Bring Plead Lead Early Tomorrow Overlay Hang Mark Next Six Seven Ten Three Five Two One".split())

names = {}   # english -> {hebrew, count}
def register(en, he):
    if en not in names: names[en] = {"hebrew": he, "count": 0}
    names[en]["count"] += 1

TOKEN = re.compile(r"\b(?:GOD|ETERNAL|LORD|[A-Z][a-z]+(?:-[A-Z][a-z]+)*)\b")
for book, chapters in books.items():
  curated = {**CURATED, **CURATED_EXODUS} if book == "Exodus" else CURATED
  stop = STOP | STOP_EXODUS if book == "Exodus" else STOP
  stop_lower = {s.lower() for s in stop}
  for chap in chapters:
      for verse in chap["verses"]:
          en, he = verse["en"], verse["he"]
          he_tokens = [t for t in re.split(r"[\s־׀׃]+", ENTITY_OR_MARK.sub(" ", he)) if bare(t)]
          segments = []  # [text, None] or [raw_word, display_name, hebrew_form]
          pos = 0
          for m in TOKEN.finditer(en):
              word = m.group(0)
              before = en[:m.start()].rstrip()
              sentence_start = (not before) or before[-1] in ".—:;“\"?!"
              if word in stop or (sentence_start and word.lower() in stop_lower):
                  continue
              he_form = None
              if word in ("GOD", "LORD", "ETERNAL", "Eternal"):
                  he_form, word_disp = "יְהוָה", "YHWH"
              elif word == "God":
                  he_form, word_disp = "אֱלֹהִים", "Elohim"
              elif word in curated:
                  he_form, word_disp = curated[word], word
              else:
                  word_disp = word
                  he_form = match_he_token(word, he_tokens)
                  if not he_form:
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
