# Figures for Business Beyond the Strategic Plan

Final pictures live in `apps/web/public/import/figures/business-beyond-the-strategic-plan/`; the book's
JSON (`scripts/manuscripts/books/business-beyond-the-strategic-plan.json`) gives each its alt text.

How they were made from the proofread Word file (11 Dec 2026):

- **Figs 1, 2, 3, 4, 6, 11, 12, 15** — cropped at 220 dpi from a LibreOffice PDF of the manuscript
  (`soffice --headless --convert-to pdf`), so SmartArt and Word's recolouring look as in print
  (`crop_from_pdf.py`, run from a working folder holding `pdf/bbtsp.pdf`).
- **Fig 5, Fig 8** — the embedded pictures with Word's duotone recolour re-applied (`duotone.py`).
- **Table 2** — the embedded picture of the blank record sheet, as is.
- **Figs 7, 9, 10, 13, 14** — redrawn with the manuscript's exact labels and colours (`redraw.py`),
  because their Word rendering is unreadable at web size (tiny text, broken words, overlapping letters).
- **Table 4** — typed in as a real table (in the book's JSON), from the picture in the manuscript.

To replace a figure: put the new PNG in the public folder (new file name if it was already imported),
update the JSON if the file name changed, re-run the converter, delete that chapter in the Studio and
import again.
