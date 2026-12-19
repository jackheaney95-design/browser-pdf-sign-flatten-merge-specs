# Spec: placing a signature on a PDF page (display ↔ PDF coordinates)

Implemented in [`src/coords.ts`](../src/coords.ts); tested in [`test/coords.test.ts`](../test/coords.test.ts).

## Two coordinate spaces

| Space | Origin | Units | Rotation |
|---|---|---|---|
| **Display** (what the user sees and drags) | top-left of the page as shown | PDF points at scale 1 | already applied |
| **PDF user space** (what pdf-lib draws in) | bottom-left of the MediaBox | points | page `/Rotate` not applied |

A page is described by `PageGeom { x0, y0, width, height, rotation }`. `width`/`height` are the **unrotated** CropBox size and `x0`/`y0` are the CropBox lower-left corner (often non-zero in scanned or cropped PDFs).

## Rules

1. `normRotation(r)` maps any multiple of 90 (including negatives, and 450) to 0, 90, 180 or 270.
2. `displaySize(g)` swaps width and height for 90 and 270.
3. `displayToPdf(g, x, y)` for display point (x, y), with W and H the unrotated size:
   - 0°: `(x, H − y)`
   - 90°: `(y, x)`
   - 180°: `(W − x, y)`
   - 270°: `(W − y, H − x)`

   then add `(x0, y0)`. `pdfToDisplay` is its exact inverse, and both round-trip for every rotation.
4. `viewportToPdf` / `pdfToViewport` divide by or multiply by the on-screen render scale first.
5. **Drawing a box.** A display box `{x, y, w, h}` is drawn with its anchor at the box's display **bottom-left** corner (`displayToPdf(x, y + h)`) and `rotate: degrees(rotation)`. On a rotated page the image is then upright for the reader. `boxToPdfPlacement` returns `{x, y, width: w, height: h, rotate}`.
6. `boxToPdfRect` returns the axis-aligned PDF-space rectangle that covers the box. Use it for hit tests and annotations.
7. `clampBox(g, box, min)` keeps a box inside the displayed page with at least `min` points of size.

## Why

Most "my signature landed in the wrong place" bugs come from ignoring `/Rotate`, the CropBox offset or the y-axis flip. Keeping the UI in a single top-left display space, and converting once at export, removes all three.
