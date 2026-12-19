/**
 * Coordinate mapping between what you see on screen and PDF user space (pure, no DOM).
 *
 * Display space: the page as pdf.js shows it (after /Rotate is applied), origin at the TOP-LEFT, y pointing down,
 * measured in PDF points at scale 1. Viewport (canvas CSS pixel) coords are display coords multiplied by `scale`.
 * PDF space: the page's own user space, origin at the BOTTOM-LEFT of the media box, y pointing up, in points.
 * The visible area is the crop box (x0, y0, width, height), which is what pdf.js renders.
 */
export type Rotation = 0 | 90 | 180 | 270;

export interface PageGeom {
  /** Crop box lower-left corner in PDF space. */
  x0: number;
  y0: number;
  /** Unrotated crop box size in points. */
  width: number;
  height: number;
  /** Page /Rotate, clockwise, normalised to 0/90/180/270. */
  rotation: Rotation;
}

/** A box in display space (top-left origin, points at scale 1). */
export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Point {
  x: number;
  y: number;
}

export function normRotation(deg: number): Rotation {
  const r = ((Math.round(deg / 90) * 90) % 360 + 360) % 360;
  return r as Rotation;
}

/** Size of the page as displayed (width and height swap for 90 / 270). */
export function displaySize(g: PageGeom): { width: number; height: number } {
  return g.rotation === 90 || g.rotation === 270 ? { width: g.height, height: g.width } : { width: g.width, height: g.height };
}

/** Display point (top-left origin, y down) -> PDF user-space point (bottom-left origin, y up). */
export function displayToPdf(g: PageGeom, dx: number, dy: number): Point {
  const y1 = g.y0 + g.height;
  switch (g.rotation) {
    case 0:
      return { x: g.x0 + dx, y: y1 - dy };
    case 90:
      return { x: g.x0 + dy, y: g.y0 + dx };
    case 180:
      return { x: g.x0 + g.width - dx, y: g.y0 + dy };
    case 270:
      return { x: g.x0 + g.width - dy, y: y1 - dx };
  }
}

/** PDF user-space point -> display point. Exact inverse of displayToPdf. */
export function pdfToDisplay(g: PageGeom, x: number, y: number): Point {
  const y1 = g.y0 + g.height;
  switch (g.rotation) {
    case 0:
      return { x: x - g.x0, y: y1 - y };
    case 90:
      return { x: y - g.y0, y: x - g.x0 };
    case 180:
      return { x: g.x0 + g.width - x, y: y - g.y0 };
    case 270:
      return { x: y1 - y, y: g.x0 + g.width - x };
  }
}

/** Canvas / CSS pixel inside the rendered page -> PDF point. */
export function viewportToPdf(g: PageGeom, px: number, py: number, scale: number): Point {
  return displayToPdf(g, px / scale, py / scale);
}

/** PDF point -> canvas / CSS pixel inside the rendered page. */
export function pdfToViewport(g: PageGeom, x: number, y: number, scale: number): Point {
  const d = pdfToDisplay(g, x, y);
  return { x: d.x * scale, y: d.y * scale };
}

/**
 * Where to draw an upright box with pdf-lib so it lands exactly where it was shown on screen.
 * pdf-lib rotates images and text counter-clockwise about their bottom-left anchor, so we anchor at the box's
 * bottom-left corner as displayed and rotate by the page rotation, which cancels the viewer's clockwise /Rotate.
 */
export function boxToPdfPlacement(g: PageGeom, box: Box): { x: number; y: number; width: number; height: number; rotate: number } {
  const anchor = displayToPdf(g, box.x, box.y + box.h);
  return { x: anchor.x, y: anchor.y, width: box.w, height: box.h, rotate: g.rotation };
}

/** Axis-aligned PDF-space rectangle covered by a display box (useful for checks and redaction-style math). */
export function boxToPdfRect(g: PageGeom, box: Box): { x: number; y: number; width: number; height: number } {
  const a = displayToPdf(g, box.x, box.y);
  const b = displayToPdf(g, box.x + box.w, box.y + box.h);
  return { x: Math.min(a.x, b.x), y: Math.min(a.y, b.y), width: Math.abs(a.x - b.x), height: Math.abs(a.y - b.y) };
}

/** Keeps a box inside the displayed page and at least minimum size. */
export function clampBox(g: PageGeom, box: Box, min = 8): Box {
  const { width, height } = displaySize(g);
  const w = Math.min(Math.max(box.w, min), width);
  const h = Math.min(Math.max(box.h, min), height);
  const x = Math.min(Math.max(box.x, 0), width - w);
  const y = Math.min(Math.max(box.y, 0), height - h);
  return { x, y, w, h };
}
