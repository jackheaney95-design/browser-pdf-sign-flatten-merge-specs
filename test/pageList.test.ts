import { describe, expect, test } from 'bun:test';
import { baseName, deletePage, movePage, pagesOf, pickPages, rotatePage, type SourcePdf } from '../src/pageList';
import { parsePageRange } from '../src/pageRange';

const src = (id: string, pageCount: number): SourcePdf => ({ id, name: `${id}.pdf`, bytes: new Uint8Array(), pageCount });
const order = (p: ReturnType<typeof pagesOf>) => p.map((x) => `${x.src}:${x.index}@${x.rotation}`);

describe('merge page list', () => {
  test('pagesOf lists every page of every source, in file order', () => {
    expect(order(pagesOf([src('a', 2), src('b', 1)]))).toEqual(['a:0@0', 'a:1@0', 'b:0@0']);
    expect(new Set(pagesOf([src('a', 3)]).map((p) => p.key)).size).toBe(3);
  });
  test('movePage reorders and ignores out-of-range or no-op moves', () => {
    const p = pagesOf([src('a', 3)]);
    expect(order(movePage(p, 2, 0))).toEqual(['a:2@0', 'a:0@0', 'a:1@0']);
    expect(order(movePage(p, 0, 2))).toEqual(['a:1@0', 'a:2@0', 'a:0@0']);
    expect(movePage(p, 0, 9)).toBe(p);
    expect(movePage(p, -1, 0)).toBe(p);
    expect(movePage(p, 1, 1)).toBe(p);
  });
  test('rotatePage normalises to 0/90/180/270 and leaves other pages alone', () => {
    let p = pagesOf([src('a', 2)]);
    p = rotatePage(p, 1);
    expect(p[1].rotation).toBe(90);
    p = rotatePage(p, 1, -180);
    expect(p[1].rotation).toBe(270);
    p = rotatePage(rotatePage(p, 1), 1, 360);
    expect(p[1].rotation).toBe(0);
    expect(p[0].rotation).toBe(0);
  });
  test('deletePage and pickPages (extract) by parsed range', () => {
    const p = pagesOf([src('a', 5)]);
    expect(order(deletePage(p, 0))[0]).toBe('a:1@0');
    expect(deletePage(p, 0)).toHaveLength(4);
    expect(order(pickPages(p, (parsePageRange('4-2', 5) as { pages: number[] }).pages))).toEqual(['a:3@0', 'a:2@0', 'a:1@0']);
    expect(pickPages(p, [0, 99])).toHaveLength(1);
  });
  test('baseName makes a safe output name', () => {
    expect(baseName('Signed contract (v2).pdf')).toBe('Signed-contract-v2');
    expect(baseName('.pdf').length).toBeGreaterThan(0);
  });
});
