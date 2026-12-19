/**
 * Free vs Pro rules (pure, testable).
 * Free: up to 3 signed / merged / split PDF exports per local day (stored in localStorage), up to 5 pages per PDF,
 * merge up to 2 PDFs at a time, draw / type / upload signatures, dates, text and checkmarks. The one-click samples
 * are always free and never counted.
 * Pro: unlimited exports and pages, saved signature / initials profiles, batch merge (any number of PDFs) and batch split.
 */
export const FREE_DAILY_EXPORTS = 3;
export const FREE_PAGES_PER_PDF = 5;
export const FREE_MERGE_FILES = 2;


export interface ExportLog {
  day: string;
  count: number;
}

export function localDay(now: Date = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** Resets the counter on a new local day and repairs malformed values. */
export function normalizeLog(log: Partial<ExportLog> | null | undefined, day: string): ExportLog {
  if (!log || log.day !== day || typeof log.count !== 'number' || !Number.isFinite(log.count) || log.count < 0) return { day, count: 0 };
  return { day, count: Math.floor(log.count) };
}

export type ExportDecision =
  | { allowed: true; counted: boolean; log: ExportLog; remaining: number }
  | { allowed: false; log: ExportLog; remaining: 0 };

/** Decide whether one more export may run, returning the updated log (the caller persists it after a successful export). */
export function decideExport(opts: { pro: boolean; sample: boolean; log: ExportLog; limit?: number }): ExportDecision {
  const limit = opts.limit ?? FREE_DAILY_EXPORTS;
  const { log } = opts;
  const remaining = Math.max(0, limit - log.count);
  if (opts.pro || opts.sample) return { allowed: true, counted: false, log, remaining };
  if (log.count >= limit) return { allowed: false, log, remaining: 0 };
  const next = { day: log.day, count: log.count + 1 };
  return { allowed: true, counted: true, log: next, remaining: limit - next.count };
}

/** Max pages a PDF may have to be opened. */
export function pageLimit(pro: boolean): number {
  return pro ? Infinity : FREE_PAGES_PER_PDF;
}

export function withinPageLimit(pro: boolean, pages: number): boolean {
  return pages <= pageLimit(pro);
}

/** How many PDFs can be combined in one merge. */
export function mergeLimit(pro: boolean): number {
  return pro ? Infinity : FREE_MERGE_FILES;
}

export function canBatchSplit(pro: boolean): boolean {
  return pro;
}

export function canSaveProfiles(pro: boolean): boolean {
  return pro;
}

