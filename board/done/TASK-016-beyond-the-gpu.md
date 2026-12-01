---
id: TASK-016
title: Add Beyond the GPU article
status: done
dependencies: []
priority: 16
---

# Add Beyond the GPU article

## Evidence (2026-12-01)
- Added the supplied article with publication metadata and the `beyond-the-gpu` slug.
- `mise run check` passed with no diagnostics.
- `mise run test` passed outside the sandbox: the production build rendered 19 Mermaid diagrams in both themes, 14 unit tests and 28 Node tests passed, and Playwright reported 67 passed and 3 skipped. Updated the desktop and mobile archive screenshots to reflect the new article.
- In Chrome Canary 160 at the local `/blog/posts/beyond-the-gpu/` preview, reviewed the article from introduction through references and all nine rendered Mermaid diagrams. Labels, flow, source disclosures, tables and section layout were visible; no rendering defects were found.
- The current full suite, after adding the legacy alias regression checks and refreshing the desktop archive baseline, built 37 articles, passed 14 Vitest tests and 29 Node tests, and reported 67 Playwright checks passed with 3 intentional skips.
