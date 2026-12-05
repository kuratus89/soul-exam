# SoulExam — Rebuild Plan

## 1. Objective
Rebuild **SoulExam** from scratch as a **100% static website** (deployable directly to GitHub Pages with zero build step) that helps students track upcoming board exams, important dates, chapters, and a dynamic daily study plan.

## 2. Design System (Adapted from `kura-prints`)
- **Aesthetic**: Clean, utilitarian, high-contrast editorial interface with warm stone neutrals and deep teal accents.
- **Typography**: `Inter` (loaded via Google Fonts with system fallbacks), crisp hierarchy (`tracking-tight` headings, `14px`/`16px` body, tabular numbers for countdowns).
- **Color Tokens (Light & Dark themes via `[data-theme="light"|"dark"]`)**:
  - Light: `--bg: #FAFAF9`, `--surface: #FFFFFF`, `--surface-2: #F4F4F2`, `--border: #E4E4E0`, `--text: #1C1917`, `--text-muted: #5F5B55`, `--accent: #0F766E`, `--accent-text: #FFFFFF`, `--danger: #B42318`, `--warning: #B54708`, `--success: #067647`
  - Dark: `--bg: #141413`, `--surface: #1C1C1A`, `--surface-2: #242422`, `--border: #33332F`, `--text: #F2F2EF`, `--text-muted: #A5A29B`, `--accent: #2DD4BF`, `--accent-text: #0B1F1D`, `--danger: #F97066`, `--warning: #FDB022`, `--success: #47CD89`
- **Layout**: Desktop-first (`max-width: 1120px` centered container) with sticky `64px` header, responsive grids, and full mobile support (slide-down mobile menu, touch-friendly controls).

## 3. Data Model (`localStorage` key: `soulexam_v2_state`)
- **Chapters** (first-class entities so a single chapter can appear in multiple exams):
  - `id`, `subject`, `title`, `targetDate` (YYYY-MM-DD), `completed` (boolean), `completedAt` (ISO string | null), `notes`
- **Exams**:
  - `id`, `subject`, `tag` (e.g. `"Board Exam"`, `"Pre-Board 1"`), `date` (YYYY-MM-DD), `time` (HH:MM), `chapterIds` (array of chapter IDs), `notes`
- **Important Dates**:
  - `id`, `title`, `category` (`"Practical"` | `"Admit Card"` | `"Pre-Board"` | `"Result"` | `"Other"`), `date`, `time`, `subject` (optional), `notes`
- **Streak & Activity**:
  - `streakCount`, `lastStudyDate` (YYYY-MM-DD), `activityDates` (array of YYYY-MM-DD)
- **Settings**:
  - `boardName`, `notificationsEnabled`, `lastSavedAt`

## 4. Core Views & Features
1. **Today (Dashboard)**:
   - Live countdown hero to the **next upcoming exam** (Days, Hours, Minutes, Seconds).
   - **Smart Warnings** banner/cards: exams falling <= 2 days apart, overdue chapter target dates, urgent incomplete chapters.
   - **What to Study Today**: Multi-chapter ranked recommendation list (never just 1) scored by `(nearestExamDaysLeft, examFrequencyCount, overdueTargetDate)`. Ticking a chapter done immediately updates the plan, readiness, and streak.
   - **Subject Readiness & Progress**: Cards per subject with progress %, readiness score (0–100), and streak counter.
2. **Exams**:
   - View toggle: **Grouped by Exam Tag** (e.g. all subjects under "CBSE Board 2026" or "Pre-Board 1" grouped together) or **Chronological**.
   - Add / Edit / Delete exams with subject, tag, date, time, and multi-select/inline-add chapters.
   - **Exam Detail Drawer/Modal**: Clicking any exam shows its live countdown, smart warnings, `.ics` / Google Calendar export, and the full list of chapters in that exam with instant completion checkboxes.
3. **Chapters & Analysis**:
   - Filter by subject, status (Pending / Completed), or search.
   - Tick/untick chapters complete directly from the list.
   - **Chapter Detail Modal**: Clicking any chapter shows **every exam that chapter appears in** (with exam tag, date, and countdown), target date, and notes.
   - **Chapter Analysis Panel**:
     - *Most Frequent Chapters*: Ranked by how many exams include each chapter.
     - *Study First (Urgency + Impact)*: Ranked by soonest upcoming exam + multi-exam appearances.
4. **Important Dates**:
   - Track Practicals, Admit Card releases, Pre-Boards, Result Day, and custom milestones with live countdowns and `.ics` / Google Calendar export.
5. **Presets, Backup & Notifications**:
   - One-click **CBSE Class 10** and **CBSE Class 12 (Science)** presets (completely editable once loaded).
   - **Export JSON** / **Import JSON** backup for cross-device safety on GitHub Pages.
   - **Export All to `.ics`** + per-item **Add to Google Calendar**.
   - **Browser Notifications** toggle + test notification.

## 5. File Structure (Static, Zero-Build)
- `index.html` — Main HTML shell with theme pre-init script, Google Fonts (`Inter`), header, main container, modals, and toast container.
- `css/styles.css` — Complete `kura-prints` design tokens, layout utilities, components, and responsive rules.
- `js/storage.js` — `localStorage` persistence, JSON export/import, CBSE Class 10 & Class 12 presets, streak tracking.
- `js/engine.js` — Live countdown math, study priority algorithm (exam date + exam frequency + target date), readiness score, smart warnings, chapter analysis, `.ics` & Google Calendar generators.
- `js/app.js` — State management, routing/tabs, DOM rendering, event delegation, modals, notifications, and 1-second live countdown ticker.
- `PLAN.md` & `LOG.md` — Planning and implementation log.
