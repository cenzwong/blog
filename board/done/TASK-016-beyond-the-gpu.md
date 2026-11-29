---
id: TASK-016
title: Add Beyond the GPU article
status: done
dependencies: []
priority: 16
---

# Add Beyond the GPU article

## Evidence and remaining checks (2026-11-29)
- Added the supplied article with publication metadata and the `beyond-the-gpu` slug.
- `mise run check` passed with no diagnostics.
- `mise run test` passed outside the sandbox: the production build rendered 19 Mermaid diagrams in both themes, 14 unit tests and 28 Node tests passed, and Playwright reported 67 passed and 3 skipped. Updated the desktop and mobile archive screenshots to reflect the new article.
- A manual visual review of the new article and its individual diagrams remains outstanding.
