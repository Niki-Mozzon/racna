---
'racna': patch
---

Fix the ignore/watch button opening a blank "new rule" form when an entry is already covered by a wildcard rule (for example `status/*` covering `status/404`). It now opens the existing rule that governs the entry, so you edit or move that rule instead of unknowingly creating an overlapping duplicate that the current watch-over-ignore precedence would silently shadow.
