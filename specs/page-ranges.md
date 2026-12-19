# Spec: page range input (extract / split)

Implemented in [`src/pageRange.ts`](../src/pageRange.ts); tested in [`test/pageRange.test.ts`](../test/pageRange.test.ts).

`parsePageRange(input, total, { dedupe })` takes 1-based input and returns `{ ok: true, pages }` with **0-based** indexes, or `{ ok: false, error }` with an error message a person can read.

| Input (total = 10) | Pages (1-based) |
|---|---|
| `all` or `*` | 1–10 |
| empty | error: "Enter pages, for example 1-3, 5." |
| `1-3, 7` | 1, 2, 3, 7 |
| `8-` | 8, 9, 10 (open-ended) |
| `-3` | 1, 2, 3 |
| `4-2` | 4, 3, 2 (reverse order kept) |
| `2–4` (en dash) | 2, 3, 4 |
| `0`, `11`, `a-b` | error, naming the bad part and the valid range |

- Duplicates are removed by default (first occurrence kept). Pass `{ dedupe: false }` to allow `1,1`.
- `parseRangeGroups("1-2; 3-5\n6")` splits on `;` or a newline into one output document per group (batch split).
- `singlePageGroups(total)` gives one group per page ("split every page").
- `formatPageRange([0,1,2,6])` gives `"1-3, 7"`.
