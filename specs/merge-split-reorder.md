# Spec: merge, split, reorder, rotate (browser-local)

Page-list helpers are in [`src/pageList.ts`](../src/pageList.ts) and the free/pro rules are in [`src/gating.ts`](../src/gating.ts). Both are pure, with no PDF library and no DOM.

## Page list

- Each loaded file is a `SourcePdf { id, name, bytes, pageCount }`.
- The working document is an ordered `PageRef[]`. Each entry has `{ key, src, index, rotation }`: `index` is 0-based within its source, and `rotation` is the user's extra clockwise rotation, which is **added** to the page's own `/Rotate` at export.
- `pagesOf(sources)` lists all pages in file order. `movePage`, `rotatePage`, `deletePage` and `pickPages` return new arrays and never mutate. An out-of-range move returns the same array.

## Export (as SignDrop does it with pdf-lib)

1. Create a new `PDFDocument`. For each source, `copyPages` only the indexes in use, loading each source once.
2. Add the pages in list order and set `setRotation(degrees(normRotation(own + extra)))`.
3. Split = one export per range group (zip when more than one). Extract = one export of `pickPages(list, range)`.
4. Encrypted PDFs are rejected with a clear message and never silently "decrypted".
5. Nothing is uploaded: the bytes stay in memory and are offered as a Blob download.

## Flatten & sign (summary)

- Fill AcroForm values first, then `form.updateFieldAppearances()` and `form.flatten()` inside `try/catch`. Some real-world forms throw here, and the signed output should still be produced.
- Draw signatures and initials as PNG images, dates and text with a standard font (WinAnsi-safe), and checkmarks as a vector path, each placed with `boxToPdfPlacement`.
- The result is a normal PDF whose marks are part of the page content. It is **not** a certificate-based (PKI) or qualified electronic signature (QES).

## Free vs Pro (SignDrop's rules)

| | Free | Pro |
|---|---|---|
| Signed / merged / split exports | 3 per local day (samples not counted) | unlimited |
| Pages per PDF | 5 | unlimited |
| PDFs per merge | 2 | unlimited |
| Batch split, saved signature profiles | no | yes |
