---
id: TASK-018
title: Publish the Kubernetes article and shared blog redesign
status: done
dependencies: []
priority: 18
---

# Publish the Kubernetes article and shared blog redesign

## Acceptance
- Publish the supplied Kubernetes article with its interactive scheduler.
- Apply the reference palette and diagram styling across article pages.
- Show the generated article catalog below each article header.
- Verify the production deployment and canonical article URL.

## Evidence so far (2026-12-03)
- Local Chrome review covered the new article, its top catalog, the HTML diagrams, and the light and dark themes.
- `mise run check` reported 0 errors, 0 warnings and 0 hints.
- `mise run test` passed: 14 Vitest tests, 31 Node tests, and 67 Playwright tests; 3 browser checks were skipped by their configured scope.
- Refreshed 20 desktop and mobile visual snapshots after manually reviewing the new presentation.
- Commit `edffa9e` was pushed to `origin/main`. GitHub Pages workflow run 39 completed successfully, including production checks, performance measurement, artifact upload and deployment.
- Chrome Canary confirmed the canonical article URL serves the article, catalog, and refreshed dark theme: `https://cenzwong.github.io/blog/posts/kubernetes-from-pods-to-hardware/`.
