function calculateExamProgress(exam, chapters) {
  if (!exam.chapterIds || exam.chapterIds.length === 0) return 0;
  const completed = chapters.filter(c => exam.chapterIds.includes(c.id) && c.completed).length;
  return Math.round((completed / exam.chapterIds.length) * 100);
}

function calculateSubjectProgress(tag, exams, chapters) {
  const tagExams = exams.filter(e => e.tag === tag);
  if (tagExams.length === 0) return 0;
  const totalChapters = new Set();
  tagExams.forEach(exam => {
    exam.chapterIds.forEach(id => totalChapters.add(id));
  });
  const completedChapters = Array.from(totalChapters).filter(id => {
    return chapters.find(c => c.id === id && c.completed);
  }).length;
  return Math.round((completedChapters / totalChapters.size) * 100);
}

function calculateOverallProgress(exams, chapters) {
  if (exams.length === 0) return 0;
  let totalProgress = 0;
  exams.forEach(exam => {
    totalProgress += calculateExamProgress(exam, chapters);
  });
  return Math.round(totalProgress / exams.length);
}

function calculateReadinessScore(exam, chapters) {
  const daysUntil = getDaysUntil(exam.date);
  const completionPercent = calculateExamProgress(exam, chapters);
  
  let expectedDays = 0;
  if (exam.chapterIds && exam.chapterIds.length > 0) {
    expectedDays = exam.chapterIds.length * 2;
  }
  
  const timeBufferScore = expectedDays > 0 ? Math.min((daysUntil / expectedDays) * 100, 100) : 0;
  
  return Math.round((completionPercent * 0.7) + (timeBufferScore * 0.3));
}

function calculateChapterPriority(chapter, exams, chapters) {
  if (!chapter.examIds || chapter.examIds.length === 0) return 0;
  
  const nearestExam = exams
    .filter(e => chapter.examIds.includes(e.id))
    .sort((a, b) => new Date(a.date) - new Date(b.date))[0];
  
  if (!nearestExam) return 0;
  
  const daysUntil = getDaysUntil(nearestExam.date);
  const examUrgency = 100 / (daysUntil + 1);
  const chapterFrequency = (chapter.examIds.length / exams.length) * 100;
  
  return (examUrgency * 0.6) + (chapterFrequency * 0.4);
}

function getTopRecommendations(exams, chapters, limit = 10) {
  const incomplete = chapters.filter(c => !c.completed);
  const priorities = incomplete.map(ch => ({
    chapter: ch,
    priority: calculateChapterPriority(ch, exams, chapters)
  }));
  
  return priorities
    .sort((a, b) => b.priority - a.priority)
    .slice(0, limit)
    .map(p => p.chapter);
}

function calculateStudyStreak(stats) {
  if (!stats.lastStudyDate) return 0;
  const lastDate = new Date(stats.lastStudyDate);
  const today = new Date();
  lastDate.setHours(0, 0, 0, 0);
  today.setHours(0, 0, 0, 0);
  const daysDiff = (today - lastDate) / (1000 * 60 * 60 * 24);
  return daysDiff <= 1 ? (stats.studyStreak || 0) : 0;
}

function calculateOverallReadiness(exams, chapters) {
  if (exams.length === 0) return 0;
  let totalReadiness = 0;
  exams.forEach(exam => {
    totalReadiness += calculateReadinessScore(exam, chapters);
  });
  return Math.round(totalReadiness / exams.length);
}

function getUrgencyLevel(daysUntil) {
  if (daysUntil < 7) return 'High';
  if (daysUntil < 14) return 'Medium';
  return 'Low';
}

function generateICS(exams) {
  const events = [];
  
  exams.forEach(exam => {
    const eventDate = new Date(exam.date);
    const dtstart = formatICSDate(eventDate);
    const dtend = new Date(eventDate.getTime() + 2 * 60 * 60 * 1000);
    const dtend_str = formatICSDate(dtend);
    
    events.push(`BEGIN:VEVENT
UID:exam-${exam.id}@soulexa m.local
DTSTAMP:${formatICSDate(new Date())}
DTSTART:${dtstart}
DTEND:${dtend_str}
SUMMARY:${exam.subject} Exam (${exam.tag})
DESCRIPTION:Board exam for ${exam.subject}
BEGIN:VALARM
TRIGGER:-P7D
ACTION:DISPLAY
DESCRIPTION:Exam in 7 days
END:VALARM
BEGIN:VALARM
TRIGGER:-PT1H
ACTION:DISPLAY
DESCRIPTION:Exam in 1 hour
END:VALARM
END:VEVENT`);

    if (exam.importantDates?.practical) {
      events.push(formatICSEvent(exam.importantDates.practical, `${exam.subject} - Practical`, exam.id + '-practical'));
    }
    if (exam.importantDates?.admitCard) {
      events.push(formatICSEvent(exam.importantDates.admitCard, `${exam.subject} - Admit Card`, exam.id + '-admit'));
    }
    if (exam.importantDates?.preBoard) {
      events.push(formatICSEvent(exam.importantDates.preBoard, `${exam.subject} - Pre-Board`, exam.id + '-preboard'));
    }
    if (exam.importantDates?.result) {
      events.push(formatICSEvent(exam.importantDates.result, `${exam.subject} - Result`, exam.id + '-result'));
    }
  });
  
  return `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//Soul Exam//Soul Exam Calendar//EN
CALSCALE:GREGORIAN
METHOD:PUBLISH
${events.join('\n')}
END:VCALENDAR`;
}

function formatICSDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const seconds = String(date.getSeconds()).padStart(2, '0');
  return `${year}${month}${day}T${hours}${minutes}${seconds}Z`;
}

function formatICSEvent(date, summary, uid) {
  const eventDate = new Date(date);
  const dtstart = formatICSDate(eventDate);
  const dtend = new Date(eventDate.getTime() + 1 * 60 * 60 * 1000);
  const dtend_str = formatICSDate(dtend);
  
  return `BEGIN:VEVENT
UID:${uid}@soulexa m.local
DTSTAMP:${formatICSDate(new Date())}
DTSTART:${dtstart}
DTEND:${dtend_str}
SUMMARY:${summary}
END:VEVENT`;
}

function downloadICS(exams) {
  const icsContent = generateICS(exams);
  const blob = new Blob([icsContent], { type: 'text/calendar' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'soul-exam-' + new Date().toISOString().split('T')[0] + '.ics';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
