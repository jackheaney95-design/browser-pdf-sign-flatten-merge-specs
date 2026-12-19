/**
 * Page range parsing (pure). Input uses 1-based page numbers like a print dialog: "1-3, 5", "2-", "-4", "all", "7-5".
 * Output is 0-based page indexes in the order written. Groups for batch split are separated by ";" or new lines.
 */
export type RangeResult = { ok: true; pages: number[] } | { ok: false; error: string };
export type GroupsResult = { ok: true; groups: number[][] } | { ok: false; error: string };

const DASH = /\s*[-\u2010-\u2015\u2212]\s*/;

export function parsePageRange(input: string, total: number, opts: { dedupe?: boolean } = {}): RangeResult {
  const dedupe = opts.dedupe ?? true;
  if (!Number.isInteger(total) || total < 1) return { ok: false, error: 'The document has no pages.' };
  const raw = (input ?? '').trim();
  if (!raw) return { ok: false, error: 'Enter pages, for example 1-3, 5.' };
  if (/^(all|\*)$/i.test(raw)) return { ok: true, pages: Array.from({ length: total }, (_, i) => i) };
  const out: number[] = [];
  for (const part of raw.split(/\s*,\s*/)) {
    if (!part) continue;
    let a: number;
    let b: number;
    if (/^\d+$/.test(part)) {
      a = b = Number(part);
    } else {
      const m = part.split(DASH);
      if (m.length !== 2 || !/^\d*$/.test(m[0]) || !/^\d*$/.test(m[1]) || (m[0] === '' && m[1] === '')) {
        return { ok: false, error: `"${part}" is not a page or range. Use numbers like 2 or 4-6.` };
      }
      a = m[0] === '' ? 1 : Number(m[0]);
      b = m[1] === '' ? total : Number(m[1]);
    }
    if (a < 1 || b < 1) return { ok: false, error: 'Page numbers start at 1.' };
    if (a > total || b > total) return { ok: false, error: `Page ${Math.max(a, b)} doesn't exist: this PDF has ${total} page${total === 1 ? '' : 's'}.` };
    const step = a <= b ? 1 : -1;
    for (let p = a; step > 0 ? p <= b : p >= b; p += step) out.push(p - 1);
  }
  if (!out.length) return { ok: false, error: 'Enter pages, for example 1-3, 5.' };
  return { ok: true, pages: dedupe ? [...new Set(out)] : out };
}

/** "1-3; 4-6; 7" -> [[0,1,2],[3,4,5],[6]]. Each group becomes its own PDF. */
export function parseRangeGroups(input: string, total: number): GroupsResult {
  const parts = (input ?? '').split(/\s*[;\n]\s*/).filter((s) => s.trim());
  if (!parts.length) return { ok: false, error: 'Enter at least one range, for example 1-3; 4-6.' };
  const groups: number[][] = [];
  for (const p of parts) {
    const r = parsePageRange(p, total);
    if (!r.ok) return r;
    groups.push(r.pages);
  }
  return { ok: true, groups };
}

/** Every page on its own: [[0],[1],...]. */
export function singlePageGroups(total: number): number[][] {
  return Array.from({ length: Math.max(0, total) }, (_, i) => [i]);
}

/** 0-based indexes -> compact 1-based text, e.g. [0,1,2,4] -> "1-3, 5". */
export function formatPageRange(pages: number[]): string {
  const parts: string[] = [];
  let i = 0;
  while (i < pages.length) {
    let j = i;
    while (j + 1 < pages.length && pages[j + 1] === pages[j] + 1) j++;
    parts.push(j > i ? `${pages[i] + 1}-${pages[j] + 1}` : `${pages[i] + 1}`);
    i = j + 1;
  }
  return parts.join(', ');
}
