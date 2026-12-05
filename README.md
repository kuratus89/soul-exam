# SoulExam — Board Exam & Study Planner

**SoulExam** is a 100% static, zero-build web application for students to track upcoming board exams, important milestones (practicals, admit cards, pre-boards, result day), chapter-level preparation, and a dynamic daily study plan — with everything saved locally in the browser so it works seamlessly on **GitHub Pages**.

---

## Features

### 1. Exam Management & Grouping
- **Custom Exams**: Add any exam with **Subject**, **Exam Tag** (e.g., `Pre-Board 2`, `CBSE Board 2027`, `Unit Test`), **Date**, **Start Time**, **Notes**, and **Chapters** included in that exam.
- **Inline Chapter Creation**: While creating or editing an exam, pick existing chapters or quick-add new chapters directly inside the exam form.
- **Group by Exam Tag or Chronological**: View all subjects grouped under their shared Exam Tag (with group-level chapter progress), or switch to a chronological timeline and filter by tag.
- **Exam Detail Modal**: Click any exam card to see its live countdown (`Days / Hours / Mins / Secs`), notes, progress percentage, and the full list of chapters in that exam with instant completion checkboxes.

### 2. Chapters, Cross-Exam Mapping & Chapter Analysis
- **First-Class Chapters**: Chapters are stored independently so a single chapter can appear in multiple exams (for example, both `Pre-Board 2` and `CBSE Board 2027`).
- **Two-Way Sync**: Tick a chapter complete from the **Chapters** tab, the **Today** study plan, or inside any **Exam Detail Modal** — all views and exam readiness percentages update immediately.
- **Chapter Detail Modal**: Click any chapter title to see **every exam that includes that chapter**, along with each exam's tag, date, and live countdown. Clicking an exam switches directly to its Exam Detail Modal.
- **Analyze Chapters**:
  - **Most Frequent Chapters**: Ranks chapters by how many exams they appear in, helping you prioritize high-leverage topics.
  - **Study First (Earliest Exam + Impact)**: Ranks incomplete chapters by the soonest upcoming exam date, breaking ties by multi-exam frequency.

### 3. Dynamic "Today" View & Study Plan
- **Next Exam Hero Countdown**: Live 1-second countdown (`Days`, `Hours`, `Mins`, `Secs`) to your next upcoming exam.
- **What to Study Today**: Suggests multiple pending chapters ranked by a priority score combining:
  1. **Nearest Exam Date** containing that chapter
  2. **Multi-Exam Frequency** (how many exams the chapter appears in)
  3. **Target Date Urgency** (overdue or due within 2 days)
- **Self-Updating Plan**: Checking off a chapter immediately recalculates the Today recommendations, subject progress, readiness scores, and your daily study streak.

### 4. Smart Warnings, Readiness & Streaks
- **Smart Warnings**:
  - Alerts when two exams fall **2 days apart or on the same day**.
  - Alerts when a subject has **chapters past their target completion date**.
  - Alerts when an exam is **within 5 days** and still has incomplete chapters.
- **Readiness Score (0–100%)**: Calculated per subject from chapter completion percentage (75% weight) and on-time target adherence (25% weight, with a proximity penalty if an exam is within 3 days and < 70% complete).
- **Study Streak**: Tracks consecutive days on which you complete at least one chapter.

### 5. Important Dates & Calendar Export
- **Important Dates**: Track **Practicals**, **Admit Card** releases, **Pre-Boards**, **Result Day**, and custom milestones with category filters and live countdowns.
- **Google Calendar & `.ics` Export**: Add any individual exam or important date directly to **Google Calendar**, or export a single exam or your entire schedule as a standard `.ics` file.
- **Browser Reminders**: Opt-in browser notifications via the Notification API.

### 6. Presets, Backup & GitHub Pages Persistence
- **Blank First-Visit Experience**: First-time visitors start with a clean slate (zero pre-loaded exams, chapters, or dates).
- **One-Click Board Presets**: Load editable starter schedules for **CBSE Class 12 (Science)** or **CBSE Class 10** anytime from **Presets & Backup**.
- **Browser Persistence (`localStorage`)**: All data is saved automatically in `localStorage` under `soulexam_v2_state` (and theme preference under `soulexam_theme`). Refreshing or closing the browser preserves your data.
- **JSON Backup & Restore**: Download a `.json` backup file to transfer your data across devices or restore it later.

---

## Design System

SoulExam adapts the clean, editorial, utilitarian design system from `kura-prints`:
- **Light Theme**: Warm stone background (`#FAFAF9`), white surfaces (`#FFFFFF`), subtle stone secondary surfaces (`#F4F4F2`), crisp `1px` borders (`#E4E4E0`), rich stone text (`#1C1917`), and deep teal accent (`#0F766E`).
- **Dark Theme**: Charcoal background (`#141413`), elevated dark surfaces (`#1C1C1A` / `#242422`), muted borders (`#33332F`), crisp off-white text (`#F2F2EF`), and bright teal accent (`#2DD4BF`).
- **Typography & Layout**: `Inter` font with `tabular-nums` for live countdowns, `1120px` max-width desktop container, sticky `64px` header, and a responsive mobile drawer for phones.

---

## Project Structure

```text
soul-exam/
├── index.html        # Static HTML shell, theme pre-init script, header, modals
├── css/
│   └── styles.css    # Light/dark design tokens, layout, cards, modals, responsive rules
├── js/
│   ├── storage.js    # localStorage persistence, CBSE presets, JSON backup, streak tracking
│   ├── engine.js     # Countdowns, Today study planner, Chapter Analysis, warnings, .ics/GCal
│   └── app.js        # State controller, views, modals, event delegation, 1s ticker
├── PLAN.md           # Architecture and implementation plan
├── LOG.md            # Build, bugfix, and verification log
└── README.md         # Documentation
```

---

## Deploying to GitHub Pages

Because SoulExam has **no backend** and **no build step**, deployment is immediate:

1. Push this repository to GitHub (`main` branch).
2. Open your repository **Settings → Pages**.
3. Under **Build and deployment**, set **Source** to **Deploy from a branch**, select **`main`** and **`/ (root)`**, and click **Save**.
4. Your site will be live at `https://<your-username>.github.io/soul-exam/`.

### Local Preview
Open `index.html` directly in your browser, or run any static file server:
```bash
python3 -m http.server 4173
```
