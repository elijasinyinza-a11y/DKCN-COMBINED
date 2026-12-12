# Figures for Digital Assets and the Kingdom Wealth Transfer (DKSE Vol 3)

Final pictures: `apps/web/public/import/figures/digital-assets/fig-01.png` … `fig-04.png`; alt text in
`scripts/manuscripts/books/volume-3.json`.

The manuscript (Word file sent 12 Dec 2026) has four SmartArt diagrams with placeholder captions
("Fig xxx", "Fig xx", "Fig 2"). They were redrawn as original labelled pictures (`draw.py`, cairo) with
the same content, numbered in order and introduced in the text ("Fig. N below shows…"):

- Fig. 1: Types of digital wallets — hot (desktop, mobile, web) and cold (hardware, paper). The
  SmartArt put "Web wallets" under cold wallets; web wallets are hot, and paper wallets (named as cold
  in the book's own glossary) were added.
- Fig. 2: The layers of blockchain technology — layers 0–3, what each does, examples from ch 1
- Fig. 3: The five entry points of a window of wealth (ch 3)
- Fig. 4: Where we are now with digital assets — investigative, news and utility marked

Captions come from `corrections` in the JSON (the manuscript's caption lines are rewritten). To change
a drawing: edit `draw.py`, run `python3 draw.py ../../../../apps/web/public/import/figures/digital-assets`
(new file name if the book was already imported), re-run the converter, delete the chapter in the
Studio and import again.
