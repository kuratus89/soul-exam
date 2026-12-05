function detectExamClustering(exams) {
  const warnings = [];
  exams.forEach((exam, i) => {
    exams.forEach((other, j) => {
      if (i < j) {
        const daysDiff = Math.abs(getDaysUntil(exam.date) - getDaysUntil(other.date));
        if (daysDiff <= 3 && daysDiff > 0) {
          warnings.push({
            id: generateUUID(),
            type: 'clustering',
            severity: 'high',
            message: exam.subject + ' and ' + other.subject + ' are only ' + daysDiff + ' day(s) apart',
            examIds: [exam.id, other.id]
          });
        }
      }
    });
  });
  return warnings;
}

function detectBehindSchedule(exams, chapters) {
  const warnings = [];
  exams.forEach(exam => {
    const readiness = calculateReadinessScore(exam, chapters);
    const daysUntil = getDaysUntil(exam.date);
    
    if (readiness < 50 && daysUntil < 14 && daysUntil > 0) {
      warnings.push({
        id: generateUUID(),
        type: 'behind_schedule',
        severity: 'high',
        message: exam.subject + ' is behind schedule (readiness: ' + readiness + '%)',
        examIds: [exam.id]
      });
    } else if (readiness < 70 && daysUntil < 7 && daysUntil > 0) {
      warnings.push({
        id: generateUUID(),
        type: 'behind_schedule',
        severity: 'medium',
        message: exam.subject + ' needs attention (readiness: ' + readiness + '%)',
        examIds: [exam.id]
      });
    }
  });
  return warnings;
}

function detectSlowPace(chapters, stats, exams) {
  const warnings = [];
  
  if (!stats.lastStudyDate || chapters.length === 0) return warnings;
  
  const daysActive = (Date.now() - stats.lastStudyDate) / (1000 * 60 * 60 * 24);
  if (daysActive <= 1) return warnings;
  
  const completedRecently = chapters.filter(c => {
    if (!c.completedAt) return false;
    const daysSinceComplete = (Date.now() - c.completedAt) / (1000 * 60 * 60 * 24);
    return daysSinceComplete <= 7;
  }).length;
  
  const nearestExam = exams.length > 0 ? exams.reduce((nearest, exam) => {
    const daysUntilExam = getDaysUntil(exam.date);
    const nearestDays = getDaysUntil(nearest.date);
    return daysUntilExam < nearestDays ? exam : nearest;
  }) : null;
  
  if (nearestExam) {
    const daysUntilExam = getDaysUntil(nearestExam.date);
    const requiredChaptersPerDay = nearestExam.chapterIds ? (nearestExam.chapterIds.length / daysUntilExam) : 0;
    const currentPace = completedRecently / 7;
    
    if (currentPace < requiredChaptersPerDay && daysUntilExam < 14) {
      warnings.push({
        id: generateUUID(),
        type: 'slow_pace',
        severity: 'medium',
        message: 'Pace is slower than required. Need ' + Math.ceil(requiredChaptersPerDay) + ' chapters/day',
        examIds: [nearestExam.id]
      });
    }
  }
  
  return warnings;
}

function generateAllWarnings(exams, chapters, stats) {
  const warnings = [];
  warnings.push(...detectExamClustering(exams));
  warnings.push(...detectBehindSchedule(exams, chapters));
  warnings.push(...detectSlowPace(chapters, stats, exams));
  return warnings;
}
