import { describe, expect, test } from 'bun:test';
import { formatPageRange, parsePageRange, parseRangeGroups, singlePageGroups } from '../src/pageRange';

describe('page range parser', () => {
  test('"1-3, 5" -> 0-based [0,1,2,4]', () => {
    expect(parsePageRange('1-3, 5', 9)).toEqual({ ok: true, pages: [0, 1, 2, 4] });
  });
  test('whitespace, en dash, open-ended and reverse ranges', () => {
    expect(parsePageRange(' 2 – 4 ,7 ', 9)).toEqual({ ok: true, pages: [1, 2, 3, 6] });
    expect(parsePageRange('7-', 9)).toEqual({ ok: true, pages: [6, 7, 8] });
    expect(parsePageRange('-2', 9)).toEqual({ ok: true, pages: [0, 1] });
    expect(parsePageRange('5-3', 9)).toEqual({ ok: true, pages: [4, 3, 2] });
    expect(parsePageRange('all', 3)).toEqual({ ok: true, pages: [0, 1, 2] });
  });
  test('dedupes by default, keeps duplicates when asked', () => {
    expect(parsePageRange('1-3, 2', 5)).toEqual({ ok: true, pages: [0, 1, 2] });
    expect(parsePageRange('1, 1', 5, { dedupe: false })).toEqual({ ok: true, pages: [0, 0] });
  });
  test('errors are clear', () => {
    const bad = (s: string, n = 5) => {
      const r = parsePageRange(s, n);
      expect(r.ok).toBe(false);
      return r.ok ? '' : r.error;
    };
    expect(bad('')).toMatch(/Enter pages/);
    expect(bad('0')).toMatch(/start at 1/);
    expect(bad('6')).toMatch(/Page 6 doesn't exist: this PDF has 5 pages/);
    expect(bad('2-9')).toMatch(/Page 9/);
    expect(bad('a-b')).toMatch(/not a page or range/);
    expect(bad('1-2-3')).toMatch(/not a page or range/);
    expect(parsePageRange('1', 0).ok).toBe(false);
  });
  test('groups for batch split', () => {
    expect(parseRangeGroups('1-3; 4-6\n7', 7)).toEqual({ ok: true, groups: [[0, 1, 2], [3, 4, 5], [6]] });
    expect(parseRangeGroups(' ; ', 3).ok).toBe(false);
    expect(parseRangeGroups('1-2; 9', 3).ok).toBe(false);
    expect(singlePageGroups(3)).toEqual([[0], [1], [2]]);
  });
  test('formatPageRange round-trips', () => {
    expect(formatPageRange([0, 1, 2, 4])).toBe('1-3, 5');
    expect(formatPageRange([])).toBe('');
    const r = parsePageRange(formatPageRange([0, 2, 3, 4, 8]), 9);
    expect(r).toEqual({ ok: true, pages: [0, 2, 3, 4, 8] });
  });
});
