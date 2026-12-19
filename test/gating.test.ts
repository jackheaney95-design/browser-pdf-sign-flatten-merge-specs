import { describe, expect, test } from 'bun:test';
import { canBatchSplit, canSaveProfiles, decideExport, FREE_DAILY_EXPORTS, localDay, mergeLimit, normalizeLog, pageLimit, withinPageLimit } from '../src/gating';

describe('free vs pro gating', () => {
  test('3 counted exports per local day, then blocked; resets on a new day', () => {
    let log = normalizeLog(null, '2026-12-19');
    for (let i = 0; i < FREE_DAILY_EXPORTS; i++) {
      const d = decideExport({ pro: false, sample: false, log });
      expect(d.allowed).toBe(true);
      log = d.log;
    }
    expect(log.count).toBe(3);
    expect(decideExport({ pro: false, sample: false, log }).allowed).toBe(false);
    expect(normalizeLog(log, '2026-12-20')).toEqual({ day: '2026-12-20', count: 0 });
  });
  test('samples and Pro never count', () => {
    const log = { day: '2026-12-19', count: 3 };
    const s = decideExport({ pro: false, sample: true, log });
    expect(s.allowed && !s.counted).toBe(true);
    const p = decideExport({ pro: true, sample: false, log });
    expect(p.allowed && p.log.count).toBe(3);
  });
  test('malformed logs are repaired', () => {
    expect(normalizeLog({ day: '2026-12-19', count: -4 }, '2026-12-19').count).toBe(0);
    expect(normalizeLog({ day: '2026-12-19', count: Number.NaN }, '2026-12-19').count).toBe(0);
    expect(normalizeLog({ day: '2026-12-19', count: 2.7 }, '2026-12-19').count).toBe(2);
  });
  test('page, merge, batch split and profile limits', () => {
    expect(pageLimit(false)).toBe(5);
    expect(withinPageLimit(false, 5)).toBe(true);
    expect(withinPageLimit(false, 6)).toBe(false);
    expect(withinPageLimit(true, 500)).toBe(true);
    expect(mergeLimit(false)).toBe(2);
    expect(mergeLimit(true)).toBe(Infinity);
    expect(canBatchSplit(false) || canSaveProfiles(false)).toBe(false);
    expect(canBatchSplit(true) && canSaveProfiles(true)).toBe(true);
  });
  test('localDay uses the local calendar date', () => {
    expect(localDay(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05');
  });
});
