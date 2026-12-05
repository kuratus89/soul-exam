Implementation Plan - Board Exam Preparation Platform (Soul Exam)
Static Website Only
Problem Statement:
Board exams are critical checkpoints requiring careful tracking of exam dates, preparation plans, and progress. Students need a centralized platform to:
Track multiple exams with subjects, dates, and chapters
Monitor countdown to each exam
Manage important dates (practicals, admit cards, pre-boards, results)
Follow a data-driven study plan based on exam proximity and chapter frequency
Visualize progress and receive smart warnings about falling behind
Requirements:
Core Features (Must Have):
Exam Management: Add exams (tag, subject, date, time, chapters), group by tags, live countdown
Chapter Management: Chapters linked to exams, checkbox completion, analytics
Important Dates: Per-exam dates for practicals, admit cards, pre-boards, results
Preparation Timeline: Progress percentage per subject
"Today" View: Smart recommendations based on exam proximity and chapter frequency
Data Persistence: localStorage for all data, survives page refresh
Smart Warnings: Exam clustering, behind schedule, slow pace
Progress Dashboard: Readiness scores, study streaks, charts
Additional: Export to .ics, responsive (desktop-first), dark/light theme
Background:
Tech Stack (Static Only):
HTML5 - Semantic structure
CSS3 - Tailwind CSS (via CDN), custom properties for theming
JavaScript (Vanilla) - No frameworks, no build tools
localStorage - Browser storage for data persistence
Chart Library: Chart.js (via CDN) for progress visualization
Date Library: date-fns (via CDN) for date/time calculations
Icons: Font Awesome or SVG icons (inline)
Deployment: GitHub Pages (static files only)
File Structure:
soul-exam/
├── index.html # Main entry point (dashboard)
├── css/
│ ├── style.css # Main stylesheet with Tailwind directives
│ └── variables.css # CSS custom properties (light/dark theme)
├── js/
│ ├── app.js # Main app initialization and routing
│ ├── storage.js # localStorage wrapper
│ ├── algorithms.js # Priority calculation, readiness scores
│ ├── warnings.js # Warning detection logic
│ ├── utils.js # Utility functions (date formatting, etc.)
│ ├── countdown.js # Countdown timer logic
│ └── analytics.js # Chart and analytics helpers
├── pages/
│ ├── dashboard.html # Home page (embedded, not separate)
│ ├── exams.html # Exams list
│ ├── chapters.html # Chapters list
│ ├── today.html # Today's recommendations
│ ├── analytics.html # Progress dashboard
│ ├── settings.html # Settings and data management
│ └── dates.html # Timeline of important dates
├── components/
│ ├── modals.html # Reusable modal templates
│ └── cards.html # Reusable card templates
├── assets/
│ ├── icons/ # SVG icons
│ └── favicon.ico
└── README.md
Data Structure (localStorage):
javascript
{
exams: [
{
id: "uuid",
tag: "CBSE Class 10",
subject: "Mathematics",
date: "2025-03-15T10:00:00",
importantDates: {
practical: "2025-02-20",
admitCard: "2025-02-01",
preBoard: "2025-01-15",
result: "2025-05-15"
},
chapterIds: ["ch-1", "ch-2"],
createdAt: timestamp
}
],
chapters: [
{
id: "uuid",
name: "Real Numbers",
examIds: ["exam-1", "exam-2"],
completed: false,
completedAt: null,
createdAt: timestamp
}
],
settings: {
theme: "light",
lastActive: timestamp
},
stats: {
studyStreak: 0,
lastStudyDate: null,
totalChaptersCompleted: 0
}
}
Proposed Solution:
Single-page static website with:
Multi-page feel using JavaScript routing (hash-based navigation: #/exams, #/chapters, etc.)
Dynamic content rendered via vanilla JS (no React)
Responsive design using Tailwind CSS (via CDN)
localStorage for data persistence
Chart.js for visualizations
Date-fns for date calculations
Task Breakdown:
Task 1: Project Setup & HTML Structure
Objective: Initialize static project with HTML structure, Tailwind CSS via CDN, and CSS variables for theming.
Implementation:
Create index.html with:
Meta tags (viewport, SEO)
Tailwind CSS CDN link
Font Awesome CDN for icons
Custom CSS variables for light/dark theme
Main layout: header, nav, main content area, footer
Hidden template elements for modals and cards
Create
variables.css
:
Light theme variables: --bg, --surface, --accent, --text, etc. (matching kura-prints)
Dark theme variables
Apply to :root and [data-theme="dark"]
Create
style.css
:
Tailwind directives (@tailwind base, components, utilities)
Custom utility classes
Theme switching styles
Set up /pages directory with placeholder HTML files for each section
Create basic navigation structure
Tests:
Load index.html in browser and verify styles load
Test theme toggle between light and dark mode
Verify color scheme matches kura-prints
Demo: Working HTML page with header showing app title, navigation menu (Exams, Chapters, Today, Analytics, Settings), theme toggle button that switches colors, and footer. All styled with Tailwind CSS and custom variables.
Task 2: Core JavaScript Utilities & Storage
Objective: Create localStorage wrapper and utility functions for data management.
Implementation:
Create
storage.js
:
loadData() - Retrieve from localStorage with fallback to empty state
saveData(data) - Serialize and save to localStorage
addExam(exam) - Create new exam
updateExam(examId, updates) - Update exam
deleteExam(examId) - Delete exam
addChapter(chapter) - Create new chapter
updateChapter(chapterId, updates) - Update chapter
deleteChapter(chapterId) - Delete chapter
toggleChapterComplete(chapterId) - Mark complete/incomplete
getExams(), getChapters(), getStats() - Retrieve data
exportToJSON() - Return JSON string for download
importFromJSON(jsonString) - Parse and merge data
Error handling and data validation
Create
utils.js
:
generateUUID() - Create unique IDs
formatDate(date) - Format dates for display
parseDate(dateString) - Parse date input
getDaysUntil(date) - Calculate days remaining
getHoursUntil(date) - Calculate hours remaining
formatCountdown(date) - Format countdown display (e.g., "5 days 2 hours")
groupBy(array, key) - Group array by property (for grouping exams by tag)
sortBy(array, key, descending) - Sort utility
cloneDeep(obj) - Deep copy objects
Tests:
Create data, save to localStorage, refresh page, verify data persists
Test CRUD operations on exams and chapters
Test export returns valid JSON
Test import with valid and invalid data
Demo: Debug console showing localStorage working, test buttons adding/removing data, page refresh preserving all data.
Task 3: Routing & Page Navigation
Objective: Implement hash-based routing to show different "pages" without server-side routing.
Implementation:
Create
app.js
:
Hash-based router: listen for hashchange event
Routes: #/, #/exams, #/exams/:id, #/chapters, #/chapters/:id, #/today, #/analytics, #/settings, #/dates
navigate(route) - Change URL hash and render page
getCurrentRoute() - Get current route
renderPage(pageName, data) - Render page content
Create page renderer functions:
renderDashboard() - Home page
renderExams() - Exams list
renderExamDetail(examId) - Exam detail view
renderChapters() - Chapters list
renderChapterDetail(chapterId) - Chapter detail view
renderToday() - Today's recommendations
renderAnalytics() - Progress dashboard
renderSettings() - Settings page
renderDates() - Important dates timeline
Add header/footer that persists across all pages
Highlight active nav link based on current route
Tests:
Click navigation links and verify correct page renders
Use browser back/forward buttons and verify routing works
Verify URL hash updates correctly
Test direct navigation via URL hash
Demo: Navigable app with working navigation menu, URL hash updates on navigation, back/forward buttons work, correct content renders for each route.
Task 4: Dashboard Page (Home)
Objective: Create main dashboard with next exam countdown, quick stats, and recommendations.
Implementation:
Create renderDashboard() function:
Calculate next exam (soonest date)
Display large countdown timer:
Format: "5 days, 2 hours, 30 minutes until [Exam Name]"
Update countdown every second using setInterval
Display quick stats cards:
Total exams
Overall completion percentage
Study streak counter
Show today's top 3 recommendations (using priority algorithm)
Display upcoming important dates (next 7 days)
Show warning alerts if any
Quick action buttons: "Add Exam", "View Today's Plan", "View All Chapters"
Create countdown timer update logic that runs every second
Create stats calculation functions
Tests:
Verify countdown updates in real-time
Verify correct next exam is displayed
Test with various data scenarios (no exams, one exam, multiple exams)
Test countdown accuracy over time
Demo: Dashboard page with live countdown to next exam, quick stats showing number of exams and completion %, study streak, and 3 recommended chapters with their deadlines.
Task 5: Exam Management (Add, List, Group)
Objective: Implement exam creation, listing grouped by tags, and exam cards.
Implementation:
Create renderExams() function:
Fetch all exams from storage
Group exams by tag using groupBy() utility
Render groups as collapsible sections
Each exam shows as card with:
Subject and tag
Date and countdown
Progress bar (chapters completed / total chapters)
Click to view detail
"Add Exam" button opens modal
Create showAddExamModal() function:
Form with inputs: tag (text), subject (text), date (datetime), time (time)
Important dates section (optional): practical, admit card, pre-board, result
Submit button saves to storage and refreshes page
Cancel button closes modal
Create exam card component template in HTML
Create progress bar calculation function
Tests:
Add multiple exams with different tags
Verify grouping by tag works
Verify countdown displays correctly
Test form validation (required fields)
Demo: Exams page showing exams grouped by tags (e.g., "CBSE Class 10" group, "CBSE Class 12" group), each exam card displaying subject, date with countdown, and progress bar showing 0% (no chapters yet).
Task 6: Exam Detail Page
Objective: Show detailed view of single exam with chapters, timeline, and progress.
Implementation:
Create renderExamDetail(examId) function:
Fetch exam from storage
Display large countdown timer (like dashboard but specific to this exam)
Show exam info: subject, tag, date, time
Important dates timeline:
Practical, admit card, pre-board, result dates
Show days until each
Highlight imminent dates (< 7 days)
Chapters section:
List all chapters for this exam
Each chapter shows checkbox (unchecked) and name
Click chapter name to go to chapter detail
Total chapters and completed count
Progress percentage bar
Readiness score badge (calculated)
"Add Chapter" button opens modal
"Back" button to return to exams list
Create showAddChapterToExamModal(examId) function:
Option 1: Create new chapter
Option 2: Link existing chapter (dropdown autocomplete)
Save and refresh
Tests:
Navigate to exam detail from exams list
Verify countdown accuracy
Add chapter and verify it appears
Mark chapter complete and verify progress updates
Demo: Exam detail page showing large countdown timer, exam date/time, important dates with countdowns, chapter list with checkboxes, and progress percentage.
Task 7: Chapter Management in Exam Context
Objective: Implement chapter completion tracking and progress calculation.
Implementation:
Update storage functions:
toggleChapterComplete(chapterId) - Toggle done/not done and update stats
Calculate study streak in stats when chapter completed
Track lastStudyDate for streak calculation
Create progress calculation in
algorithms.js
:
calculateExamProgress(exam, chapters) - Completed chapters / total chapters * 100
calculateSubjectProgress(tag, exams, chapters) - Progress grouped by tag
calculateOverallProgress(exams, chapters) - Weighted average
Create chapter checkbox event handler:
Click checkbox to toggle completion
Save to storage
Update progress bar immediately (UI reflection)
Update stats
Add visual feedback (animation, color change)
Tests:
Toggle chapter completion and verify progress updates
Verify streak increments correctly
Test with chapters in multiple exams
Demo: Exam detail page where clicking chapter checkboxes instantly updates progress bar and stats, visual feedback on completion.
Task 8: Chapters Page with Filtering & Sorting
Objective: Create standalone chapters view with analytics and filtering.
Implementation:
Create renderChapters() function:
Display analytics section at top:
Most frequent chapters (bar chart using Chart.js)
Most urgent chapters (countdown list)
Main chapters section with:
Filter options: "All", "Completed", "Incomplete"
Sort options: "Frequency (High to Low)", "Urgency (Nearest First)", "Name (A-Z)"
Checkbox to toggle between list and grid view
Render all unique chapters with:
Checkbox for completion
Chapter name
Frequency badge (e.g., "In 3 exams")
Nearest exam countdown
Click to view detail
"Add Chapter" button (creates standalone chapter)
Create sorting functions:
sortByFrequency(chapters) - Most frequent first
sortByUrgency(chapters, exams) - Nearest exam first
sortAlphabetical(chapters) - A-Z
Create filtering function:
Filter by completion status
Create chart rendering for analytics using Chart.js
Tests:
Verify filtering works correctly
Verify sorting produces correct order
Test chart rendering with real data
Test frequency badge accuracy
Demo: Chapters page with working filters and sort options, analytics showing top 5 most frequent and most urgent chapters, chapters list with frequency badges and countdown to nearest exam.
Task 9: Chapter Detail Page
Objective: Show detailed view of chapter with exam references and analytics.
Implementation:
Create renderChapterDetail(chapterId) function:
Display chapter name (editable inline)
Completion checkbox (large, prominent)
Edit button to rename chapter
List of exams that include this chapter:
For each exam show: subject, tag, exam date, days until exam
Click to navigate to exam detail
Analytics section:
Frequency: "Appears in X out of Y exams"
Nearest exam: subject, date, countdown (high priority if < 7 days)
Urgency indicator (High/Medium/Low based on days)
Delete chapter button (with confirmation)
"Back" button
Tests:
Navigate to chapter detail from chapters list and exam detail
Verify completion toggle works
Test edit chapter name
Verify exam list is accurate
Test analytics display
Demo: Chapter detail page showing chapter name, completion status, list of exams with this chapter and countdowns, analytics showing frequency and nearest exam date.
Task 10: "Today" View with Smart Recommendations
Objective: Implement algorithm-driven study recommendations.
Implementation:
Create algorithm in
algorithms.js
:
calculateChapterPriority(chapter, exams, chapters):
Formula: (Exam Urgency × 0.6) + (Chapter Frequency × 0.4)
Exam Urgency = 100 / (days until nearest exam with this chapter + 1)
Chapter Frequency = (count of exams with chapter) / (total exams) × 100
getTopRecommendations(exams, chapters, limit=10) - Sort all chapters by priority, exclude completed
Create renderToday() function:
Greeting based on time: "Good morning", "Good afternoon", "Good evening"
Heading: "What to study today?"
If no pending chapters: "All caught up! Great work!"
Otherwise show top 10 recommended chapters as cards:
Chapter name with large checkbox
Nearest exam subject and date
Countdown to nearest exam
Frequency badge (how many exams)
Priority indicator: "⚡ Urgent", "👍 Important", "📌 Standard"
Each card clickable to view chapter detail
Quick "Mark as Done" button on each card
Tests:
Verify priority algorithm with various exam dates and frequencies
Test top recommendations exclude completed chapters
Test greeting changes based on time
Test with all chapters complete (empty state)
Demo: "Today" page with personalized recommendations showing 10 chapters sorted by priority, each with nearest exam countdown, frequency badge, and urgency indicator.
Task 11: Smart Warnings System
Objective: Implement comprehensive warning detection.
Implementation:
Create
warnings.js
:
detectExamClustering(exams) - Find exams within 3 days of each other
Return array of warning objects: { type: 'clustering', severity: 'high', message: "...", examIds: [...] }
detectBehindSchedule(exams, chapters) - Readiness < 50% and exam < 14 days
Formula: use readiness score from Task 12
detectSlowPace(chapters, stats) - Track completion rate and warn if below trend
Calculate: chapters completed per day vs required
generateAllWarnings(exams, chapters, stats) - Run all checks
Create warning display functions:
Display on dashboard as alert cards
Display on exam detail page as banner
Color-coded by severity (High=red, Medium=yellow, Low=blue)
Create warning dismissal (store dismissed warnings with timestamp, re-show if conditions change)
Tests:
Create test scenarios that trigger each warning type
Verify warnings clear when issue is resolved
Test warning dismissal
Demo: Dashboard and exam detail pages showing different warning types (exam clustering, behind schedule, slow pace) with severity color coding and actionable suggestions.
Task 12: Readiness Score & Analytics Dashboard
Objective: Calculate readiness scores and create progress visualization.
Implementation:
Create in
algorithms.js
:
calculateReadinessScore(exam, chapters):
Formula: (Completion % × 0.7) + (Time Buffer Score × 0.3)
Completion % = completed chapters / total chapters
Time Buffer Score = min(days remaining / expected days needed, 1) × 100
calculateOverallReadiness(exams, chapters) - Weighted average by exam date proximity
calculateStudyStreak(stats) - Days of consecutive completions
Create renderAnalytics() function:
Readiness scores per subject (using radial/doughnut charts via Chart.js)
Overall readiness gauge (0-100 with color: red < 40, yellow 40-70, green > 70)
Study streak counter with milestone badges
Completion velocity graph (chapters completed per week)
Progress over time (line chart)
Subject comparison (bar chart)
Create chart initialization and data preparation
Handle edge cases (no data, zero chapters)
Tests:
Verify readiness calculations with various scenarios
Test streak counter with different completion patterns
Test chart rendering with real data
Test with 0 or 1 exam
Demo: Analytics page showing readiness score gauge, per-subject readiness doughnuts, study streak counter, completion velocity graph, and subject comparison chart.
Task 13: Important Dates Timeline
Objective: Create visual timeline of all important dates.
Implementation:
Create in
utils.js
:
aggregateImportantDates(exams) - Collect all dates from all exams
Return array: [{ date, type, examId, examName }, ...]
Types: 'practical', 'admitCard', 'preBoard', 'exam', 'result'
sortDatesByChronological(dates) - Sort ascending
groupDatesByWeek(dates) - Group into weeks
Create renderDates() function:
Filter options: "Upcoming Week", "Upcoming Month", "All"
Timeline display:
Group by week/month
Each date shows: event type (icon), date, exam name, days until
Color-coded by type
Countdown to each date
Sort by chronological order
Create timeline styling using CSS
Tests:
Verify dates appear in chronological order
Test filtering by time range
Test countdown accuracy
Test with overlapping dates
Demo: Dates page showing all important dates (practicals, admit cards, exam dates, results) in chronological order grouped by week, each with countdown, color-coded by type.
Task 14: Settings & Data Management
Objective: Implement settings with theme toggle, export, import, and data management.
Implementation:
Create renderSettings() function:
Theme toggle (Light/Dark/System)
Data export section:
"Download Data" button exports JSON file
Filename: soul-exam-backup-{date}.json
Data import section:
File picker to upload JSON
Shows preview of import data
Confirm merge or replace
Clear all data (with confirmation dialog)
App info: version, GitHub link, credits
Instructions for using the app
Create in
app.js
:
toggleTheme() - Switch between light/dark, save to localStorage
Apply theme on page load
Create in
storage.js
:
exportToJSON() - Serialize all data with timestamp
importFromJSON(file) - Read file, parse, validate, merge
Validation checks for data structure
Create theme persistence in localStorage
Tests:
Export data and verify JSON structure
Import exported data and verify completeness
Test theme persistence across refresh
Test clear all data with confirmation
Demo: Settings page with working theme toggle (persist on refresh), export button downloading JSON file, import file picker, and clear data with confirmation dialog.
Task 15: Export to .ics Calendar Format
Objective: Generate .ics files for calendar import.
Implementation:
Create in
algorithms.js
:
generateICS(exams) - Create iCalendar format string
RFC 5545 compliant
Include all exam dates as events
Include important dates as separate events
Add alarms: 1 day before exam, 1 week before exam
Format event names: "Mathematics Exam (CBSE Class 10)"
Add "Export to Calendar" button on:
Exams page (exports all exams)
Exam detail page (exports single exam)
Settings page
Create download function:
downloadICS(icsContent, filename) - Trigger browser download
Format verification for calendar apps compatibility
Tests:
Generate .ics file and verify format
Import into Google Calendar and verify events appear
Test with various date formats
Verify alarms appear in calendar
Demo: "Export to Calendar" button on exams page downloading .ics file, successfully importing into Google Calendar with all exam and important dates showing.
Task 16: Responsive Mobile Optimization
Objective: Ensure desktop-first design works well on mobile.
Implementation:
Audit CSS for mobile responsiveness:
Use Tailwind responsive classes (sm:, md:, lg:, etc.)
Test breakpoints: 320px, 375px, 768px, 1024px, 1440px
Mobile optimizations:
Stack layouts vertically on small screens
Hamburger menu for navigation (collapse on <768px)
Larger touch targets (min 44px)
Readable font sizes on small screens
Charts responsive with Chart.js responsive option
Touch-friendly interactions:
Swipe to mark chapter complete (optional, nice-to-have)
Tap to expand/collapse sections
Test orientation changes (portrait/landscape)
Optimize modal sizes for mobile
Ensure countdowns display correctly on small screens
Tests:
Test on mobile device or browser dev tools
Verify navigation works on small screens
Test all interactive elements are accessible
Test landscape and portrait
Demo: App fully functional on mobile device (emulated or real), responsive layouts, readable text, accessible navigation and buttons.
Task 17: Empty States & Onboarding
Objective: Create helpful empty states and first-time user experience.
Implementation:
Create empty state templates for:
No exams: "Add your first exam to get started"
No chapters in exam: "Add chapters to this exam"
No recommendations: "All caught up! No pending chapters"
No warnings: "Looking good! No issues to address"
Create onboarding overlay (show on first visit):
Check localStorage flag: hasVisited
Show brief intro with app features
Highlight key sections with popovers
CTA: "Add First Exam"
"Skip" to dismiss
Add helpful tooltips on key UI elements (optional)
Create helper text for complex features
Tests:
Verify onboarding shows on first visit only
Test all empty states display correctly
Test tooltips display on hover
Demo: First-time user experience with onboarding overlay explaining features, empty states with helpful messages and CTAs, smooth transition to populated state after adding first exam.
Task 18: Animations & Polish
Objective: Add smooth transitions, micro-interactions, and final polish.
Implementation:
Add CSS transitions:
Theme toggle fade
Page transitions (fade in/out)
Card hover effects
Button hover/active states
Add micro-interactions:
Checkbox animation on toggle
Progress bar fill animation
Countdown timer update animation (number change)
Modal slide-in animation
Accessibility improvements:
Add aria-label to all interactive elements
Add role attributes where needed
Ensure keyboard navigation works throughout
Focus visible states on all buttons/inputs
Tab order logical throughout
Performance optimizations:
Lazy evaluate heavy calculations
Debounce resize handlers
Optimize localStorage calls (batch updates)
Minimize DOM reflows
Create
animations.css
for reusable animations
Test on slower devices/networks
Tests:
Keyboard navigation throughout app
Screen reader compatibility
Lighthouse accessibility audit
Performance metrics (Core Web Vitals)
Demo: Polished app with smooth transitions between pages, animated countdowns, keyboard navigation working perfectly, excellent accessibility score.
Task 19: GitHub Pages Deployment
Objective: Prepare and deploy static site to GitHub Pages.
Implementation:
Ensure all files are in repo root or /docs folder
Create .gitignore to exclude unnecessary files
Create production build checklist:
Remove console.log statements
Minify CSS (optional, can use Tailwind purge)
Test all features in production build
Configure repo for GitHub Pages:
Push to main branch
Go to Settings > Pages
Set source to main branch, root folder
Custom domain (optional)
Create 404.html for SPA routing:
Redirect 404s to index.html for hash-based routing
Test deployed version:
Navigate all routes via URL hash
Verify localStorage works on deployed site
Test on mobile
Cross-browser testing (Chrome, Firefox, Safari, Edge)
Tests:
All routes accessible on deployed site
localStorage persists data
Responsive on mobile
No console errors
Performance acceptable
Demo: Live app deployed to GitHub Pages URL (username.github.io/soul-exam), all features working, data persists.
Task 20: Documentation & README
Objective: Create comprehensive user and developer documentation.
Implementation:
Create README.md:
Project description and features
Live demo link (GitHub Pages URL)
Screenshots of key features
How to use guide (with GIFs)
Features list with descriptions
Browser support
Data privacy (all data stored locally)
Developer setup (local development)
File structure explanation
Contributing guidelines
License (MIT)
Create PLAN.md - This implementation plan
Create BUILD_LOG.md - Track decisions and progress during implementation
Add inline comments in JS files for key functions
Create in-app help section with tips
Tests:
Follow README instructions on fresh clone
Verify all documentation is accurate and complete
Demo: Complete documentation package allowing new users to understand features and deploy, developers to understand code structure.
Summary:
This plan builds a static website (HTML, CSS, Vanilla JS) deployable to GitHub Pages with:
✅ Static only - No build tools, no npm, no React ✅ localStorage - Data persists across page refresh ✅ Smart algorithms - Study recommendations based on exam urgency and chapter frequency ✅ Rich features - Exams, chapters, countdown, analytics, warnings, .ics export ✅ Responsive design - Desktop-first with mobile support ✅ GitHub Pages ready - Direct file deployment, no build step ✅ Design consistent - Tailwind CSS via CDN with kura-prints color scheme
