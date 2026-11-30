# Leafnote v1.5.0 — floating navigation

- Floating Pencil/Pen, Highlight, Eraser, Type, Undo, and Redo palette below the header. Existing writing, text formatting, and autosave behavior are retained.
- Persistent **Pages** button with a thumbnail panel. Per-page **+**, **up**, **down**, and **trash** icons have accessible labels and 44px touch targets. Insertion targets that thumbnail's page; deletion confirms; boundaries and last-page deletion are protected.
- Repeated Add page after buttons are removed from the writing document.
- **Library → Settings** groups Language models, Dashboard, Server sync, app installation/update, and help. Language-model installation is available without searching first.
- Stylus pressure and finger/stylus mode remain in the writing popup; paper styles and PDF zoom are in Pages.
- Includes the confirmed `default_sni` correction for IP-address HTTPS connections that omit TLS SNI.

Existing client storage, sync protocol 3, server notes folder, and pairing format remain. Preserve the same origin, `.env`, and Caddy volumes. Follow [UPGRADE_v1.5.0.md](UPGRADE_v1.5.0.md) for your existing v1.4.1 installation, including your local Caddyfile edit. New installations use [BUNDLE_DEPLOYMENT.md](BUNDLE_DEPLOYMENT.md).

This release improves navigation; it does not claim measured iPad writing-latency gains or retrain Marathi recognition. Automatic recognition of उत्तम remains a reported accuracy limitation; manual corrections/search work. Shapes, scanning, attachments, general view zoom, text-file import, and bulk notebook/page assembly remain roadmap work. Existing PDF/board zoom controls remain available.

Source/model checks and automated app/server tests are recorded in VERIFICATION.md. Linux image build/startup and physical-device acceptance for this version must be completed on your server/iPad. Use TEST_PLAN.md and DEVICE_TESTING.md; test imports and deletion with disposable content first.
