# Kabbalistic Bible — Hebrew and English

Genesis and Exodus in English, the names standing in their original pointed Hebrew
inside the line (אָדָם Adam). Chapter and verse numbers stand in English
and Hebrew together (Genesis 24 כ״ד, verse 15 ט״ו) — the letters are the
numbers. Touch a name and the Tree of Life opens
directly: its gates numbered in spelling order, each gate's properties
compact (mother = element, double = day · foundation, simple = organ · month).

Static site, no build step: `index.html` + `assets/`. Suitable for GitHub Pages.

Text: Sefaria (JPS English, pointed Hebrew), fetched at build time by
`tools/build.py`, which writes `assets/data.js`. Letter data follows
Sefer Yetzirah as carried on Kabbalistic Meditations.

Design: sister app to Kabbalistic Meditations — same tokens, type, header, chips, cards, day/night and motion (one ease-out), mobile-first. The Tree sheet is the original Meditations mobile Tree copied faithfully (1640×5790, scribal glyphs, divine names, body parts, Zohar colours, gates dimming the rest, numbered badges, amber routes). The day/night toggle lives in the header, never over the text.
