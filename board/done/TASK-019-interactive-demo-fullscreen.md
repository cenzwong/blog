---
id: TASK-019
title: Add full-screen and separate-tab interactive demo viewing
status: done
dependencies: [TASK-018]
priority: 19
---

# Add full-screen and separate-tab interactive demo viewing

## Acceptance
- Add a visible browser full-screen control for interactive demos.
- Add a generated standalone viewer page that opens from each article in a separate tab.
- Keep the demo in its script-only sandbox in both layouts.
- Verify desktop and mobile layout, the separate-tab flow, and full-screen enter/exit locally.
- Publish after local review.

## Evidence so far (2026-12-04)
- Added the reusable demo frame component, static viewer route, shared control styling and full-screen wiring.
- Added integration and browser checks for the sandbox, standalone route and full-screen flow.
- Updated authoring and architecture documentation.
- `mise run check` reports 0 errors, 0 warnings and 0 hints.
- `mise run test` passed: 14 Vitest tests, 31 Node tests and 69 Playwright tests; 3 browser checks were skipped by their configured scope.
- The desktop Chromium flow opened the separate tab, entered full screen, showed the exit button, and exited successfully. The full-screen screenshot is in the ignored `test-results/` output.
- Reviewed the standalone viewer layout and sandbox in the local browser. Production preview is available at `http://127.0.0.1:4323/blog/demos/kubernetes-from-pods-to-hardware/`.
- Commit `3e1aa982896030531c3b9923cc784d87600b6ca9` was pushed to `origin/main`.
- GitHub Actions deployment run 41 completed successfully, including production build and test, page measurements, browser evidence, Lighthouse reports and GitHub Pages deployment.
- Verified the live standalone viewer at `https://cenzwong.github.io/blog/demos/kubernetes-from-pods-to-hardware/`; its interactive scheduler loaded in the script-only iframe.
