# Vendored browser libraries

These files are served from this repository instead of a third-party CDN so
the page can use a strict Content-Security-Policy and avoid a runtime
supply-chain dependency.

| File | Version | License | Source |
|---|---|---|---|
| `pdfjs/pdf.min.mjs` | 6.5.438 | Apache-2.0 | https://cdnjs.cloudflare.com/ajax/libs/pdf.js/6.5.438/pdf.min.mjs |
| `pdfjs/pdf.worker.min.mjs` | 6.5.438 | Apache-2.0 | https://cdnjs.cloudflare.com/ajax/libs/pdf.js/6.5.438/pdf.worker.min.mjs |
| `jspdf/jspdf.umd.min.js` | 4.2.1 | MIT | https://cdnjs.cloudflare.com/ajax/libs/jspdf/4.2.1/jspdf.umd.min.js |

Update both PDF.js files together, then re-test PDF upload and the Full
Dossier download. PDF.js 6.x is an ES module, so `js/demo.js` imports it
dynamically instead of using a classic `<script>` tag.
