/** Page-list helpers (pure, no pdf-lib) so the UI can reorder / rotate / delete pages without loading pdf-lib. */
import { normRotation } from './coords';

export interface SourcePdf {
  id: string;
  name: string;
  bytes: Uint8Array;
  pageCount: number;
}

export interface PageRef {
  /** Unique id for React keys and drag/reorder. */
  key: string;
  src: string;
  /** 0-based page index inside the source PDF. */
  index: number;
  /** Extra clockwise rotation applied by the user (0/90/180/270), added to the page's own /Rotate. */
  rotation: number;
}

/** Initial page list for a set of sources (all pages, in order). */
export function pagesOf(sources: SourcePdf[]): PageRef[] {
  return sources.flatMap((s) => Array.from({ length: s.pageCount }, (_, i) => ({ key: `${s.id}:${i}`, src: s.id, index: i, rotation: 0 })));
}

export function movePage(pages: PageRef[], from: number, to: number): PageRef[] {
  if (from < 0 || from >= pages.length || to < 0 || to >= pages.length || from === to) return pages;
  const next = pages.slice();
  const [p] = next.splice(from, 1);
  next.splice(to, 0, p);
  return next;
}

export function rotatePage(pages: PageRef[], at: number, by = 90): PageRef[] {
  return pages.map((p, i) => (i === at ? { ...p, rotation: normRotation(p.rotation + by) } : p));
}

export function deletePage(pages: PageRef[], at: number): PageRef[] {
  return pages.filter((_, i) => i !== at);
}

export function pickPages(pages: PageRef[], indexes: number[]): PageRef[] {
  return indexes.map((i) => pages[i]).filter(Boolean);
}

/** "Signed contract (v2).pdf" -> "Signed-contract-v2" (safe across operating systems). */
export function baseName(fileName: string): string {
  const stem = fileName.replace(/\.[A-Za-z0-9]{1,5}$/, '');
  const safe = stem.replace(/[\\/:*?"<>|()\u0000-\u001f]+/g, '-').replace(/\s+/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '');
  return safe.slice(0, 60) || 'document';
}
