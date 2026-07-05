# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

Future releases are managed by [Changesets](https://github.com/changesets/changesets).
Entries are generated from per-change changeset files at release time.

## 0.2.0

### Minor Changes

- 781d829: Flip the error panel to newest-at-bottom, matching the DevTools console and the toast stack. The list now sticks to the bottom as new errors arrive and holds your position when you scroll up to read history, and the paused-capture notice moved to the bottom edge.
- c9f40a0: Add a one-time "rate it" nudge. After sustained, deliberate use (opening errors, copying, exporting) an unobtrusive toast invites a Chrome Web Store review. The score is kept on-device only (no telemetry) and the prompt never reappears once the user has rated.
- ce2c9ee: Rename the extension to "Racna - Error Notifier & Failed Request Catcher" and rewrite the Chrome Web Store short description: it now leads with the one-click AI handoff and keeps the key search terms (error notifier, console errors, failed requests) for discoverability.
- 376f916: Stack notification toasts instead of replacing them. Up to three toasts now stack in the overlay's bottom-anchored column (newest nearest the panel), each sliding in from the right, and the oldest slides out as new ones arrive. The rate prompt pins to the bottom and is never evicted. Each toast holds its own entry, so its View and Rule buttons keep working even after the panel is cleared.

### Patch Changes

- fb96c31: Fix the ignore/watch button opening a blank "new rule" form when an entry is already covered by a wildcard rule (for example `status/*` covering `status/404`). It now opens the existing rule that governs the entry, so you edit or move that rule instead of unknowingly creating an overlapping duplicate that the current watch-over-ignore precedence would silently shadow.
- 2d918db: Fix the notification toast overlapping the panel. The toast now lives in the overlay's bottom-anchored column, so it always sits above the badge/panel with a gap and reflows as the panel grows. Applies to both the watch-rule and rate toasts.

## 0.1.0

### Added

- First version of the extension: error and network capture, overlay panel,
  ignore/watch rules, Markdown export with an AI-ready format toggle,
  per-site enable
- Project setup: TypeScript strict mode, esbuild, ESLint flat config, Prettier,
  Husky + lint-staged, commitlint, Vitest, Changesets, GitHub Actions CI
- Octagram brand mark
- Community files: LICENSE, README, CONTRIBUTING, SECURITY, CODE_OF_CONDUCT,
  issue and PR templates, Dependabot config
