# SoulExam — Build & Change Log

## 2026-12-05 — Full Static Rebuild
- **Audited existing repository**: Found legacy multi-file prototype from another tool. Decided to rebuild cleanly as a zero-build static web app for GitHub Pages.
- **Adopted `kura-prints` design system**: Extracted exact CSS variables (`#FAFAF9` warm stone background, `#FFFFFF` surface, `#E4E4E0` 1px borders, `#0F766E` / `#2DD4BF` teal accent, `Inter` typography, `8px` radii, `1120px` max-width container, light/dark theme switcher).
- **Created `PLAN.md`**: Documented architecture, `localStorage` schema, study-priority algorithm, and feature checklist.
- *(Implementation entries will be appended as each module is built and verified.)*

- **Built static site**: Created `index.html`, `css/styles.css`, `js/storage.js`, `js/engine.js`, and `js/app.js` with zero build step and zero backend dependencies (100% GitHub Pages compatible).
- **Verified JS syntax**: `node --check` passed on `js/storage.js`, `js/engine.js`, and `js/app.js`.
- **Browser preview**: Served `index.html` locally on port 4173 for visual inspection and stopped the temporary preview server.
- **Blank initial state**: Updated `js/storage.js` `loadState()` to initialize with `buildBlankState()` so first-time visitors start with zero pre-loaded exams, chapters, or dates (presets remain available on demand in Presets & Backup).
- **Bug fix (Modal checkboxes)**: Removed `onclick="event.stopPropagation()"` from `.modal-panel` in `js/app.js` so delegated `[data-toggle-chapter]`, `[data-open-chapter]`, and `[data-open-exam]` clicks inside Exam Detail and Chapter Detail modals bubble to `document` properly.
- **QA Verification**: Verified all 9 flows in Chromium (blank initial state, adding exams with inline chapters, localStorage persistence across refresh, CBSE presets, Exam Detail Modal countdown & chapter toggling, Exam <-> Chapter modal switching, grouping by Exam Tag & Chronological, Chapter Analysis, Important Dates, light/dark theme persistence, and 390x844 mobile layout) with zero console errors. Stopped temporary preview server.
- **Cleanup & Documentation**: Removed all unused legacy files and directories (`.kiro`, `assets`, `components`, `pages`, legacy CSS/JS, and old `.md` files), rewrote `README.md` with full feature, architecture, and GitHub Pages documentation, and pushed to `origin/main`.
- **First-time interactive tutorial**: Added a 6-step **SoulExam Quick Guide** modal (`openTutorialModal` in `js/app.js`, `hasSeenTutorial`/`setTutorialSeen` in `js/storage.js`, `?` header button in `index.html`, Replay button in Presets & Backup, and `.tutorial-*` styles in `css/styles.css`). Verified auto-open on first visit, Next/Back/Skip/Start Exploring, reload persistence, and reopening via `?` with zero console errors. Pushed to `origin/main`.
- **Animated tutorial GIFs**: Generated 5 animated GIFs with a moving mouse cursor demonstrating each feature in `assets/tutorials/` (`step1-welcome.gif` through `step5-dates-export.gif`), embedded them in `openTutorialModal` (`js/app.js`) and `css/styles.css`, verified HTTP 200 and rendering across all steps with zero console errors, and pushed to `origin/main`.
