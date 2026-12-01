---
id: TASK-005
title: CI, documentation and production evidence
status: done
dependencies: [TASK-003, TASK-004]
priority: 5
---

# CI, documentation and production evidence

## Scope
CI build, validation and deployment, developer documentation, and browser, performance, accessibility, and security verification.

## Acceptance
- Pull requests validate; production branch deploys only validated `dist`.
- Architecture decisions and local workflows documented.
- Browser, accessibility, SEO and performance evidence is measured and scoped accurately.

## Evidence so far
- PR build/test validation and production artifact validation are configured; Pages permissions are scoped to the deploy job.
- The [documentation index](../../docs/README.md) covers the static build, authoring, mise tasks, and deployment.
- On 2026-11-27, `mise run test` passed for both `/blog/` and `/` with the pinned Node.js and Python runtimes. Each run validated the artifacts, indexed eight articles, and passed eight Python tests and five Node tests. The local preview and development tasks served the homepage and a direct article route.
- Local direct routes, legacy redirects, on-demand Pagefind, no-JavaScript article access, Mermaid/light-dark/error fallback, math/highlighting, Python worker and iframe sandbox were checked.
- The development server served generated static routes. A temporary draft edit triggered a debounced rebuild and was excluded from public output.
- Markdown renderer now blocks unsafe link/image schemes and escapes raw HTML, with focused tests.
- A 390 px browser check found and fixed crowded search controls. Home, search, long article, interactive article and About now have no document-width overflow; search controls, matching/no-result states and iframe width were inspected. This is not a full accessibility or cross-device review.
- One local run at 390 × 844 recorded LCP, CLS, and transfer sizes with 4× CPU slowdown and cache disabled. Search CLS fell from 0.61 to 0.0219 after moving results into an overlay. Mermaid feature transfer was about 1.36 MB. The [historical docs snapshot](https://github.com/cenzwong/blog/tree/327cc94/docs) preserves the full measurements.
- Direct browser interaction verified the Bloom Filter calculator's NDV/FPP outputs and its oversized-filter warning.
- GitHub Actions deployment run [#18](https://github.com/cenzwong/blog/actions/runs/45966101773) succeeded on 2026-11-27 for commit `4e8d6177cc7a05f77f6f5b8c1e864f21c61ca5fb`. Live browser checks confirmed the homepage and direct Bloom Filter article URL, with article content and calculator controls present.
- On 2026-12-01, deployed checks confirmed the homepage canonical and RSS alternate, 12 results for a PySpark search, a 37-item RSS feed, and a sitemap with 158 URL entries. Both renamed legacy hash routes (Bloom Filter and PySpark memory) initially reached 404 pages; the aliases and desktop/mobile regression coverage below address that finding. The first test run also exposed a desktop archive screenshot mismatch, which was corrected by refreshing the baseline before the successful complete rerun below.
- After updating the desktop archive visual baseline to include the new article, `PUPPETEER_EXECUTABLE_PATH='/Applications/Google Chrome Canary.app/Contents/MacOS/Google Chrome Canary' PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH='/Applications/Google Chrome Canary.app/Contents/MacOS/Google Chrome Canary' mise run test` passed: 37 articles built, 14 Vitest tests and 29 Node tests passed, and Playwright reported 67 passed with 3 intentional skips. `mise run check` reported zero diagnostics across 33 Astro files.
- `CHROME_PATH='/Applications/Google Chrome Canary.app/Contents/MacOS/Google Chrome Canary' mise exec -- pnpm run perf` completed on 2026-12-01 with Lighthouse 13.6.0 and Chrome Canary 160.0.8195.0. Rolling Toolbox and Bloom Filter each scored 100 for performance, accessibility and SEO; the lab metrics are recorded in the [performance baseline](../../docs/performance-baseline.md).
- GitHub Actions run [#37](https://github.com/cenzwong/blog/actions/runs/46625416507) passed and deployed commit `d654cdb` to GitHub Pages. Chrome Canary verified both legacy hash routes now land on their intended current article URLs. Source inspection confirmed the canonical URL on both destination articles; local artifact tests verify the aliases' noindex and refresh metadata.

## Known boundaries

- Lighthouse values are lab data, not field INP or typical-user production metrics.
- The live crawler check covered the homepage, one PySpark query, RSS, sitemap, and both legacy routes; it was not a full article-by-article crawl.
- Physical-device, Safari/Firefox, and manual screen-reader checks remain outside this release's browser matrix. Automated axe and target-size coverage is recorded above and in the acceptance map.
