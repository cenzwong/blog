---
id: TASK-017
title: Add Rolling Toolbox, Pinned Workspace Part 2
status: done
dependencies: []
priority: 17
---

# Add Rolling Toolbox, Pinned Workspace Part 2

## Evidence and remaining checks (2026-11-29)
- Added the supplied article with the requested publication metadata and Beyond Python series order.
- `mise run test` built and validated the site, rendered 37 Mermaid diagrams in both themes, and passed 14 unit tests and 28 Node tests. Playwright reported 66 passed, 3 skipped and one failure: the desktop archive screenshot differs after adding the article. The checkout also contained an unrelated uncommitted article and modified archive baselines, which were preserved; the archive baseline needs reconciliation against the intended published content.
- Manual visual review of this article and its diagrams remains outstanding.
