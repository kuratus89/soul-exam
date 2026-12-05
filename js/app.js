// SoulExam — Main UI & Application Controller
(function () {
  const S = window.SoulStorage;
  const E = window.SoulEngine;

  let state = S.loadState();
  let currentRoute = 'today';
  let examsGroupMode = 'tag'; // 'tag' | 'chrono'
  let examsTagFilter = 'all';
  let chaptersMode = 'list'; // 'list' | 'analyze'
  let chaptersSubjectFilter = 'all';
  let chaptersStatusFilter = 'all';
  let chaptersSearch = '';
  let datesCategoryFilter = 'all';
  let activeModal = null; // { type, id }

  const $app = document.getElementById('app');
  const $modalRoot = document.getElementById('modal-root');
  const $toastRoot = document.getElementById('toast-root');
  const $mobileDrawer = document.getElementById('mobile-drawer');
  const $mobileMenuBtn = document.getElementById('btn-mobile-menu');
  const $footerSaveStatus = document.getElementById('footer-save-status');

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function persist(toastMsg) {
    S.saveState(state);
    updateFooterStatus();
    if (toastMsg) showToast(toastMsg);
  }

  function updateFooterStatus() {
    if (!$footerSaveStatus) return;
    const dt = state.settings && state.settings.lastSavedAt ? new Date(state.settings.lastSavedAt) : new Date();
    $footerSaveStatus.textContent = `Last saved locally: ${dt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}`;
  }

  function showToast(message) {
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = message;
    $toastRoot.appendChild(el);
    setTimeout(() => {
      el.remove();
    }, 3000);
  }

  // Theme Toggle
  function renderThemeIcon() {
    const iconEl = document.getElementById('theme-icon');
    if (!iconEl) return;
    const isDark = S.getTheme() === 'dark';
    iconEl.innerHTML = isDark
      ? '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>'
      : '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>';
  }

  document.getElementById('btn-theme-toggle').addEventListener('click', () => {
    const next = S.getTheme() === 'dark' ? 'light' : 'dark';
    S.setTheme(next);
    renderThemeIcon();
  });

  // Mobile Menu
  $mobileMenuBtn.addEventListener('click', () => {
    const open = $mobileDrawer.classList.toggle('open');
    $mobileMenuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
  });

  // Notifications
  document.getElementById('btn-notify-toggle').addEventListener('click', async () => {
    if (!('Notification' in window)) {
      showToast('Browser notifications are not supported in this browser.');
      return;
    }
    if (Notification.permission === 'granted') {
      state.settings.notificationsEnabled = !state.settings.notificationsEnabled;
      persist(state.settings.notificationsEnabled ? 'Reminders enabled' : 'Reminders muted');
      if (state.settings.notificationsEnabled) {
        new Notification('SoulExam Reminders Active', {
          body: 'You will receive alerts for upcoming exams and overdue chapters.',
        });
      }
      render();
      return;
    }
    const perm = await Notification.requestPermission();
    if (perm === 'granted') {
      state.settings.notificationsEnabled = true;
      persist('Browser reminders enabled!');
      new Notification('SoulExam Reminders Enabled', {
        body: 'We will remind you about upcoming board exams and study targets.',
      });
      render();
    } else {
      showToast('Notification permission denied by browser.');
    }
  });

  // Navigation
  function navigate(route) {
    currentRoute = route;
    $mobileDrawer.classList.remove('open');
    $mobileMenuBtn.setAttribute('aria-expanded', 'false');
    document.querySelectorAll('[data-nav]').forEach((btn) => {
      if (btn.classList.contains('nav-link')) {
        btn.classList.toggle('active', btn.dataset.nav === route);
      }
    });
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  document.querySelectorAll('[data-nav]').forEach((btn) => {
    btn.addEventListener('click', () => navigate(btn.dataset.nav));
  });

  document.getElementById('btn-quick-add-exam').addEventListener('click', () => {
    openExamFormModal(null);
  });

  document.getElementById('btn-tutorial-open').addEventListener('click', () => {
    openTutorialModal(0);
  });

  // Chapter Toggle Helper
  function toggleChapterComplete(chapterId) {
    const ch = state.chapters.find((c) => c.id === chapterId);
    if (!ch) return;
    ch.completed = !ch.completed;
    ch.completedAt = ch.completed ? new Date().toISOString() : null;
    if (ch.completed) {
      S.recordStudyActivity(state);
      persist(`Marked "${ch.title}" complete!`);
    } else {
      persist(`Marked "${ch.title}" pending`);
    }
    render();
    if (activeModal) {
      refreshActiveModal();
    }
  }

  // ==================== VIEWS ====================

  function renderTodayView() {
    const upcoming = E.getUpcomingExams(state);
    const nextExam = upcoming[0] || null;
    const subjStats = E.getSubjectStats(state);
    const totalChapters = state.chapters.length;
    const doneChapters = state.chapters.filter((c) => c.completed).length;
    const overallReadiness =
      subjStats.length > 0
        ? Math.round(subjStats.reduce((sum, s) => sum + s.readiness, 0) / subjStats.length)
        : 0;
    const warnings = E.getSmartWarnings(state);
    const todayPlan = E.getTodayStudyPlan(state, 8);

    let heroHtml = '';
    if (nextExam) {
      const cd = E.getCountdown(nextExam.date, nextExam.time);
      const prog = E.getExamProgress(state, nextExam);
      heroHtml = `
        <section class="hero-banner">
          <div class="stack-sm">
            <div class="row-wrap">
              <span class="badge badge-accent">Next Exam</span>
              <span class="badge">${esc(nextExam.tag)}</span>
            </div>
            <h1 class="page-title" style="margin-top:4px;">${esc(nextExam.subject)}</h1>
            <p class="page-subtitle" style="margin:0;">
              ${esc(E.formatDateHuman(nextExam.date))} at ${esc(nextExam.time || '09:00')}
              ${prog.total > 0 ? ` • ${prog.done}/${prog.total} chapters ready (${prog.pct}%)` : ''}
            </p>
            <div class="row-wrap" style="margin-top:10px;">
              <button type="button" class="btn btn-primary btn-sm" data-open-exam="${esc(nextExam.id)}">
                View Exam &amp; Chapters
              </button>
              <a class="btn btn-secondary btn-sm" target="_blank" rel="noopener" href="${esc(E.googleCalendarUrl(`${nextExam.subject} (${nextExam.tag})`, nextExam.date, nextExam.time, nextExam.notes))}">
                Google Calendar
              </a>
            </div>
          </div>
          <div class="countdown-boxes" data-countdown-date="${esc(nextExam.date)}" data-countdown-time="${esc(nextExam.time || '09:00')}" data-countdown-hero="true">
            <div class="countdown-box"><div class="countdown-val" data-cd="d">${cd.days}</div><div class="countdown-lbl">Days</div></div>
            <div class="countdown-box"><div class="countdown-val" data-cd="h">${String(cd.hours).padStart(2, '0')}</div><div class="countdown-lbl">Hours</div></div>
            <div class="countdown-box"><div class="countdown-val" data-cd="m">${String(cd.minutes).padStart(2, '0')}</div><div class="countdown-lbl">Mins</div></div>
            <div class="countdown-box"><div class="countdown-val" data-cd="s">${String(cd.seconds).padStart(2, '0')}</div><div class="countdown-lbl">Secs</div></div>
          </div>
        </section>
      `;
    } else {
      heroHtml = `
        <section class="empty-state">
          <h1 class="page-title">No upcoming exams scheduled</h1>
          <p class="page-subtitle">Add your first exam or load a CBSE Class 10 / 12 preset to get started.</p>
          <div class="row-wrap" style="justify-content:center; margin-top:16px;">
            <button type="button" class="btn btn-primary btn-md" id="hero-add-exam">+ Add Exam</button>
            <button type="button" class="btn btn-secondary btn-md" data-nav-inline="settings">Load Board Preset</button>
          </div>
        </section>
      `;
    }

    const kpisHtml = `
      <section class="grid-4">
        <div class="card">
          <div style="font-size:12px; color:var(--text-muted); font-weight:500;">Study Streak</div>
          <div style="font-size:24px; font-weight:700; margin-top:4px;" class="tabular-nums">${state.streak?.count || 0} day${(state.streak?.count || 0) === 1 ? '' : 's'}</div>
          <div style="font-size:12px; color:var(--text-muted); margin-top:2px;">Complete a chapter daily</div>
        </div>
        <div class="card">
          <div style="font-size:12px; color:var(--text-muted); font-weight:500;">Overall Readiness</div>
          <div style="font-size:24px; font-weight:700; margin-top:4px; color:var(--accent);" class="tabular-nums">${overallReadiness}%</div>
          <div style="font-size:12px; color:var(--text-muted); margin-top:2px;">Across ${subjStats.length} subject${subjStats.length === 1 ? '' : 's'}</div>
        </div>
        <div class="card">
          <div style="font-size:12px; color:var(--text-muted); font-weight:500;">Chapters Done</div>
          <div style="font-size:24px; font-weight:700; margin-top:4px;" class="tabular-nums">${doneChapters} / ${totalChapters}</div>
          <div style="font-size:12px; color:var(--text-muted); margin-top:2px;">${totalChapters - doneChapters} remaining</div>
        </div>
        <div class="card">
          <div style="font-size:12px; color:var(--text-muted); font-weight:500;">Upcoming Exams</div>
          <div style="font-size:24px; font-weight:700; margin-top:4px;" class="tabular-nums">${upcoming.length}</div>
          <div style="font-size:12px; color:var(--text-muted); margin-top:2px;">${state.importantDates.length} important date${state.importantDates.length === 1 ? '' : 's'}</div>
        </div>
      </section>
    `;

    const warningsHtml =
      warnings.length > 0
        ? `
        <section class="stack-sm">
          <h2 class="section-title">Smart Warnings</h2>
          <div class="grid-2">
            ${warnings
              .slice(0, 4)
              .map(
                (w) => `
              <div class="alert alert-${w.level === 'danger' ? 'danger' : 'warning'}">
                <div style="font-weight:700; color:var(--${w.level === 'danger' ? 'danger' : 'warning'});">!</div>
                <div>
                  <div style="font-weight:600; font-size:13px;">${esc(w.title)}</div>
                  <div style="font-size:12px; color:var(--text-muted); margin-top:2px;">${esc(w.detail)}</div>
                </div>
              </div>
            `
              )
              .join('')}
          </div>
        </section>
      `
        : '';

    const studyPlanHtml = `
      <section class="card stack-md">
        <div class="row-between">
          <div>
            <h2 class="section-title">What to Study Today</h2>
            <p style="font-size:12px; color:var(--text-muted); margin:2px 0 0;">
              Prioritized by nearest exam date, how many exams each chapter appears in, and overdue target dates.
            </p>
          </div>
          <button type="button" class="btn btn-secondary btn-sm" data-nav-inline="chapters">Analyze All Chapters</button>
        </div>
        ${
          todayPlan.length === 0
            ? `<div class="card-muted" style="text-align:center; color:var(--text-muted); font-size:13px;">
                All pending chapters are completed! Add more chapters or review completed ones in the Chapters tab.
              </div>`
            : `<div class="stack-sm">
                ${todayPlan
                  .map(
                    (item, idx) => `
                  <div class="check-row">
                    <input type="checkbox" class="checkbox-input" data-toggle-chapter="${esc(item.chapter.id)}" aria-label="Mark ${esc(item.chapter.title)} complete" />
                    <div style="flex:1; min-width:0;">
                      <div class="row-between">
                        <button type="button" class="check-title" data-open-chapter="${esc(item.chapter.id)}" style="background:none; border:none; padding:0; font:inherit; font-weight:600; color:var(--text); cursor:pointer; text-align:left;">
                          ${idx + 1}. ${esc(item.chapter.title)}
                        </button>
                        <span class="badge">${esc(item.chapter.subject)}</span>
                      </div>
                      <div class="row-wrap" style="margin-top:6px;">
                        ${item.reasons
                          .map((r, rIdx) => {
                            const cls = r.includes('overdue')
                              ? 'badge-danger'
                              : rIdx === 0 && item.daysToExam <= 7
                              ? 'badge-warning'
                              : r.includes('exams')
                              ? 'badge-accent'
                              : '';
                            return `<span class="badge ${cls}">${esc(r)}</span>`;
                          })
                          .join('')}
                      </div>
                    </div>
                  </div>
                `
                  )
                  .join('')}
              </div>`
        }
      </section>
    `;

    const readinessHtml = `
      <section class="stack-sm">
        <div class="row-between">
          <h2 class="section-title">Subject Readiness &amp; Progress</h2>
          <span style="font-size:12px; color:var(--text-muted);">${esc(state.boardName || 'Custom Plan')}</span>
        </div>
        ${
          subjStats.length === 0
            ? `<div class="card-muted" style="font-size:13px; color:var(--text-muted);">No subjects yet. Add an exam or chapter to see subject readiness.</div>`
            : `<div class="grid-3">
                ${subjStats
                  .map((s) => {
                    const barCls = s.readiness >= 75 ? 'success' : s.readiness >= 45 ? 'warning' : 'danger';
                    return `
                    <div class="card stack-sm">
                      <div class="row-between">
                        <strong style="font-size:15px;">${esc(s.subject)}</strong>
                        <span class="badge ${s.readiness >= 75 ? 'badge-success' : s.readiness >= 45 ? 'badge-warning' : 'badge-danger'} tabular-nums">
                          Readiness ${s.readiness}%
                        </span>
                      </div>
                      <div class="progress-track">
                        <div class="progress-fill ${barCls}" style="width:${s.pct}%"></div>
                      </div>
                      <div class="row-between" style="font-size:12px; color:var(--text-muted);">
                        <span>${s.done}/${s.total} chapters (${s.pct}%)</span>
                        <span>${s.overdue > 0 ? `${s.overdue} overdue` : 'On track'}</span>
                      </div>
                      <div style="font-size:12px; color:var(--text-muted);">
                        ${s.nextExam ? `Next: ${esc(s.nextExam.tag)} (${esc(E.formatDateHuman(s.nextExam.date))})` : 'No upcoming exam'}
                      </div>
                    </div>
                  `;
                  })
                  .join('')}
              </div>`
        }
      </section>
    `;

    return `
      <div class="container stack-lg">
        ${heroHtml}
        ${kpisHtml}
        ${warningsHtml}
        ${studyPlanHtml}
        ${readinessHtml}
      </div>
    `;
  }

  function renderExamCard(ex) {
    const cd = E.getCountdown(ex.date, ex.time);
    const prog = E.getExamProgress(state, ex);
    const daysLeft = E.daysUntilDate(ex.date);
    const urgencyBadge = cd.passed
      ? '<span class="badge">Completed</span>'
      : daysLeft <= 3
      ? `<span class="badge badge-danger">${daysLeft}d left</span>`
      : daysLeft <= 10
      ? `<span class="badge badge-warning">${daysLeft}d left</span>`
      : `<span class="badge badge-accent">${daysLeft}d left</span>`;

    return `
      <div class="card card-interactive stack-sm" data-open-exam="${esc(ex.id)}">
        <div class="row-between">
          <span class="badge">${esc(ex.tag || 'Exam')}</span>
          ${urgencyBadge}
        </div>
        <div>
          <div style="font-size:17px; font-weight:700; color:var(--text);">${esc(ex.subject)}</div>
          <div style="font-size:12px; color:var(--text-muted); margin-top:2px;">
            ${esc(E.formatDateHuman(ex.date))} • ${esc(ex.time || '09:00')}
          </div>
        </div>
        <div class="mini-countdown" data-mini-cd-date="${esc(ex.date)}" data-mini-cd-time="${esc(ex.time || '09:00')}">
          ${esc(E.formatCountdownShort(cd))}
        </div>
        <div class="stack-sm" style="gap:4px;">
          <div class="progress-track">
            <div class="progress-fill ${prog.pct === 100 ? 'success' : ''}" style="width:${prog.pct}%"></div>
          </div>
          <div class="row-between" style="font-size:12px; color:var(--text-muted);">
            <span>${prog.done}/${prog.total} chapters done</span>
            <span class="tabular-nums">${prog.pct}%</span>
          </div>
        </div>
      </div>
    `;
  }

  function renderExamsView() {
    const tags = Array.from(new Set(state.exams.map((e) => e.tag || 'General'))).sort();
    const filtered = state.exams
      .filter((e) => examsTagFilter === 'all' || (e.tag || 'General') === examsTagFilter)
      .sort((a, b) => E.parseExamDateTime(a.date, a.time) - E.parseExamDateTime(b.date, b.time));

    let bodyHtml = '';
    if (filtered.length === 0) {
      bodyHtml = `
        <div class="empty-state">
          <h2 class="section-title">No exams added yet</h2>
          <p class="page-subtitle">Add an exam with its subject, tag, date, time, and chapters.</p>
          <button type="button" class="btn btn-primary btn-md" id="empty-add-exam" style="margin-top:14px;">+ Add Exam</button>
        </div>
      `;
    } else if (examsGroupMode === 'tag') {
      const groups = new Map();
      filtered.forEach((ex) => {
        const t = ex.tag || 'General';
        if (!groups.has(t)) groups.set(t, []);
        groups.get(t).push(ex);
      });

      bodyHtml = Array.from(groups.entries())
        .map(([tag, exams]) => {
          const totalCh = exams.reduce((s, e) => s + E.getExamProgress(state, e).total, 0);
          const doneCh = exams.reduce((s, e) => s + E.getExamProgress(state, e).done, 0);
          const pct = totalCh === 0 ? 0 : Math.round((doneCh / totalCh) * 100);
          return `
            <section class="stack-md">
              <div class="row-between" style="border-bottom:1px solid var(--border); padding-bottom:8px;">
                <div class="row-wrap">
                  <h2 class="section-title">${esc(tag)}</h2>
                  <span class="badge badge-accent">${exams.length} subject${exams.length === 1 ? '' : 's'}</span>
                </div>
                <span style="font-size:12px; color:var(--text-muted);" class="tabular-nums">${doneCh}/${totalCh} chapters (${pct}%)</span>
              </div>
              <div class="grid-3">
                ${exams.map(renderExamCard).join('')}
              </div>
            </section>
          `;
        })
        .join('');
    } else {
      bodyHtml = `<div class="grid-3">${filtered.map(renderExamCard).join('')}</div>`;
    }

    return `
      <div class="container stack-lg">
        <div class="page-header">
          <div>
            <h1 class="page-title">Exams</h1>
            <p class="page-subtitle">Click any exam to view its live countdown and tick off chapters.</p>
          </div>
          <div class="row-wrap">
            <button type="button" class="btn btn-secondary btn-sm" id="btn-export-all-ics">Export .ics</button>
            <button type="button" class="btn btn-primary btn-sm" id="btn-add-exam">+ Add Exam</button>
          </div>
        </div>

        <div class="row-between">
          <div class="segmented">
            <button type="button" class="seg-btn ${examsGroupMode === 'tag' ? 'active' : ''}" data-exams-mode="tag">Grouped by Exam Tag</button>
            <button type="button" class="seg-btn ${examsGroupMode === 'chrono' ? 'active' : ''}" data-exams-mode="chrono">Chronological</button>
          </div>

          <div class="row-wrap">
            <select class="select" id="select-exam-tag-filter" style="width:auto; min-width:160px;">
              <option value="all" ${examsTagFilter === 'all' ? 'selected' : ''}>All Exam Tags</option>
              ${tags.map((t) => `<option value="${esc(t)}" ${examsTagFilter === t ? 'selected' : ''}>${esc(t)}</option>`).join('')}
            </select>
          </div>
        </div>

        <div class="stack-lg">${bodyHtml}</div>
      </div>
    `;
  }

  function renderChaptersView() {
    const subjects = Array.from(new Set(state.chapters.map((c) => c.subject))).sort();

    let contentHtml = '';
    if (chaptersMode === 'analyze') {
      const { mostFrequent, studyFirst } = E.getChapterAnalysis(state);
      contentHtml = `
        <div class="grid-2">
          <section class="card stack-md">
            <div>
              <h2 class="section-title">Most Frequent Chapters</h2>
              <p style="font-size:12px; color:var(--text-muted); margin:2px 0 0;">
                Chapters appearing in the most exams — studying these gives maximum leverage.
              </p>
            </div>
            ${
              mostFrequent.length === 0
                ? `<div class="card-muted" style="font-size:13px; color:var(--text-muted);">Link chapters to exams to see frequency analysis.</div>`
                : `<div class="stack-sm">
                    ${mostFrequent
                      .map(
                        (item) => `
                      <div class="check-row ${item.chapter.completed ? 'done' : ''}">
                        <input type="checkbox" class="checkbox-input" ${item.chapter.completed ? 'checked' : ''} data-toggle-chapter="${esc(item.chapter.id)}" />
                        <div style="flex:1; min-width:0;">
                          <div class="row-between">
                            <button type="button" class="check-title" data-open-chapter="${esc(item.chapter.id)}" style="background:none; border:none; padding:0; font:inherit; font-weight:600; color:var(--text); cursor:pointer; text-align:left;">
                              ${esc(item.chapter.title)}
                            </button>
                            <span class="badge badge-accent">In ${item.examCount} exam${item.examCount === 1 ? '' : 's'}</span>
                          </div>
                          <div class="row-wrap" style="margin-top:6px;">
                            <span class="badge">${esc(item.chapter.subject)}</span>
                            ${item.exams.map((ex) => `<span class="badge">${esc(ex.tag)} (${esc(E.formatDateHuman(ex.date))})</span>`).join('')}
                          </div>
                        </div>
                      </div>
                    `
                      )
                      .join('')}
                  </div>`
            }
          </section>

          <section class="card stack-md">
            <div>
              <h2 class="section-title">Study First (Earliest Exam + Impact)</h2>
              <p style="font-size:12px; color:var(--text-muted); margin:2px 0 0;">
                Incomplete chapters ordered by soonest exam date, breaking ties by exam count.
              </p>
            </div>
            ${
              studyFirst.length === 0
                ? `<div class="card-muted" style="font-size:13px; color:var(--text-muted);">No pending chapters left!</div>`
                : `<div class="stack-sm">
                    ${studyFirst
                      .map(
                        (item, idx) => `
                      <div class="check-row">
                        <input type="checkbox" class="checkbox-input" data-toggle-chapter="${esc(item.chapter.id)}" />
                        <div style="flex:1; min-width:0;">
                          <div class="row-between">
                            <button type="button" class="check-title" data-open-chapter="${esc(item.chapter.id)}" style="background:none; border:none; padding:0; font:inherit; font-weight:600; color:var(--text); cursor:pointer; text-align:left;">
                              #${idx + 1} ${esc(item.chapter.title)}
                            </button>
                            <span class="badge ${item.daysToNearest <= 5 ? 'badge-danger' : item.daysToNearest <= 12 ? 'badge-warning' : 'badge-accent'}">
                              ${item.nearestExam ? `In ${item.daysToNearest}d` : 'No exam'}
                            </span>
                          </div>
                          <div class="row-wrap" style="margin-top:6px;">
                            <span class="badge">${esc(item.chapter.subject)}</span>
                            ${item.nearestExam ? `<span class="badge">${esc(item.nearestExam.tag)}</span>` : ''}
                            <span class="badge">${item.examCount} exam${item.examCount === 1 ? '' : 's'}</span>
                          </div>
                        </div>
                      </div>
                    `
                      )
                      .join('')}
                  </div>`
            }
          </section>
        </div>
      `;
    } else {
      const filtered = state.chapters.filter((ch) => {
        if (chaptersSubjectFilter !== 'all' && ch.subject !== chaptersSubjectFilter) return false;
        if (chaptersStatusFilter === 'pending' && ch.completed) return false;
        if (chaptersStatusFilter === 'done' && !ch.completed) return false;
        if (chaptersSearch && !ch.title.toLowerCase().includes(chaptersSearch.toLowerCase()) && !ch.subject.toLowerCase().includes(chaptersSearch.toLowerCase())) {
          return false;
        }
        return true;
      });

      contentHtml = `
        <div class="row-wrap" style="margin-bottom:4px;">
          <input type="search" id="input-chapter-search" class="input" placeholder="Search chapters or subjects..." value="${esc(chaptersSearch)}" style="max-width:260px;" />
          <select id="select-chapter-subject" class="select" style="width:auto; min-width:150px;">
            <option value="all" ${chaptersSubjectFilter === 'all' ? 'selected' : ''}>All Subjects</option>
            ${subjects.map((s) => `<option value="${esc(s)}" ${chaptersSubjectFilter === s ? 'selected' : ''}>${esc(s)}</option>`).join('')}
          </select>
          <select id="select-chapter-status" class="select" style="width:auto; min-width:130px;">
            <option value="all" ${chaptersStatusFilter === 'all' ? 'selected' : ''}>All Status</option>
            <option value="pending" ${chaptersStatusFilter === 'pending' ? 'selected' : ''}>Pending</option>
            <option value="done" ${chaptersStatusFilter === 'done' ? 'selected' : ''}>Completed</option>
          </select>
        </div>
        ${
          filtered.length === 0
            ? `<div class="empty-state">
                <h2 class="section-title">No matching chapters</h2>
                <p class="page-subtitle">Add a chapter or adjust your filters.</p>
              </div>`
            : `<div class="stack-sm">
                ${filtered
                  .map((ch) => {
                    const exams = E.getExamsForChapter(state, ch.id);
                    const overdue = !ch.completed && ch.targetDate && E.daysUntilDate(ch.targetDate) < 0;
                    return `
                    <div class="check-row ${ch.completed ? 'done' : ''}">
                      <input type="checkbox" class="checkbox-input" ${ch.completed ? 'checked' : ''} data-toggle-chapter="${esc(ch.id)}" />
                      <div style="flex:1; min-width:0;">
                        <div class="row-between">
                          <button type="button" class="check-title" data-open-chapter="${esc(ch.id)}" style="background:none; border:none; padding:0; font:inherit; font-weight:600; color:var(--text); cursor:pointer; text-align:left;">
                            ${esc(ch.title)}
                          </button>
                          <div class="row-wrap">
                            <span class="badge">${esc(ch.subject)}</span>
                            <span class="badge ${exams.length > 1 ? 'badge-accent' : ''}">${exams.length} exam${exams.length === 1 ? '' : 's'}</span>
                            ${
                              ch.targetDate
                                ? `<span class="badge ${overdue ? 'badge-danger' : ''}">Target: ${esc(E.formatDateHuman(ch.targetDate))}</span>`
                                : ''
                            }
                            <button type="button" class="btn btn-ghost btn-sm" data-edit-chapter="${esc(ch.id)}">Edit</button>
                          </div>
                        </div>
                        ${ch.notes ? `<div style="font-size:12px; color:var(--text-muted); margin-top:4px;">${esc(ch.notes)}</div>` : ''}
                      </div>
                    </div>
                  `;
                  })
                  .join('')}
              </div>`
        }
      `;
    }

    return `
      <div class="container stack-lg">
        <div class="page-header">
          <div>
            <h1 class="page-title">Chapters &amp; Analysis</h1>
            <p class="page-subtitle">Tick chapters complete, click any chapter to see which exams include it, or analyze study order.</p>
          </div>
          <button type="button" class="btn btn-primary btn-sm" id="btn-add-chapter">+ Add Chapter</button>
        </div>

        <div class="segmented">
          <button type="button" class="seg-btn ${chaptersMode === 'list' ? 'active' : ''}" data-chapters-mode="list">All Chapters (${state.chapters.length})</button>
          <button type="button" class="seg-btn ${chaptersMode === 'analyze' ? 'active' : ''}" data-chapters-mode="analyze">Analyze Chapters</button>
        </div>

        <div class="stack-md">${contentHtml}</div>
      </div>
    `;
  }

  function renderDatesView() {
    const categories = ['Practical', 'Admit Card', 'Pre-Board', 'Result', 'Other'];
    const filtered = state.importantDates
      .filter((d) => datesCategoryFilter === 'all' || d.category === datesCategoryFilter)
      .sort((a, b) => E.parseExamDateTime(a.date, a.time) - E.parseExamDateTime(b.date, b.time));

    return `
      <div class="container stack-lg">
        <div class="page-header">
          <div>
            <h1 class="page-title">Important Dates</h1>
            <p class="page-subtitle">Track practicals, admit card releases, pre-boards, and result day alongside your exams.</p>
          </div>
          <button type="button" class="btn btn-primary btn-sm" id="btn-add-date">+ Add Important Date</button>
        </div>

        <div class="row-wrap">
          <select id="select-date-category" class="select" style="width:auto; min-width:170px;">
            <option value="all" ${datesCategoryFilter === 'all' ? 'selected' : ''}>All Categories</option>
            ${categories.map((c) => `<option value="${esc(c)}" ${datesCategoryFilter === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}
          </select>
        </div>

        ${
          filtered.length === 0
            ? `<div class="empty-state">
                <h2 class="section-title">No important dates yet</h2>
                <p class="page-subtitle">Add practicals, admit card release dates, or result day.</p>
              </div>`
            : `<div class="grid-2">
                ${filtered
                  .map((dt) => {
                    const cd = E.getCountdown(dt.date, dt.time);
                    const catCls =
                      dt.category === 'Practical'
                        ? 'badge-warning'
                        : dt.category === 'Admit Card'
                        ? 'badge-accent'
                        : dt.category === 'Result'
                        ? 'badge-success'
                        : '';
                    return `
                    <div class="card stack-sm">
                      <div class="row-between">
                        <div class="row-wrap">
                          <span class="badge ${catCls}">${esc(dt.category)}</span>
                          ${dt.subject ? `<span class="badge">${esc(dt.subject)}</span>` : ''}
                        </div>
                        <span class="mini-countdown" data-mini-cd-date="${esc(dt.date)}" data-mini-cd-time="${esc(dt.time || '09:00')}">
                          ${esc(E.formatCountdownShort(cd))}
                        </span>
                      </div>
                      <div>
                        <div style="font-size:16px; font-weight:600;">${esc(dt.title)}</div>
                        <div style="font-size:12px; color:var(--text-muted); margin-top:2px;">
                          ${esc(E.formatDateHuman(dt.date))}${dt.time ? ` • ${esc(dt.time)}` : ''}
                        </div>
                      </div>
                      ${dt.notes ? `<div style="font-size:13px; color:var(--text-muted);">${esc(dt.notes)}</div>` : ''}
                      <div class="row-wrap" style="margin-top:4px;">
                        <a class="btn btn-secondary btn-sm" target="_blank" rel="noopener" href="${esc(E.googleCalendarUrl(dt.title, dt.date, dt.time, dt.notes))}">Google Cal</a>
                        <button type="button" class="btn btn-ghost btn-sm" data-edit-date="${esc(dt.id)}">Edit</button>
                        <button type="button" class="btn btn-ghost btn-sm" style="color:var(--danger);" data-delete-date="${esc(dt.id)}">Delete</button>
                      </div>
                    </div>
                  `;
                  })
                  .join('')}
              </div>`
        }
      </div>
    `;
  }

  function renderSettingsView() {
    return `
      <div class="container stack-lg">
        <div class="page-header">
          <div>
            <h1 class="page-title">Presets &amp; Browser Backup</h1>
            <p class="page-subtitle">100% static for GitHub Pages. Your data is stored in your browser's localStorage and survives refreshes.</p>
          </div>
        </div>

        <div class="grid-2">
          <section class="card stack-md">
            <div>
              <h2 class="section-title">Board Exam Presets</h2>
              <p style="font-size:12px; color:var(--text-muted); margin:4px 0 0;">
                Load an editable starter schedule for CBSE Class 10 or Class 12, or start completely blank.
              </p>
            </div>
            <div class="stack-sm">
              <button type="button" class="btn btn-secondary btn-md" id="btn-preset-cbse12">Load CBSE Class 12 (Science) Preset</button>
              <button type="button" class="btn btn-secondary btn-md" id="btn-preset-cbse10">Load CBSE Class 10 Preset</button>
              <button type="button" class="btn btn-ghost btn-md" style="color:var(--danger);" id="btn-preset-blank">Clear Everything (Start Blank)</button>
            </div>
          </section>

          <section class="card stack-md">
            <div>
              <h2 class="section-title">Export &amp; Restore Backup</h2>
              <p style="font-size:12px; color:var(--text-muted); margin:4px 0 0;">
                Download a JSON backup to move between devices or keep a safe copy, or export all events to your calendar.
              </p>
            </div>
            <div class="stack-sm">
              <button type="button" class="btn btn-primary btn-md" id="btn-export-json">Download JSON Backup</button>
              <label class="btn btn-secondary btn-md" style="cursor:pointer;">
                <span>Import JSON Backup</span>
                <input type="file" id="input-import-json" accept="application/json" style="display:none;" />
              </label>
              <button type="button" class="btn btn-secondary btn-md" id="btn-export-ics-settings">Export All Exams &amp; Dates (.ics)</button>
            </div>
          </section>
        </div>

        <section class="card stack-sm">
          <div class="row-between">
            <h2 class="section-title">How GitHub Pages Persistence Works</h2>
            <button type="button" class="btn btn-secondary btn-sm" id="btn-replay-tutorial">Replay Tutorial</button>
          </div>
          <p style="font-size:13px; color:var(--text-muted); margin:0;">
            SoulExam is a static site with no backend server. Every exam, chapter, completion checkmark, important date, and study streak is saved automatically in your browser's <code>localStorage</code> under your GitHub Pages origin. Refreshing or closing the tab keeps all your data. Use <strong>Download JSON Backup</strong> above if you clear browser data or switch devices.
          </p>
        </section>
      </div>
    `;
  }

  // ==================== MODALS ====================

  function openModal(title, bodyHtml, footerHtml) {
    $modalRoot.innerHTML = `
      <div class="modal-panel">
        <div class="modal-header">
          <h2 class="modal-title">${esc(title)}</h2>
          <button type="button" class="icon-btn" id="modal-close-x" aria-label="Close modal">✕</button>
        </div>
        <div class="modal-body">${bodyHtml}</div>
        ${footerHtml ? `<div class="modal-footer">${footerHtml}</div>` : ''}
      </div>
    `;
    $modalRoot.classList.add('open');
    $modalRoot.setAttribute('aria-hidden', 'false');
    document.getElementById('modal-close-x').addEventListener('click', closeModal);
  }

  function closeModal() {
    if (activeModal && activeModal.type === 'tutorial') {
      S.setTutorialSeen(true);
    }
    activeModal = null;
    $modalRoot.classList.remove('open');
    $modalRoot.setAttribute('aria-hidden', 'true');
    $modalRoot.innerHTML = '';
  }

  $modalRoot.addEventListener('click', (e) => {
    if (e.target === $modalRoot) closeModal();
  });

  function refreshActiveModal() {
    if (!activeModal) return;
    if (activeModal.type === 'examDetail') openExamDetailModal(activeModal.id);
    if (activeModal.type === 'chapterDetail') openChapterDetailModal(activeModal.id);
  }

  function openTutorialModal(stepIndex = 0) {
    const steps = [
      {
        tag: 'Step 1 of 6 • Welcome',
        title: 'Welcome to SoulExam',
        gif: 'assets/tutorials/step1-welcome.gif',
        gifAlt: 'Animated demo showing the clean starting screen and light/dark theme toggle',
        lead: 'Your static, privacy-first board exam & study planner. Everything you add is saved automatically in your browser — no account needed, and it survives page refreshes.',
        items: [
          ['1', 'Clean Slate by Default', 'You start with zero pre-loaded exams so you control your own schedule.'],
          ['2', 'Optional CBSE Presets', 'Want a quick demo or template? Load CBSE Class 10 or Class 12 anytime in Presets & Backup.'],
          ['3', 'Light & Dark Mode', 'Toggle the sun/moon icon in the top bar anytime.'],
        ],
      },
      {
        tag: 'Step 2 of 6 • Exams',
        title: 'Add Exams, Tags & Chapters',
        gif: 'assets/tutorials/step2-add-exam.gif',
        gifAlt: 'Animated demo showing adding an exam with subject, tag, quick-add chapter, and live countdown card',
        lead: 'Click "+ Add Exam" in the top bar to create an exam with its Subject, Exam Tag (like "Pre-Board 2" or "CBSE Board 2027"), Date, Time, and Chapters.',
        items: [
          ['1', 'Group by Exam Tag', 'In the Exams tab, group subjects sharing the same Exam Tag together or view chronologically.'],
          ['2', 'Quick-Add Chapters', 'Attach existing chapters or create new ones right inside the exam form.'],
          ['3', 'Live Exam Detail', 'Click any exam card to open its live countdown (days, hours, mins, secs) and tick off chapters right there.'],
        ],
      },
      {
        tag: 'Step 3 of 6 • Chapters & Analysis',
        title: 'Cross-Exam Chapters & Analysis',
        gif: 'assets/tutorials/step3-chapters.gif',
        gifAlt: 'Animated demo showing ticking a chapter complete, viewing exams it appears in, and opening Analyze Chapters',
        lead: 'A single chapter can belong to multiple exams (e.g., Pre-Boards and Final Boards). Ticking a chapter complete updates every exam it appears in.',
        items: [
          ['1', 'Click Any Chapter', 'See every exam that chapter will come in, with dates and live countdowns.'],
          ['2', 'Most Frequent Chapters', 'Use "Analyze Chapters" to find which chapters appear in the most exams.'],
          ['3', 'Study First Ranking', 'See which incomplete chapters to study first based on the soonest exam date and exam count.'],
        ],
      },
      {
        tag: 'Step 4 of 6 • Today View',
        title: 'Dynamic Daily Study Plan & Warnings',
        gif: 'assets/tutorials/step4-today.gif',
        gifAlt: 'Animated demo showing checking off a Today study recommendation and updating readiness and streak',
        lead: 'The Today tab automatically tells you what to study next — suggesting multiple chapters ranked by exam proximity, multi-exam frequency, and overdue target dates.',
        items: [
          ['1', 'Smart Warnings', 'Get alerted when two exams fall <= 2 days apart or a subject falls behind its target dates.'],
          ['2', 'Readiness & Streaks', 'Track per-subject Readiness Scores (0–100%) and build a daily study streak by completing chapters.'],
        ],
      },
      {
        tag: 'Step 5 of 6 • Dates & Exports',
        title: 'Important Dates, Calendar & Reminders',
        gif: 'assets/tutorials/step5-dates-export.gif',
        gifAlt: 'Animated demo showing Important Dates with Google Calendar and .ics export',
        lead: 'Track Practicals, Admit Card releases, Pre-Boards, and Result Day alongside your exams in the Important Dates tab.',
        items: [
          ['1', 'Google Calendar & .ics', 'Export any single exam, important date, or your entire schedule to Google Calendar or .ics.'],
          ['2', 'Browser Reminders & Backups', 'Enable notifications via the bell icon, and download JSON backups in Presets & Backup.'],
        ],
      },
      {
        tag: 'Step 6 of 6 • Ready',
        title: "You're All Set!",
        lead: 'Pick how you want to begin. You can always reopen this guide from the "?" button in the header.',
        items: [
          ['+', 'Add Your First Exam', 'Create your own custom exam, tag, and chapter list right away.'],
          ['★', 'Try a CBSE Preset', 'Explore with a pre-filled CBSE Class 12 or Class 10 schedule (fully editable).'],
        ],
        isFinal: true,
      },
    ];

    const idx = Math.max(0, Math.min(steps.length - 1, stepIndex));
    const step = steps[idx];
    activeModal = { type: 'tutorial', id: idx };

    const dotsHtml = steps
      .map((_, i) => `<span class="tutorial-dot ${i === idx ? 'active' : ''}"></span>`)
      .join('');

    const itemsHtml = step.items
      .map(
        ([badge, heading, desc]) => `
        <div class="tutorial-feature-item">
          <span class="tutorial-bullet">${esc(badge)}</span>
          <div>
            <div style="font-weight:600; color:var(--text);">${esc(heading)}</div>
            <div style="font-size:12px; color:var(--text-muted); margin-top:2px;">${esc(desc)}</div>
          </div>
        </div>
      `
      )
      .join('');

    const bodyHtml = `
      <div class="stack-md">
        <div class="row-between">
          <span class="tutorial-step-tag">${esc(step.tag)}</span>
          <div class="tutorial-dots" aria-label="Tutorial progress">${dotsHtml}</div>
        </div>
        <div>
          <h3 style="margin:0; font-size:20px; font-weight:700; letter-spacing:-0.02em; color:var(--text);">${esc(step.title)}</h3>
          <p style="margin:8px 0 0; font-size:13px; color:var(--text-muted); line-height:1.55;">${esc(step.lead)}</p>
        </div>
        ${
          step.gif
            ? `<div class="tutorial-gif-wrap"><img class="tutorial-gif" src="${esc(step.gif)}" alt="${esc(step.gifAlt || step.title)}" /></div>`
            : ''
        }
        <div class="tutorial-feature-list">${itemsHtml}</div>
        ${
          step.isFinal
            ? `<div class="row-wrap" style="margin-top:4px;">
                <button type="button" class="btn btn-primary btn-md" id="tut-action-add-exam">+ Add Your First Exam</button>
                <button type="button" class="btn btn-secondary btn-md" id="tut-action-presets">Explore CBSE Presets</button>
              </div>`
            : ''
        }
      </div>
    `;

    const footerHtml = `
      <button type="button" class="btn btn-ghost btn-sm" id="tut-skip" style="margin-right:auto;">Skip Tutorial</button>
      ${idx > 0 ? `<button type="button" class="btn btn-secondary btn-sm" id="tut-prev">Back</button>` : ''}
      ${
        idx < steps.length - 1
          ? `<button type="button" class="btn btn-primary btn-sm" id="tut-next">Next</button>`
          : `<button type="button" class="btn btn-primary btn-sm" id="tut-finish">Start Exploring</button>`
      }
    `;

    openModal('SoulExam Quick Guide', bodyHtml, footerHtml);

    const finishTutorial = () => {
      S.setTutorialSeen(true);
      closeModal();
    };

    document.getElementById('tut-skip').addEventListener('click', finishTutorial);
    const prevBtn = document.getElementById('tut-prev');
    if (prevBtn) prevBtn.addEventListener('click', () => openTutorialModal(idx - 1));
    const nextBtn = document.getElementById('tut-next');
    if (nextBtn) nextBtn.addEventListener('click', () => openTutorialModal(idx + 1));
    const finishBtn = document.getElementById('tut-finish');
    if (finishBtn) finishBtn.addEventListener('click', finishTutorial);

    const addExBtn = document.getElementById('tut-action-add-exam');
    if (addExBtn) {
      addExBtn.addEventListener('click', () => {
        S.setTutorialSeen(true);
        openExamFormModal(null);
      });
    }
    const presetsBtn = document.getElementById('tut-action-presets');
    if (presetsBtn) {
      presetsBtn.addEventListener('click', () => {
        S.setTutorialSeen(true);
        closeModal();
        navigate('settings');
      });
    }
  }

  function openExamDetailModal(examId) {
    const ex = state.exams.find((e) => e.id === examId);
    if (!ex) return closeModal();
    activeModal = { type: 'examDetail', id: examId };

    const cd = E.getCountdown(ex.date, ex.time);
    const prog = E.getExamProgress(state, ex);

    const bodyHtml = `
      <div class="stack-md">
        <div class="row-between">
          <div class="row-wrap">
            <span class="badge badge-accent">${esc(ex.tag || 'Exam')}</span>
            <span class="badge">${esc(E.formatDateHuman(ex.date))} • ${esc(ex.time || '09:00')}</span>
          </div>
          <span class="badge ${prog.pct === 100 ? 'badge-success' : 'badge-warning'} tabular-nums">${prog.done}/${prog.total} done (${prog.pct}%)</span>
        </div>

        <div class="countdown-boxes" data-countdown-date="${esc(ex.date)}" data-countdown-time="${esc(ex.time || '09:00')}">
          <div class="countdown-box"><div class="countdown-val" data-cd="d">${cd.days}</div><div class="countdown-lbl">Days</div></div>
          <div class="countdown-box"><div class="countdown-val" data-cd="h">${String(cd.hours).padStart(2, '0')}</div><div class="countdown-lbl">Hours</div></div>
          <div class="countdown-box"><div class="countdown-val" data-cd="m">${String(cd.minutes).padStart(2, '0')}</div><div class="countdown-lbl">Mins</div></div>
          <div class="countdown-box"><div class="countdown-val" data-cd="s">${String(cd.seconds).padStart(2, '0')}</div><div class="countdown-lbl">Secs</div></div>
        </div>

        ${ex.notes ? `<div class="card-muted" style="font-size:13px;">${esc(ex.notes)}</div>` : ''}

        <div class="stack-sm">
          <div class="row-between">
            <strong style="font-size:14px;">Chapters in this Exam (${prog.total})</strong>
          </div>
          ${
            prog.chapters.length === 0
              ? `<div class="card-muted" style="font-size:13px; color:var(--text-muted);">No chapters linked to this exam yet. Click "Edit Exam" to attach chapters.</div>`
              : prog.chapters
                  .map(
                    (ch) => `
                  <div class="check-row ${ch.completed ? 'done' : ''}">
                    <input type="checkbox" class="checkbox-input" ${ch.completed ? 'checked' : ''} data-toggle-chapter="${esc(ch.id)}" />
                    <div style="flex:1; min-width:0;">
                      <button type="button" class="check-title" data-open-chapter="${esc(ch.id)}" style="background:none; border:none; padding:0; font:inherit; font-weight:600; color:var(--text); cursor:pointer; text-align:left;">
                        ${esc(ch.title)}
                      </button>
                      <div style="font-size:12px; color:var(--text-muted);">
                        ${ch.targetDate ? `Target: ${esc(E.formatDateHuman(ch.targetDate))}` : 'No target date'}
                      </div>
                    </div>
                  </div>
                `
                  )
                  .join('')
          }
        </div>
      </div>
    `;

    const footerHtml = `
      <a class="btn btn-secondary btn-sm" target="_blank" rel="noopener" href="${esc(E.googleCalendarUrl(`${ex.subject} (${ex.tag})`, ex.date, ex.time, ex.notes))}">Google Calendar</a>
      <button type="button" class="btn btn-secondary btn-sm" id="modal-exam-ics">.ics</button>
      <button type="button" class="btn btn-secondary btn-sm" id="modal-exam-edit">Edit Exam</button>
      <button type="button" class="btn btn-danger btn-sm" id="modal-exam-delete">Delete</button>
    `;

    openModal(`${ex.subject} — ${ex.tag || 'Exam'}`, bodyHtml, footerHtml);

    document.getElementById('modal-exam-ics').addEventListener('click', () => {
      E.downloadIcs(`${ex.subject.toLowerCase().replace(/\s+/g, '-')}.ics`, [
        { uid: ex.id, title: `${ex.subject} (${ex.tag})`, date: ex.date, time: ex.time, description: ex.notes },
      ]);
      showToast('Downloaded .ics calendar file');
    });
    document.getElementById('modal-exam-edit').addEventListener('click', () => openExamFormModal(ex.id));
    document.getElementById('modal-exam-delete').addEventListener('click', () => {
      state.exams = state.exams.filter((e) => e.id !== ex.id);
      persist('Exam deleted');
      closeModal();
      render();
    });
  }

  function openChapterDetailModal(chapterId) {
    const ch = state.chapters.find((c) => c.id === chapterId);
    if (!ch) return closeModal();
    activeModal = { type: 'chapterDetail', id: chapterId };

    const exams = E.getExamsForChapter(state, ch.id);

    const bodyHtml = `
      <div class="stack-md">
        <div class="row-between">
          <div class="row-wrap">
            <span class="badge badge-accent">${esc(ch.subject)}</span>
            ${ch.targetDate ? `<span class="badge">Target: ${esc(E.formatDateHuman(ch.targetDate))}</span>` : ''}
          </div>
          <label class="row-wrap" style="cursor:pointer; font-size:13px; font-weight:600;">
            <input type="checkbox" class="checkbox-input" ${ch.completed ? 'checked' : ''} data-toggle-chapter="${esc(ch.id)}" style="margin-top:0;" />
            <span>${ch.completed ? 'Completed' : 'Mark Complete'}</span>
          </label>
        </div>

        ${ch.notes ? `<div class="card-muted" style="font-size:13px;">${esc(ch.notes)}</div>` : ''}

        <div class="stack-sm">
          <strong style="font-size:14px;">Exams Including This Chapter (${exams.length})</strong>
          ${
            exams.length === 0
              ? `<div class="card-muted" style="font-size:13px; color:var(--text-muted);">This chapter is not linked to any exam yet.</div>`
              : exams
                  .map((ex) => {
                    const cd = E.getCountdown(ex.date, ex.time);
                    return `
                    <div class="card card-interactive row-between" data-open-exam="${esc(ex.id)}" style="padding:12px 14px;">
                      <div>
                        <div style="font-weight:600; font-size:14px;">${esc(ex.subject)} — ${esc(ex.tag)}</div>
                        <div style="font-size:12px; color:var(--text-muted);">${esc(E.formatDateHuman(ex.date))} • ${esc(ex.time || '09:00')}</div>
                      </div>
                      <span class="mini-countdown" data-mini-cd-date="${esc(ex.date)}" data-mini-cd-time="${esc(ex.time || '09:00')}">
                        ${esc(E.formatCountdownShort(cd))}
                      </span>
                    </div>
                  `;
                  })
                  .join('')
          }
        </div>
      </div>
    `;

    const footerHtml = `
      <button type="button" class="btn btn-secondary btn-sm" id="modal-ch-edit">Edit Chapter</button>
      <button type="button" class="btn btn-danger btn-sm" id="modal-ch-delete">Delete</button>
    `;

    openModal(ch.title, bodyHtml, footerHtml);

    document.getElementById('modal-ch-edit').addEventListener('click', () => openChapterFormModal(ch.id));
    document.getElementById('modal-ch-delete').addEventListener('click', () => {
      state.chapters = state.chapters.filter((c) => c.id !== ch.id);
      state.exams.forEach((ex) => {
        ex.chapterIds = (ex.chapterIds || []).filter((id) => id !== ch.id);
      });
      persist('Chapter deleted');
      closeModal();
      render();
    });
  }

  function openExamFormModal(examId) {
    activeModal = null;
    const existing = examId ? state.exams.find((e) => e.id === examId) : null;
    const selectedIds = new Set(existing ? existing.chapterIds || [] : []);

    const renderChapterPickList = (subjVal) => {
      const sorted = [...state.chapters].sort((a, b) => {
        const aMatch = subjVal && a.subject.toLowerCase() === subjVal.toLowerCase() ? 0 : 1;
        const bMatch = subjVal && b.subject.toLowerCase() === subjVal.toLowerCase() ? 0 : 1;
        if (aMatch !== bMatch) return aMatch - bMatch;
        return a.subject.localeCompare(b.subject) || a.title.localeCompare(b.title);
      });
      if (sorted.length === 0) {
        return '<div style="font-size:12px; color:var(--text-muted); padding:8px;">No chapters yet. Use quick-add below to create chapters for this exam.</div>';
      }
      return sorted
        .map(
          (ch) => `
        <label class="row-between" style="padding:6px 8px; border-bottom:1px solid var(--border); cursor:pointer; font-size:13px;">
          <span class="row-wrap" style="gap:8px;">
            <input type="checkbox" class="checkbox-input" name="exam_ch" value="${esc(ch.id)}" ${selectedIds.has(ch.id) ? 'checked' : ''} style="margin-top:0;" />
            <span>${esc(ch.title)}</span>
          </span>
          <span class="badge">${esc(ch.subject)}</span>
        </label>
      `
        )
        .join('');
    };

    const bodyHtml = `
      <form id="form-exam" class="stack-md">
        <div class="grid-2">
          <div class="form-group">
            <label class="form-label" for="ex-subject">Subject *</label>
            <input class="input" id="ex-subject" required placeholder="e.g. Physics" value="${esc(existing ? existing.subject : '')}" />
          </div>
          <div class="form-group">
            <label class="form-label" for="ex-tag">Exam Tag *</label>
            <input class="input" id="ex-tag" required placeholder="e.g. CBSE Board 2027, Pre-Board 1" value="${esc(existing ? existing.tag : 'Board Exam')}" />
          </div>
        </div>
        <div class="grid-2">
          <div class="form-group">
            <label class="form-label" for="ex-date">Exam Date *</label>
            <input class="input" type="date" id="ex-date" required value="${esc(existing ? existing.date : S.addDaysStr(14))}" />
          </div>
          <div class="form-group">
            <label class="form-label" for="ex-time">Start Time</label>
            <input class="input" type="time" id="ex-time" value="${esc(existing ? existing.time : '10:30')}" />
          </div>
        </div>
        <div class="form-group">
          <label class="form-label" for="ex-notes">Notes</label>
          <input class="input" id="ex-notes" placeholder="Room, reporting time, or syllabus notes" value="${esc(existing ? existing.notes : '')}" />
        </div>
        <div class="form-group">
          <label class="form-label">Chapters Coming in This Exam</label>
          <div id="exam-ch-list" style="max-height:180px; overflow-y:auto; border:1px solid var(--border); border-radius:var(--radius-sm); background:var(--surface-2);">
            ${renderChapterPickList(existing ? existing.subject : '')}
          </div>
          <div class="row-wrap" style="margin-top:6px;">
            <input class="input" id="quick-ch-title" placeholder="Quick-add new chapter title..." style="flex:1; min-width:180px;" />
            <button type="button" class="btn btn-secondary btn-md" id="btn-quick-ch-add">+ Add &amp; Select</button>
          </div>
        </div>
      </form>
    `;

    const footerHtml = `
      <button type="button" class="btn btn-secondary btn-sm" id="modal-cancel">Cancel</button>
      <button type="submit" form="form-exam" class="btn btn-primary btn-sm">${existing ? 'Save Changes' : 'Create Exam'}</button>
    `;

    openModal(existing ? 'Edit Exam' : 'Add New Exam', bodyHtml, footerHtml);

    document.getElementById('modal-cancel').addEventListener('click', closeModal);

    document.getElementById('btn-quick-ch-add').addEventListener('click', () => {
      const titleInput = document.getElementById('quick-ch-title');
      const subjInput = document.getElementById('ex-subject');
      const title = titleInput.value.trim();
      const subj = subjInput.value.trim() || 'General';
      if (!title) return;

      // Keep current checked selections
      document.querySelectorAll('input[name="exam_ch"]:checked').forEach((cb) => selectedIds.add(cb.value));

      const newCh = {
        id: S.uid('ch'),
        subject: subj,
        title,
        targetDate: document.getElementById('ex-date').value || S.addDaysStr(7),
        completed: false,
        completedAt: null,
        notes: '',
      };
      state.chapters.push(newCh);
      selectedIds.add(newCh.id);
      titleInput.value = '';
      document.getElementById('exam-ch-list').innerHTML = renderChapterPickList(subj);
      showToast(`Added chapter "${title}"`);
    });

    document.getElementById('form-exam').addEventListener('submit', (e) => {
      e.preventDefault();
      const subject = document.getElementById('ex-subject').value.trim();
      const tag = document.getElementById('ex-tag').value.trim() || 'Exam';
      const date = document.getElementById('ex-date').value;
      const time = document.getElementById('ex-time').value || '09:00';
      const notes = document.getElementById('ex-notes').value.trim();
      const chapterIds = Array.from(document.querySelectorAll('input[name="exam_ch"]:checked')).map((cb) => cb.value);

      if (existing) {
        existing.subject = subject;
        existing.tag = tag;
        existing.date = date;
        existing.time = time;
        existing.notes = notes;
        existing.chapterIds = chapterIds;
        persist('Exam updated');
      } else {
        state.exams.push({
          id: S.uid('ex'),
          subject,
          tag,
          date,
          time,
          notes,
          chapterIds,
        });
        persist('Exam added');
      }
      closeModal();
      render();
    });
  }

  function openChapterFormModal(chapterId) {
    activeModal = null;
    const existing = chapterId ? state.chapters.find((c) => c.id === chapterId) : null;
    const linkedExamIds = new Set(existing ? E.getExamsForChapter(state, existing.id).map((e) => e.id) : []);

    const bodyHtml = `
      <form id="form-chapter" class="stack-md">
        <div class="grid-2">
          <div class="form-group">
            <label class="form-label" for="ch-subject">Subject *</label>
            <input class="input" id="ch-subject" required placeholder="e.g. Chemistry" value="${esc(existing ? existing.subject : '')}" />
          </div>
          <div class="form-group">
            <label class="form-label" for="ch-target">Target Completion Date</label>
            <input class="input" type="date" id="ch-target" value="${esc(existing ? existing.targetDate : S.addDaysStr(7))}" />
          </div>
        </div>
        <div class="form-group">
          <label class="form-label" for="ch-title">Chapter / Topic Title *</label>
          <input class="input" id="ch-title" required placeholder="e.g. Electrochemistry" value="${esc(existing ? existing.title : '')}" />
        </div>
        <div class="form-group">
          <label class="form-label" for="ch-notes">Notes</label>
          <input class="input" id="ch-notes" placeholder="Key formulas, textbook pages..." value="${esc(existing ? existing.notes : '')}" />
        </div>
        ${
          state.exams.length > 0
            ? `<div class="form-group">
                <label class="form-label">Include in Exams</label>
                <div style="max-height:150px; overflow-y:auto; border:1px solid var(--border); border-radius:var(--radius-sm); background:var(--surface-2);">
                  ${state.exams
                    .map(
                      (ex) => `
                    <label class="row-between" style="padding:6px 8px; border-bottom:1px solid var(--border); cursor:pointer; font-size:13px;">
                      <span class="row-wrap" style="gap:8px;">
                        <input type="checkbox" class="checkbox-input" name="ch_exam" value="${esc(ex.id)}" ${linkedExamIds.has(ex.id) ? 'checked' : ''} style="margin-top:0;" />
                        <span>${esc(ex.subject)} — ${esc(ex.tag)}</span>
                      </span>
                      <span style="font-size:12px; color:var(--text-muted);">${esc(E.formatDateHuman(ex.date))}</span>
                    </label>
                  `
                    )
                    .join('')}
                </div>
              </div>`
            : ''
        }
      </form>
    `;

    const footerHtml = `
      <button type="button" class="btn btn-secondary btn-sm" id="modal-cancel">Cancel</button>
      <button type="submit" form="form-chapter" class="btn btn-primary btn-sm">${existing ? 'Save Chapter' : 'Add Chapter'}</button>
    `;

    openModal(existing ? 'Edit Chapter' : 'Add Chapter', bodyHtml, footerHtml);
    document.getElementById('modal-cancel').addEventListener('click', closeModal);

    document.getElementById('form-chapter').addEventListener('submit', (e) => {
      e.preventDefault();
      const subject = document.getElementById('ch-subject').value.trim();
      const title = document.getElementById('ch-title').value.trim();
      const targetDate = document.getElementById('ch-target').value;
      const notes = document.getElementById('ch-notes').value.trim();
      const selectedExams = new Set(Array.from(document.querySelectorAll('input[name="ch_exam"]:checked')).map((cb) => cb.value));

      let chId;
      if (existing) {
        existing.subject = subject;
        existing.title = title;
        existing.targetDate = targetDate;
        existing.notes = notes;
        chId = existing.id;
        persist('Chapter updated');
      } else {
        chId = S.uid('ch');
        state.chapters.push({
          id: chId,
          subject,
          title,
          targetDate,
          completed: false,
          completedAt: null,
          notes,
        });
        persist('Chapter added');
      }

      state.exams.forEach((ex) => {
        const arr = new Set(ex.chapterIds || []);
        if (selectedExams.has(ex.id)) arr.add(chId);
        else arr.delete(chId);
        ex.chapterIds = Array.from(arr);
      });
      S.saveState(state);
      closeModal();
      render();
    });
  }

  function openDateFormModal(dateId) {
    activeModal = null;
    const existing = dateId ? state.importantDates.find((d) => d.id === dateId) : null;
    const categories = ['Practical', 'Admit Card', 'Pre-Board', 'Result', 'Other'];

    const bodyHtml = `
      <form id="form-date" class="stack-md">
        <div class="form-group">
          <label class="form-label" for="dt-title">Title *</label>
          <input class="input" id="dt-title" required placeholder="e.g. Physics Practical Exam" value="${esc(existing ? existing.title : '')}" />
        </div>
        <div class="grid-2">
          <div class="form-group">
            <label class="form-label" for="dt-cat">Category</label>
            <select class="select" id="dt-cat">
              ${categories.map((c) => `<option value="${esc(c)}" ${existing && existing.category === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label" for="dt-subj">Subject (optional)</label>
            <input class="input" id="dt-subj" placeholder="e.g. Physics" value="${esc(existing ? existing.subject : '')}" />
          </div>
        </div>
        <div class="grid-2">
          <div class="form-group">
            <label class="form-label" for="dt-date">Date *</label>
            <input class="input" type="date" id="dt-date" required value="${esc(existing ? existing.date : S.addDaysStr(10))}" />
          </div>
          <div class="form-group">
            <label class="form-label" for="dt-time">Time</label>
            <input class="input" type="time" id="dt-time" value="${esc(existing ? existing.time : '09:00')}" />
          </div>
        </div>
        <div class="form-group">
          <label class="form-label" for="dt-notes">Notes</label>
          <input class="input" id="dt-notes" placeholder="Checklist or instructions" value="${esc(existing ? existing.notes : '')}" />
        </div>
      </form>
    `;

    const footerHtml = `
      <button type="button" class="btn btn-secondary btn-sm" id="modal-cancel">Cancel</button>
      <button type="submit" form="form-date" class="btn btn-primary btn-sm">${existing ? 'Save Changes' : 'Add Date'}</button>
    `;

    openModal(existing ? 'Edit Important Date' : 'Add Important Date', bodyHtml, footerHtml);
    document.getElementById('modal-cancel').addEventListener('click', closeModal);

    document.getElementById('form-date').addEventListener('submit', (e) => {
      e.preventDefault();
      const payload = {
        title: document.getElementById('dt-title').value.trim(),
        category: document.getElementById('dt-cat').value,
        subject: document.getElementById('dt-subj').value.trim(),
        date: document.getElementById('dt-date').value,
        time: document.getElementById('dt-time').value || '09:00',
        notes: document.getElementById('dt-notes').value.trim(),
      };
      if (existing) {
        Object.assign(existing, payload);
        persist('Important date updated');
      } else {
        state.importantDates.push({ id: S.uid('dt'), ...payload });
        persist('Important date added');
      }
      closeModal();
      render();
    });
  }

  // ==================== RENDER & EVENT BINDING ====================

  function exportAllIcs() {
    const events = [
      ...state.exams.map((ex) => ({
        uid: ex.id,
        title: `Exam: ${ex.subject} (${ex.tag})`,
        date: ex.date,
        time: ex.time,
        description: ex.notes,
      })),
      ...state.importantDates.map((dt) => ({
        uid: dt.id,
        title: `${dt.category}: ${dt.title}`,
        date: dt.date,
        time: dt.time,
        description: dt.notes,
      })),
    ];
    if (events.length === 0) {
      showToast('No exams or dates to export.');
      return;
    }
    E.downloadIcs('soulexam-schedule.ics', events);
    showToast(`Exported ${events.length} events to .ics`);
  }

  function render() {
    if (currentRoute === 'today') $app.innerHTML = renderTodayView();
    else if (currentRoute === 'exams') $app.innerHTML = renderExamsView();
    else if (currentRoute === 'chapters') $app.innerHTML = renderChaptersView();
    else if (currentRoute === 'dates') $app.innerHTML = renderDatesView();
    else if (currentRoute === 'settings') $app.innerHTML = renderSettingsView();

    bindViewEvents();
  }

  function bindViewEvents() {
    // Inline nav links
    $app.querySelectorAll('[data-nav-inline]').forEach((el) => {
      el.addEventListener('click', () => navigate(el.dataset.navInline));
    });

    // Quick buttons
    const heroAdd = document.getElementById('hero-add-exam');
    if (heroAdd) heroAdd.addEventListener('click', () => openExamFormModal(null));

    const emptyAdd = document.getElementById('empty-add-exam');
    if (emptyAdd) emptyAdd.addEventListener('click', () => openExamFormModal(null));

    const btnAddExam = document.getElementById('btn-add-exam');
    if (btnAddExam) btnAddExam.addEventListener('click', () => openExamFormModal(null));

    const btnExportAll = document.getElementById('btn-export-all-ics');
    if (btnExportAll) btnExportAll.addEventListener('click', exportAllIcs);

    const btnAddChapter = document.getElementById('btn-add-chapter');
    if (btnAddChapter) btnAddChapter.addEventListener('click', () => openChapterFormModal(null));

    const btnAddDate = document.getElementById('btn-add-date');
    if (btnAddDate) btnAddDate.addEventListener('click', () => openDateFormModal(null));

    // Exams controls
    $app.querySelectorAll('[data-exams-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        examsGroupMode = btn.dataset.examsMode;
        render();
      });
    });

    const tagFilter = document.getElementById('select-exam-tag-filter');
    if (tagFilter) {
      tagFilter.addEventListener('change', (e) => {
        examsTagFilter = e.target.value;
        render();
      });
    }

    // Chapters controls
    $app.querySelectorAll('[data-chapters-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        chaptersMode = btn.dataset.chaptersMode;
        render();
      });
    });

    const chSearch = document.getElementById('input-chapter-search');
    if (chSearch) {
      chSearch.addEventListener('input', (e) => {
        chaptersSearch = e.target.value;
        render();
        const ref = document.getElementById('input-chapter-search');
        if (ref) {
          ref.focus();
          ref.setSelectionRange(ref.value.length, ref.value.length);
        }
      });
    }

    const chSubj = document.getElementById('select-chapter-subject');
    if (chSubj) {
      chSubj.addEventListener('change', (e) => {
        chaptersSubjectFilter = e.target.value;
        render();
      });
    }

    const chStatus = document.getElementById('select-chapter-status');
    if (chStatus) {
      chStatus.addEventListener('change', (e) => {
        chaptersStatusFilter = e.target.value;
        render();
      });
    }

    $app.querySelectorAll('[data-edit-chapter]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        openChapterFormModal(btn.dataset.editChapter);
      });
    });

    // Dates controls
    const dtCat = document.getElementById('select-date-category');
    if (dtCat) {
      dtCat.addEventListener('change', (e) => {
        datesCategoryFilter = e.target.value;
        render();
      });
    }

    $app.querySelectorAll('[data-edit-date]').forEach((btn) => {
      btn.addEventListener('click', () => openDateFormModal(btn.dataset.editDate));
    });

    $app.querySelectorAll('[data-delete-date]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.importantDates = state.importantDates.filter((d) => d.id !== btn.dataset.deleteDate);
        persist('Important date removed');
        render();
      });
    });

    // Settings controls
    const btn12 = document.getElementById('btn-preset-cbse12');
    if (btn12) {
      btn12.addEventListener('click', () => {
        state = S.buildCbse12Preset();
        persist('Loaded CBSE Class 12 (Science) preset');
        navigate('today');
      });
    }
    const btn10 = document.getElementById('btn-preset-cbse10');
    if (btn10) {
      btn10.addEventListener('click', () => {
        state = S.buildCbse10Preset();
        persist('Loaded CBSE Class 10 preset');
        navigate('today');
      });
    }
    const btnBlank = document.getElementById('btn-preset-blank');
    if (btnBlank) {
      btnBlank.addEventListener('click', () => {
        state = S.buildBlankState();
        persist('Cleared workspace');
        navigate('today');
      });
    }
    const btnExpJson = document.getElementById('btn-export-json');
    if (btnExpJson) {
      btnExpJson.addEventListener('click', () => {
        const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `soulexam-backup-${S.todayStr()}.json`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
        showToast('Backup downloaded');
      });
    }
    const inpImpJson = document.getElementById('input-import-json');
    if (inpImpJson) {
      inpImpJson.addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          try {
            const parsed = JSON.parse(reader.result);
            if (!parsed || !Array.isArray(parsed.exams) || !Array.isArray(parsed.chapters)) {
              throw new Error('Invalid backup format');
            }
            state = parsed;
            persist('Backup restored!');
            navigate('today');
          } catch (err) {
            showToast('Invalid JSON backup file');
          }
        };
        reader.readAsText(file);
      });
    }
    const btnExpIcsSet = document.getElementById('btn-export-ics-settings');
    if (btnExpIcsSet) btnExpIcsSet.addEventListener('click', exportAllIcs);

    const btnReplayTut = document.getElementById('btn-replay-tutorial');
    if (btnReplayTut) btnReplayTut.addEventListener('click', () => openTutorialModal(0));
  }

  // Global delegated clicks for chapters & exams (works in both main view and modals)
  document.addEventListener('click', (e) => {
    const toggleCb = e.target.closest('[data-toggle-chapter]');
    if (toggleCb) {
      e.stopPropagation();
      toggleChapterComplete(toggleCb.dataset.toggleChapter);
      return;
    }

    const openCh = e.target.closest('[data-open-chapter]');
    if (openCh) {
      e.stopPropagation();
      openChapterDetailModal(openCh.dataset.openChapter);
      return;
    }

    const openEx = e.target.closest('[data-open-exam]');
    if (openEx) {
      e.stopPropagation();
      openExamDetailModal(openEx.dataset.openExam);
      return;
    }
  });

  // Live 1-second countdown ticker
  setInterval(() => {
    document.querySelectorAll('[data-countdown-date]').forEach((box) => {
      const cd = E.getCountdown(box.dataset.countdownDate, box.dataset.countdownTime);
      const d = box.querySelector('[data-cd="d"]');
      const h = box.querySelector('[data-cd="h"]');
      const m = box.querySelector('[data-cd="m"]');
      const s = box.querySelector('[data-cd="s"]');
      if (d) d.textContent = cd.days;
      if (h) h.textContent = String(cd.hours).padStart(2, '0');
      if (m) m.textContent = String(cd.minutes).padStart(2, '0');
      if (s) s.textContent = String(cd.seconds).padStart(2, '0');
    });

    document.querySelectorAll('[data-mini-cd-date]').forEach((el) => {
      const cd = E.getCountdown(el.dataset.miniCdDate, el.dataset.miniCdTime);
      el.textContent = E.formatCountdownShort(cd);
    });
  }, 1000);

  // Init
  renderThemeIcon();
  updateFooterStatus();
  navigate('today');
  if (!S.hasSeenTutorial()) {
    openTutorialModal(0);
  }
})();
