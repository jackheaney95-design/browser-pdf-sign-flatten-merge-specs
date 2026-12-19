# Browser PDF sign, flatten & merge specs (CC0)

Small, dependency-free TypeScript reference modules and specs from [SignDrop](https://signdrop.crispsuite.com), CrispSuite's browser-local PDF fill & sign tool. SignDrop lets you draw, type or upload a signature, add initials, dates, text and checkmarks, fill form fields and flatten everything into the PDF. It can also merge, split, reorder and rotate pages, all without uploading the file. These modules are published under **CC0 1.0**, so anyone can read, reuse or improve them. They make no network calls and don't touch the DOM.

**Try it live:** https://signdrop.crispsuite.com. Click the "Mutual NDA" or "Contractor onboarding" sample to run the real engine on a fictional document.

## What's here

| Module | What it does | Spec |
|---|---|---|
| `src/coords.ts` | Display (top-left, rotated) ↔ PDF (bottom-left, unrotated) coordinates with CropBox offset and 0/90/180/270 rotation; box → pdf-lib placement | [coordinate-mapping.md](specs/coordinate-mapping.md) |
| `src/pageRange.ts` | 1-based page range parser (`1-3, 7`, `8-`, `4-2`, `all`), range groups for batch split, formatter | [page-ranges.md](specs/page-ranges.md) |
| `src/pageList.ts` | Pure merge / reorder / rotate / delete / extract page-list helpers | [merge-split-reorder.md](specs/merge-split-reorder.md) |
| `src/gating.ts` | Free vs Pro rules: daily export counter, page and merge limits | [merge-split-reorder.md](specs/merge-split-reorder.md#free-vs-pro-signdrops-rules) |

## Run the tests

```sh
bun test
```

## Not legal advice

SignDrop places a visual electronic signature. It is not a certificate-based (PKI) or qualified electronic signature (QES), and nothing here is legal advice. Check what the document and the other party require.

## License

[CC0 1.0 Universal](LICENSE). No rights reserved.
