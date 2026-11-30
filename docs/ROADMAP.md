# Leafnote roadmap

Future work requested by the user. These items are planned for discussion, not implemented or included in the released v1.4.1 bundle. Priority/order has not been agreed.

## Document scanning into the current note

Capture a paper document with a device camera, review the scan, and insert it into the currently open note. Proposed controls: crop, rotate/straighten, retake, and add multiple scans. Confirm whether insertion should create pages, place images on a page, or offer both. Search/OCR for scanned documents is a separate scope decision; current handwriting recognition does not establish printed-document OCR support.

## View zoom

Zoom in/out of the note or document view without changing saved ink, text sizes, or page dimensions. Proposed controls: zoom buttons, percentage, Fit page/Fit width, and touch pinch where supported. Maintain alignment and accurate drawing/selection at every zoom level. Define behavior separately for paged notes/PDFs and the expansive brainstorm board.

## Note attachments

Attach PDFs, audio recordings, and video URLs to the current note/document. Provide an obvious attachment list with open/play and remove controls. Distinguish attaching an original PDF from importing its pages for markup. Audio-file attachment is requested; recording/transcription is not implied. Video URLs are links and do not imply downloading or storing videos offline.

Decide attachment size/type limits, offline availability, sync and backup inclusion, Git-history retention, Dashboard storage accounting, and removal behavior before implementation. Proposed default: local files included in backup/sync; linked videos require connectivity unless separately supported.

## Collect pages and notes into notebooks

Allow users to create pages freely, select some or all pages/notes, and organize the selection afterward. Preserve the distinction:

- A **notebook** groups separate notes/documents.
- A **note/document** contains an ordered set of pages.

Proposed actions: select notes and create/move to a notebook; select pages from one or more notes and assemble them into a new note with a chosen name, order, and destination notebook. Confirm copy versus move before applying either; avoid silent removal from originals. Preserve page styles, ink, typed text, recognition text, PDF originals/annotation alignment, and define how attachments travel. Preview selection/order before committing; include backup, offline, sync/conflict, and revision-recovery checks.

## Previously discussed follow-ups

- **Editable shapes:** circle/ellipse, square/rectangle, triangle, line, and arrow; resize/move/rotate, outline color/thickness, optional fill, duplicate/delete. Proposed Shapes popup; support note/PDF save/export/sync. Discuss before implementation; connected board arrows remain a distinct concept.
- **Editable plain-text file import:** import `.txt` as editable text rather than a PDF/image. Deferred; pasting into a Type box is currently supported.

## Implementation gate

Agree the interaction and scope for an item before implementing it. None of these items changes the existing release bundle. Add acceptance cases to TEST_PLAN.md when a feature is implemented, including stylus/touch input, offline reopen, exports/backups, and synchronization as applicable.
