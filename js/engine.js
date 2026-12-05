// SoulExam — Study Engine, Countdowns, Warnings, Analysis, Calendar Export
(function (global) {
  function parseExamDateTime(dateStr, timeStr) {
    if (!dateStr) return null;
    const t = timeStr && /^\d{2}:\d{2}$/.test(timeStr) ? timeStr : '09:00';
    return new Date(`${dateStr}T${t}:00`);
  }

  function getCountdown(dateStr, timeStr) {
    const target = parseExamDateTime(dateStr, timeStr);
    if (!target || isNaN(target.getTime())) {
      return { valid: false, passed: false, days: 0, hours: 0, minutes: 0, seconds: 0, totalMs: 0 };
    }
    const diff = target.getTime() - Date.now();
    if (diff <= 0) {
      return { valid: true, passed: true, days: 0, hours: 0, minutes: 0, seconds: 0, totalMs: diff };
    }
    const totalSec = Math.floor(diff / 1000);
    const days = Math.floor(totalSec / 86400);
    const hours = Math.floor((totalSec % 86400) / 3600);
    const minutes = Math.floor((totalSec % 3600) / 60);
    const seconds = totalSec % 60;
    return { valid: true, passed: false, days, hours, minutes, seconds, totalMs: diff };
  }

  function formatCountdownShort(cd) {
    if (!cd.valid) return 'No date';
    if (cd.passed) return 'Completed / Passed';
    if (cd.days > 0) return `${cd.days}d ${cd.hours}h ${cd.minutes}m`;
    return `${cd.hours}h ${cd.minutes}m ${cd.seconds}s`;
  }

  function formatDateHuman(dateStr) {
    if (!dateStr) return '—';
    const d = new Date(`${dateStr}T00:00:00`);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
  }

  function daysUntilDate(dateStr) {
    if (!dateStr) return Infinity;
    const now = new Date();
    const todayMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const target = new Date(`${dateStr}T00:00:00`);
    return Math.ceil((target.getTime() - todayMidnight.getTime()) / 86400000);
  }

  function getUpcomingExams(state) {
    return [...state.exams]
      .filter((ex) => !getCountdown(ex.date, ex.time).passed)
      .sort((a, b) => parseExamDateTime(a.date, a.time) - parseExamDateTime(b.date, b.time));
  }

  function getExamsForChapter(state, chapterId) {
    return state.exams
      .filter((ex) => Array.isArray(ex.chapterIds) && ex.chapterIds.includes(chapterId))
      .sort((a, b) => parseExamDateTime(a.date, a.time) - parseExamDateTime(b.date, b.time));
  }

  function getExamProgress(state, exam) {
    const ids = Array.isArray(exam.chapterIds) ? exam.chapterIds : [];
    const chapMap = new Map(state.chapters.map((c) => [c.id, c]));
    const chapters = ids.map((id) => chapMap.get(id)).filter(Boolean);
    const total = chapters.length;
    const done = chapters.filter((c) => c.completed).length;
    const pct = total === 0 ? 0 : Math.round((done / total) * 100);
    return { chapters, total, done, pct };
  }

  function getSubjectStats(state) {
    const subjectsSet = new Set();
    state.chapters.forEach((c) => subjectsSet.add(c.subject));
    state.exams.forEach((e) => subjectsSet.add(e.subject));

    const stats = [];
    for (const subject of Array.from(subjectsSet).sort()) {
      const chapters = state.chapters.filter((c) => c.subject === subject);
      const total = chapters.length;
      const done = chapters.filter((c) => c.completed).length;
      const pct = total === 0 ? 0 : Math.round((done / total) * 100);

      const overdue = chapters.filter((c) => !c.completed && c.targetDate && daysUntilDate(c.targetDate) < 0).length;
      const upcomingSubjExams = state.exams
        .filter((e) => e.subject === subject && !getCountdown(e.date, e.time).passed)
        .sort((a, b) => parseExamDateTime(a.date, a.time) - parseExamDateTime(b.date, b.time));
      const nextExam = upcomingSubjExams[0] || null;

      // Readiness Score (0-100):
      // Base = completion % (70% weight) + on-time adherence (30% weight, penalized by overdue chapters & tight exam proximity)
      let readiness = 0;
      if (total > 0) {
        const completionPart = pct * 0.75;
        const onTimeRatio = (total - overdue) / total;
        let readinessBonus = onTimeRatio * 25;
        if (nextExam && pct < 100) {
          const daysLeft = daysUntilDate(nextExam.date);
          if (daysLeft <= 3 && pct < 70) readinessBonus -= 10;
        }
        readiness = Math.max(0, Math.min(100, Math.round(completionPart + readinessBonus)));
      }

      stats.push({
        subject,
        total,
        done,
        pct,
        overdue,
        nextExam,
        readiness,
      });
    }
    return stats;
  }

  // Decide what chapters to study today based on:
  // 1) Nearest upcoming exam date containing this chapter
  // 2) How many exams this chapter will come in (multi-exam leverage)
  // 3) Whether the chapter's target date is overdue or due soon
  function getTodayStudyPlan(state, limit = 8) {
    const pending = state.chapters.filter((c) => !c.completed);
    const scored = pending.map((ch) => {
      const linkedExams = getExamsForChapter(state, ch.id);
      const upcomingLinked = linkedExams.filter((ex) => !getCountdown(ex.date, ex.time).passed);
      const examCount = linkedExams.length;
      const upcomingCount = upcomingLinked.length;
      const nearestExam = upcomingLinked[0] || null;
      const daysToExam = nearestExam ? Math.max(0, daysUntilDate(nearestExam.date)) : 999;
      const daysToTarget = ch.targetDate ? daysUntilDate(ch.targetDate) : 999;

      // Priority formula: higher = study sooner
      // Urgency from nearest exam (max ~100 pts) + Multi-exam frequency (22 pts per exam) + Target date urgency (up to 40 pts)
      let score = 0;
      if (nearestExam) {
        score += Math.max(5, 110 - daysToExam * 3);
      } else {
        score += 5;
      }
      score += examCount * 22;
      if (daysToTarget < 0) {
        score += 40 + Math.min(20, Math.abs(daysToTarget) * 3);
      } else if (daysToTarget <= 2) {
        score += 20;
      }

      const reasons = [];
      if (nearestExam) {
        reasons.push(
          daysToExam === 0
            ? `Exam today (${nearestExam.tag})`
            : `Exam in ${daysToExam}d (${nearestExam.tag})`
        );
      } else {
        reasons.push('Not yet linked to an upcoming exam');
      }
      if (examCount > 1) {
        reasons.push(`In ${examCount} exams`);
      } else if (examCount === 1) {
        reasons.push('In 1 exam');
      }
      if (daysToTarget < 0) {
        reasons.push(`Target overdue by ${Math.abs(daysToTarget)}d`);
      } else if (daysToTarget <= 2) {
        reasons.push('Target due soon');
      }

      return {
        chapter: ch,
        score,
        examCount,
        upcomingCount,
        nearestExam,
        daysToExam,
        daysToTarget,
        reasons,
      };
    });

    scored.sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      if (a.daysToExam !== b.daysToExam) return a.daysToExam - b.daysToExam;
      return b.examCount - a.examCount;
    });

    return scored.slice(0, limit);
  }

  // Chapter analysis for Chapters section:
  // - Most Frequent Chapters (appears in most exams)
  // - Study First (earliest upcoming exam + multi-exam impact)
  function getChapterAnalysis(state) {
    const items = state.chapters.map((ch) => {
      const exams = getExamsForChapter(state, ch.id);
      const upcoming = exams.filter((ex) => !getCountdown(ex.date, ex.time).passed);
      const nearestExam = upcoming[0] || null;
      const daysToNearest = nearestExam ? Math.max(0, daysUntilDate(nearestExam.date)) : 999;
      return {
        chapter: ch,
        exams,
        examCount: exams.length,
        upcomingCount: upcoming.length,
        nearestExam,
        daysToNearest,
      };
    });

    const mostFrequent = [...items]
      .filter((i) => i.examCount > 0)
      .sort((a, b) => b.examCount - a.examCount || a.daysToNearest - b.daysToNearest);

    const studyFirst = [...items]
      .filter((i) => !i.chapter.completed)
      .sort((a, b) => {
        if (a.daysToNearest !== b.daysToNearest) return a.daysToNearest - b.daysToNearest;
        return b.examCount - a.examCount;
      });

    return { mostFrequent, studyFirst };
  }

  function getSmartWarnings(state) {
    const warnings = [];
    const upcoming = getUpcomingExams(state);

    // 1. Exams falling very close together (<= 2 days apart)
    for (let i = 0; i < upcoming.length - 1; i++) {
      const a = upcoming[i];
      const b = upcoming[i + 1];
      const dA = new Date(`${a.date}T00:00:00`);
      const dB = new Date(`${b.date}T00:00:00`);
      const diffDays = Math.round((dB - dA) / 86400000);
      if (diffDays <= 2) {
        warnings.push({
          level: diffDays === 0 ? 'danger' : 'warning',
          title:
            diffDays === 0
              ? `Same-day exams: ${a.subject} & ${b.subject}`
              : `Back-to-back exams (${diffDays} day${diffDays === 1 ? '' : 's'} apart)`,
          detail: `${a.subject} (${a.tag}, ${formatDateHuman(a.date)}) and ${b.subject} (${b.tag}, ${formatDateHuman(b.date)}). Start revising ${b.subject} early.`,
        });
      }
    }

    // 2. Subjects behind target dates
    const subjStats = getSubjectStats(state);
    subjStats.forEach((s) => {
      if (s.overdue > 0) {
        warnings.push({
          level: 'danger',
          title: `${s.subject} is behind target dates`,
          detail: `${s.overdue} chapter${s.overdue === 1 ? '' : 's'} passed target completion date (${s.pct}% done overall).`,
        });
      }
    });

    // 3. Urgent exam within 5 days with incomplete chapters
    upcoming.forEach((ex) => {
      const daysLeft = daysUntilDate(ex.date);
      const prog = getExamProgress(state, ex);
      if (daysLeft <= 5 && prog.total > 0 && prog.pct < 100) {
        warnings.push({
          level: 'warning',
          title: `${ex.subject} (${ex.tag}) in ${daysLeft} day${daysLeft === 1 ? '' : 's'}`,
          detail: `${prog.total - prog.done} of ${prog.total} chapters still incomplete.`,
        });
      }
    });

    return warnings;
  }

  // ICS & Google Calendar Helpers
  function toIcsDate(dateStr, timeStr) {
    const d = (dateStr || '').replace(/-/g, '');
    const t = (timeStr || '09:00').replace(':', '') + '00';
    return `${d}T${t}`;
  }

  function escapeIcs(str) {
    return String(str || '').replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
  }

  function buildIcsContent(events) {
    const lines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//SoulExam//Board Exam Planner//EN',
      'CALSCALE:GREGORIAN',
    ];
    events.forEach((ev) => {
      const start = toIcsDate(ev.date, ev.time || '09:00');
      // 3 hour duration default
      const startDate = parseExamDateTime(ev.date, ev.time || '09:00');
      const endDate = new Date(startDate.getTime() + 3 * 3600 * 1000);
      const pad = (n) => String(n).padStart(2, '0');
      const end = `${endDate.getFullYear()}${pad(endDate.getMonth() + 1)}${pad(endDate.getDate())}T${pad(endDate.getHours())}${pad(endDate.getMinutes())}00`;

      lines.push('BEGIN:VEVENT');
      lines.push(`UID:${ev.uid || Math.random().toString(36).slice(2)}@soulexam`);
      lines.push(`DTSTART:${start}`);
      lines.push(`DTEND:${end}`);
      lines.push(`SUMMARY:${escapeIcs(ev.title)}`);
      if (ev.description) lines.push(`DESCRIPTION:${escapeIcs(ev.description)}`);
      lines.push('END:VEVENT');
    });
    lines.push('END:VCALENDAR');
    return lines.join('\r\n');
  }

  function downloadIcs(filename, events) {
    const content = buildIcsContent(events);
    const blob = new Blob([content], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function googleCalendarUrl(title, dateStr, timeStr, details) {
    const start = toIcsDate(dateStr, timeStr || '09:00');
    const startDate = parseExamDateTime(dateStr, timeStr || '09:00');
    const endDate = new Date(startDate.getTime() + 3 * 3600 * 1000);
    const pad = (n) => String(n).padStart(2, '0');
    const end = `${endDate.getFullYear()}${pad(endDate.getMonth() + 1)}${pad(endDate.getDate())}T${pad(endDate.getHours())}${pad(endDate.getMinutes())}00`;

    const params = new URLSearchParams({
      action: 'TEMPLATE',
      text: title,
      dates: `${start}/${end}`,
      details: details || 'Scheduled via SoulExam',
    });
    return `https://calendar.google.com/calendar/render?${params.toString()}`;
  }

  global.SoulEngine = {
    parseExamDateTime,
    getCountdown,
    formatCountdownShort,
    formatDateHuman,
    daysUntilDate,
    getUpcomingExams,
    getExamsForChapter,
    getExamProgress,
    getSubjectStats,
    getTodayStudyPlan,
    getChapterAnalysis,
    getSmartWarnings,
    downloadIcs,
    googleCalendarUrl,
  };
})(window);
