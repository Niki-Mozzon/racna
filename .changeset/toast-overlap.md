---
'racna': patch
---

Fix the notification toast overlapping the panel. The toast now lives in the overlay's bottom-anchored column, so it always sits above the badge/panel with a gap and reflows as the panel grows. Applies to both the watch-rule and rate toasts.
