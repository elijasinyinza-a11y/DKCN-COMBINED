# Figures for The Secret Place of God

Final pictures: `apps/web/public/import/figures/secret-place/fig-01.png` … `fig-04.png`; alt text in
`scripts/manuscripts/books/secret-place.json`.

The manuscript (2016) had four small web pictures with no captions (a 3D render of the tabernacle,
a museum model of the Holy Place with a watermark, a table and a modern menorah). On 12 Dec 2026 the
owner asked for better versions with proper captions, introduced in the text as in Business Beyond
the Strategic Plan ("Fig. N below shows…"). They were replaced by original labelled drawings
(`draw.py`, cairo) following Exodus 25–27 and Leviticus 24:

- Fig. 1: The tabernacle and its three sections (plan, court 100 × 50 cubits, numbered 1–3 as in ch 1)
- Fig. 2: The Holy Place and its articles (lampstand left/south, incense altar, table right/north)
- Fig. 3: The table of showbread (two rows of six loaves)
- Fig. 4: The golden lampstand (centre stem, six branches, seven lamps)
- Fig. 5: The altar of incense (Exodus 30:1-10) — added 12 Dec at the owner's request
- Fig. 6: The ark of the covenant with the mercy seat and two kneeling cherubim, wings meeting above
  (Exodus 25:10-22) — added 12 Dec; cherubim styled after the book cover (kneeling, hands together in prayer, heads bowed, wings rising behind and reaching forward, a gap between the tips); corner posts and feet on the ark as on the cover

Figs 5–6 are drawn but not yet placed in the chapters: they wait for the owner's approval of the
introducing sentences and for the Word file to re-run the converter.

Captions come from `figureCaptions` in the JSON (the manuscript has none); `moveFigures` puts Fig. 2
after the sentence that introduces it. To change a drawing: edit `draw.py`, run
`python3 draw.py ../../../../apps/web/public/import/figures/secret-place` (new file name if the book
was already imported), re-run the converter, delete the chapter in the Studio and import again.
