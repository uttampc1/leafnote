# Floating navigation — v1.5.0

The approved iPad concept is applied to the local app: a floating Pencil/Highlight/Eraser/Type palette with undo/redo, a persistent Pages button, and library-only Settings. Pages provides thumbnails, insertion, paper styles, page movement/removal, and existing PDF zoom controls. Language models, server sync, Dashboard, app installation/update and help are under Library → Settings. Stylus pressure/input-mode options remain contextual to writing tools.

The source change preserves the existing storage/editing/PDF/page-order APIs. It does not migrate or clear notes. The v1.4.1 Git bundle stays unchanged. These changes are packaged separately in v1.5.0; no hosted deployment is made for this release.

Review at http://127.0.0.1:4173/ using the same browser profile as your existing local notes. If an old offline shell remains, close other local app tabs and use Library → Settings → Update app when offered. Do not clear site data.

Try opening a note, changing the Pencil tool, typing, opening Pages and selecting/moving/adding a page, then returning to Library. Check Grid/List, a PDF, and a brainstorm board. On small screens Pages overlays the document and closes explicitly; on wider screens it sits beside the paper. Physical-device smoothness and touch ergonomics still need hands-on review.

Automated verification adds Pages selection/movement/last-page protection and Settings → Language models dialog transitions to the full editing/save/reload/PDF/board/recovery integration suite. Layout appearance still requires browser/device inspection.

Page thumbnails now expose four direct icon buttons: add after this page, move up, move down, and delete. Icons have page-specific accessible labels, tooltips, and 44px touch targets. Boundary movement and last-page deletion are disabled; deletion still confirms. The old Page actions dropdown is removed from the page navigator.

The repeated add-page buttons below document pages and the extra text add button in Pages are removed from the writing layout. Use each thumbnail’s plus icon to insert directly after that page.
