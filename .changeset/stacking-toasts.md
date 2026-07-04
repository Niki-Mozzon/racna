---
'racna': minor
---

Stack notification toasts instead of replacing them. Up to three toasts now stack in the overlay's bottom-anchored column (newest nearest the panel), each sliding in from the right, and the oldest slides out as new ones arrive. The rate prompt pins to the bottom and is never evicted. Each toast holds its own entry, so its View and Rule buttons keep working even after the panel is cleared.
