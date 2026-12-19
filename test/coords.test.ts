import { describe, expect, test } from 'bun:test';
import { boxToPdfPlacement, boxToPdfRect, clampBox, displaySize, displayToPdf, normRotation, pdfToDisplay, pdfToViewport, viewportToPdf, type PageGeom, type Rotation } from '../src/coords';

const A4: PageGeom = { x0: 0, y0: 0, width: 595, height: 842, rotation: 0 };

describe('coordinate mapping: viewport pixels <-> PDF bottom-left points', () => {
  test('unrotated A4: top-left of the canvas is (0, 842) and bottom-right is (595, 0)', () => {
    expect(viewportToPdf(A4, 0, 0, 1.5)).toEqual({ x: 0, y: 842 });
    expect(viewportToPdf(A4, 595 * 1.5, 842 * 1.5, 1.5)).toEqual({ x: 595, y: 0 });
    expect(viewportToPdf(A4, 150, 300, 1.5)).toEqual({ x: 100, y: 642 });
  });

  test('scale cancels out: same PDF point at any zoom', () => {
    for (const s of [0.5, 1, 1.33, 2, 3]) {
      const p = viewportToPdf(A4, 120 * s, 400 * s, s);
      expect(p.x).toBeCloseTo(120, 9);
      expect(p.y).toBeCloseTo(442, 9);
    }
  });

  test('crop box offset (e.g. /CropBox [36 36 576 756]) is honoured', () => {
    const g: PageGeom = { x0: 36, y0: 36, width: 540, height: 720, rotation: 0 };
    expect(displayToPdf(g, 0, 0)).toEqual({ x: 36, y: 756 });
    expect(displayToPdf(g, 540, 720)).toEqual({ x: 576, y: 36 });
  });

  test('rotated pages map corners correctly (/Rotate 90, 180, 270)', () => {
    const r90: PageGeom = { ...A4, rotation: 90 };
    expect(displaySize(r90)).toEqual({ width: 842, height: 595 });
    // Rotating clockwise by 90 puts the PDF origin (0,0) at the display top-left.
    expect(displayToPdf(r90, 0, 0)).toEqual({ x: 0, y: 0 });
    expect(displayToPdf(r90, 842, 0)).toEqual({ x: 0, y: 842 });
    const r180: PageGeom = { ...A4, rotation: 180 };
    expect(displayToPdf(r180, 0, 0)).toEqual({ x: 595, y: 0 });
    const r270: PageGeom = { ...A4, rotation: 270 };
    expect(displayToPdf(r270, 0, 0)).toEqual({ x: 595, y: 842 });
  });

  test('pdfToDisplay is the exact inverse for every rotation and offset', () => {
    for (const rot of [0, 90, 180, 270] as Rotation[]) {
      const g: PageGeom = { x0: 12, y0: -7, width: 612, height: 792, rotation: rot };
      for (const [dx, dy] of [[0, 0], [10, 20], [300.5, 77.25], [displaySize(g).width, displaySize(g).height]]) {
        const p = displayToPdf(g, dx, dy);
        const back = pdfToDisplay(g, p.x, p.y);
        expect(back.x).toBeCloseTo(dx, 9);
        expect(back.y).toBeCloseTo(dy, 9);
        const v = pdfToViewport(g, p.x, p.y, 1.7);
        expect(v.x).toBeCloseTo(dx * 1.7, 9);
      }
    }
  });

  test('box placement anchors at the displayed bottom-left and rotates with the page', () => {
    const box = { x: 100, y: 200, w: 150, h: 40 };
    expect(boxToPdfPlacement(A4, box)).toEqual({ x: 100, y: 602, width: 150, height: 40, rotate: 0 });
    expect(boxToPdfRect(A4, box)).toEqual({ x: 100, y: 602, width: 150, height: 40 });
    const r90: PageGeom = { ...A4, rotation: 90 };
    const p = boxToPdfPlacement(r90, box);
    expect(p).toEqual({ x: 240, y: 100, width: 150, height: 40, rotate: 90 });
    // The rotated rect covers the same area, transposed.
    expect(boxToPdfRect(r90, box)).toEqual({ x: 200, y: 100, width: 40, height: 150 });
  });

  test('normRotation and clampBox', () => {
    expect(normRotation(-90)).toBe(270);
    expect(normRotation(450)).toBe(90);
    expect(normRotation(360)).toBe(0);
    expect(clampBox(A4, { x: -20, y: 830, w: 100, h: 40 })).toEqual({ x: 0, y: 802, w: 100, h: 40 });
    expect(clampBox(A4, { x: 10, y: 10, w: 2, h: 2 }, 8)).toEqual({ x: 10, y: 10, w: 8, h: 8 });
    expect(clampBox(A4, { x: 0, y: 0, w: 9999, h: 20 }).w).toBe(595);
  });
});
