let currentRoute = '#/';

function navigate(route) {
  window.location.hash = route;
}

function getCurrentRoute() {
  return window.location.hash || '#/';
}

function renderPage(pageName, params = {}) {
  const app = document.getElementById('app');
  clearCountdowns();
  
  switch(pageName) {
    case 'dashboard': return renderDashboard();
    case 'exams': return renderExams();
    case 'exams-detail': return renderExamDetail(params.id);
    case 'chapters': return renderChapters();
    case 'chapters-detail': return renderChapterDetail(params.id);
    case 'today': return renderToday();
    case 'analytics': return renderAnalytics();
    case 'dates': return renderDates();
    case 'settings': return renderSettings();
    default: return renderDashboard();
  }
}

function renderDashboard() {
  const data = loadData();
  const exams = data.exams;
  const chapters = data.chapters;
  
  if (exams.length === 0) {
    return document.getElementById('app').innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">📚</div>
        <h2 class="text-2xl font-bold mb-4">Welcome to Soul Exam</h2>
        <p class="empty-state-text">Start by adding your first exam to track your board exam preparation</p>
        <button class="btn btn-primary" onclick="showAddExamModal()">Add Your First Exam</button>
      </div>
    `;
  }
  
  const nextExam = exams.length > 0 
    ? exams.reduce((nearest, exam) => {
        const daysUntil = getDaysUntil(exam.date);
        const nearestDays = getDaysUntil(nearest.date);
        return daysUntil > 0 && (nearestDays <= 0 || daysUntil < nearestDays) ? exam : nearest;
      })
    : null;
  
  const stats = data.stats;
  const warnings = generateAllWarnings(exams, chapters, stats);
  
  const recommendations = getTopRecommendations(exams, chapters, 3);
  const overallProgress = calculateOverallProgress(exams, chapters);
  
  let html = '<div class="container mx-auto">';
  
  if (warnings.length > 0) {
    html += '<div style="margin-bottom: 20px;">';
    warnings.slice(0, 3).forEach(w => {
      const className = w.severity === 'high' ? 'alert-danger' : w.severity === 'medium' ? 'alert-warning' : 'alert-success';
      html += `<div class="alert ${className}">
        <strong>${w.type.replace(/_/g, ' ').toUpperCase()}:</strong> ${w.message}
      </div>`;
    });
    html += '</div>';
  }
  
  if (nextExam) {
    const days = getDaysUntil(nextExam.date);
    html += `<div class="card" style="text-align: center; margin-bottom: 30px;">
      <h2 style="font-size: 20px; margin-bottom: 10px;">Next Exam</h2>
      <p style="font-size: 18px; color: var(--accent); font-weight: 600; margin-bottom: 10px;">${nextExam.subject} (${nextExam.tag})</p>
      <div class="countdown-timer" data-countdown="${nextExam.date}"></div>
      <div style="color: var(--text-muted); font-size: 14px;">${formatDate(nextExam.date)}</div>
    </div>`;
  }
  
  html += `<div class="grid grid-3" style="margin-bottom: 30px;">
    <div class="stat-card">
      <div class="stat-label">Total Exams</div>
      <div class="stat-value">${exams.length}</div>
    </div>
    <div class="stat-card">
      <div class="stat-label">Progress</div>
      <div class="stat-value">${overallProgress}%</div>
    </div>
    <div class="stat-card">
      <div class="stat-label">Study Streak</div>
      <div class="stat-value">${calculateStudyStreak(stats)} Days</div>
    </div>
  </div>`;
  
  html += '<h3 style="font-size: 18px; font-weight: 600; margin: 20px 0;">Recommended for Today</h3>';
  
  if (recommendations.length > 0) {
    html += '<div class="grid grid-2">';
    recommendations.forEach(ch => {
      const freq = ch.examIds ? ch.examIds.length : 0;
      const nearestExam = exams.filter(e => ch.examIds.includes(e.id))
        .sort((a, b) => new Date(a.date) - new Date(b.date))[0];
      const daysUntil = nearestExam ? getDaysUntil(nearestExam.date) : 0;
      
      html += `<div class="card">
        <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 10px;">
          <div style="flex: 1;">
            <p style="font-weight: 600;">${ch.name}</p>
            ${nearestExam ? `<p style="font-size: 12px; color: var(--text-muted); margin-top: 4px;">${nearestExam.subject} - ${daysUntil} days</p>` : ''}
          </div>
          <span class="frequency-badge">In ${freq} exams</span>
        </div>
        <button class="btn btn-sm btn-primary" style="width: 100%; margin-top: 10px;" onclick="toggleChapterComplete('${ch.id}'); renderPage('dashboard');">Mark Done</button>
      </div>`;
    });
    html += '</div>';
  }
  
  html += '</div>';
  document.getElementById('app').innerHTML = html;
  startCountdowns();
}

function renderExams() {
  const data = loadData();
  const exams = data.exams;
  const chapters = data.chapters;
  
  const grouped = groupBy(exams, 'tag');
  
  let html = '<div class="container mx-auto">';
  html += '<div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">';
  html += '<h2 style="font-size: 24px; font-weight: 700;">Your Exams</h2>';
  html += '<button class="btn btn-primary" onclick="showAddExamModal()">Add Exam</button>';
  html += '</div>';
  
  if (exams.length === 0) {
    html += `<div class="empty-state">
      <div class="empty-state-icon">Test Icon</div>
      <p class="empty-state-text">No exams added yet</p>
      <button class="btn btn-primary" onclick="showAddExamModal()">Add Your First Exam</button>
    </div>`;
  } else {
    Object.keys(grouped).forEach(tag => {
      html += `<h3 style="font-size: 18px; font-weight: 600; margin: 20px 0 15px 0;">${tag}</h3>`;
      html += '<div class="grid grid-2">';
      
      grouped[tag].forEach(exam => {
        const progress = calculateExamProgress(exam, chapters);
        const daysUntil = getDaysUntil(exam.date);
        
        html += `<div class="card" style="cursor: pointer;" onclick="navigate('#/exams/${exam.id}')">
          <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
            <div>
              <p style="font-weight: 600; font-size: 16px;">${exam.subject}</p>
              <p style="font-size: 12px; color: var(--text-muted);">${formatDate(exam.date)}</p>
            </div>
            <span class="badge badge-primary">${daysUntil} days</span>
          </div>
          <div style="margin: 15px 0;">
            <div style="display: flex; justify-content: space-between; margin-bottom: 5px;">
              <span style="font-size: 12px;">Progress</span>
              <span style="font-size: 12px; font-weight: 600;">${progress}%</span>
            </div>
            <div class="progress-bar">
              <div class="progress-fill" style="width: ${progress}%;"></div>
            </div>
          </div>
          <p style="font-size: 12px; color: var(--text-muted);">${exam.chapterIds ? exam.chapterIds.length : 0} chapters</p>
        </div>`;
      });
      
      html += '</div>';
    });
  }
  
  html += '</div>';
  document.getElementById('app').innerHTML = html;
}

function renderExamDetail(examId) {
  const data = loadData();
  const exam = data.exams.find(e => e.id === examId);
  const chapters = data.chapters;
  
  if (!exam) {
    return document.getElementById('app').innerHTML = '<p>Exam not found</p>';
  }
  
  const examChapters = chapters.filter(c => exam.chapterIds.includes(c.id));
  const readiness = calculateReadinessScore(exam, chapters);
  
  let html = '<div class="container mx-auto">';
  html += `<button class="btn btn-secondary btn-sm" style="margin-bottom: 20px;" onclick="navigate('#/exams')">Back</button>`;
  
  html += `<div class="card" style="text-align: center; margin-bottom: 20px;">
    <p style="font-size: 14px; color: var(--text-muted);">${exam.tag}</p>
    <h2 style="font-size: 28px; font-weight: 700; margin: 10px 0;">${exam.subject}</h2>
    <div class="countdown-timer" data-countdown="${exam.date}"></div>
    <p style="color: var(--text-muted);">${formatDateTime(exam.date)}</p>
    <div style="margin-top: 15px;">
      <span class="badge badge-primary">Readiness: ${readiness}%</span>
    </div>
  </div>`;
  
  if (exam.importantDates && (exam.importantDates.practical || exam.importantDates.admitCard || exam.importantDates.preBoard || exam.importantDates.result)) {
    html += '<h3 style="font-size: 18px; font-weight: 600; margin: 20px 0;">Important Dates</h3>';
    html += '<div class="timeline">';
    
    const dates = [];
    if (exam.importantDates.admitCard) dates.push({date: exam.importantDates.admitCard, label: 'Admit Card', icon: 'fa-id-card'});
    if (exam.importantDates.practical) dates.push({date: exam.importantDates.practical, label: 'Practical', icon: 'fa-flask'});
    if (exam.importantDates.preBoard) dates.push({date: exam.importantDates.preBoard, label: 'Pre-Board', icon: 'fa-clipboard'});
    dates.push({date: exam.date, label: 'Exam', icon: 'fa-book'});
    if (exam.importantDates.result) dates.push({date: exam.importantDates.result, label: 'Result', icon: 'fa-certificate'});
    
    dates.sort((a, b) => new Date(a.date) - new Date(b.date)).forEach(d => {
      const daysUntil = getDaysUntil(d.date);
      html += `<div class="timeline-item">
        <p style="font-weight: 600;">${d.label}</p>
        <p style="font-size: 12px; color: var(--text-muted);">${formatDate(d.date)} - ${daysUntil} days</p>
      </div>`;
    });
    
    html += '</div>';
  }
  
  html += '<h3 style="font-size: 18px; font-weight: 600; margin: 20px 0;">Chapters (' + examChapters.length + ')</h3>';
  
  html += '<div style="margin-bottom: 20px;">';
  html += '<div style="display: flex; justify-content: space-between; margin-bottom: 10px;">';
  html += '<span>Progress: ' + calculateExamProgress(exam, chapters) + '%</span>';
  html += '</div>';
  html += '<div class="progress-bar"><div class="progress-fill" style="width: ' + calculateExamProgress(exam, chapters) + '%;"></div></div>';
  html += '</div>';
  
  if (examChapters.length > 0) {
    html += '<div style="display: flex; flex-direction: column; gap: 10px; margin-bottom: 20px;">';
    examChapters.forEach(ch => {
      html += `<div class="checkbox-container" style="padding: 10px; background: var(--surface-2); border-radius: 6px; cursor: pointer;">
        <input type="checkbox" ${ch.completed ? 'checked' : ''} onchange="toggleChapterComplete('${ch.id}'); renderExamDetail('${examId}');">
        <label style="cursor: pointer; flex: 1; margin: 0;">${ch.name}</label>
        <button class="btn btn-sm btn-secondary" onclick="navigate('#/chapters/${ch.id}'); event.stopPropagation();">View</button>
      </div>`;
    });
    html += '</div>';
  } else {
    html += '<p class="empty-state-text">No chapters added yet</p>';
  }
  
  html += '<button class="btn btn-primary" onclick="showAddChapterModal(\'' + examId + '\')">Add Chapter</button>';
  html += ' ';
  html += '<button class="btn btn-secondary" onclick="downloadICS([{...window.soulExamCurrentExam}])" id="exportBtn">Export to Calendar</button>';
  
  html += '</div>';
  document.getElementById('app').innerHTML = html;
  window.soulExamCurrentExam = exam;
  startCountdowns();
}

function renderChapters() {
  const data = loadData();
  const exams = data.exams;
  const chapters = data.chapters;
  
  let filterVal = 'all';
  let sortVal = 'frequency';
  
  const renderChaptersList = () => {
    let filtered = chapters;
    
    if (filterVal === 'completed') {
      filtered = chapters.filter(c => c.completed);
    } else if (filterVal === 'incomplete') {
      filtered = chapters.filter(c => !c.completed);
    }
    
    if (sortVal === 'frequency') {
      filtered = filtered.sort((a, b) => (b.examIds?.length || 0) - (a.examIds?.length || 0));
    } else if (sortVal === 'urgency') {
      filtered = filtered.sort((a, b) => {
        const nearestA = exams.filter(e => a.examIds?.includes(e.id) || false)
          .sort((x, y) => new Date(x.date) - new Date(y.date))[0];
        const nearestB = exams.filter(e => b.examIds?.includes(e.id) || false)
          .sort((x, y) => new Date(x.date) - new Date(y.date))[0];
        const daysA = nearestA ? getDaysUntil(nearestA.date) : Infinity;
        const daysB = nearestB ? getDaysUntil(nearestB.date) : Infinity;
        return daysA - daysB;
      });
    } else if (sortVal === 'name') {
      filtered = filtered.sort((a, b) => a.name.localeCompare(b.name));
    }
    
    return filtered;
  };
  
  let html = '<div class="container mx-auto">';
  html += '<div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">';
  html += '<h2 style="font-size: 24px; font-weight: 700;">All Chapters</h2>';
  html += '<button class="btn btn-primary" onclick="showAddChapterModal()">Add Chapter</button>';
  html += '</div>';
  
  html += '<div style="display: flex; gap: 10px; margin-bottom: 20px; flex-wrap: wrap;">';
  html += '<select id="filterSelect" style="padding: 8px; border-radius: 6px; border: 1px solid var(--border); background: var(--surface); color: var(--text);">';
  html += '<option value="all">All Chapters</option>';
  html += '<option value="completed">Completed</option>';
  html += '<option value="incomplete">Incomplete</option>';
  html += '</select>';
  
  html += '<select id="sortSelect" style="padding: 8px; border-radius: 6px; border: 1px solid var(--border); background: var(--surface); color: var(--text);">';
  html += '<option value="frequency">Frequency (High to Low)</option>';
  html += '<option value="urgency">Urgency (Nearest First)</option>';
  html += '<option value="name">Name (A-Z)</option>';
  html += '</select>';
  html += '</div>';
  
  const filtered = renderChaptersList();
  
  if (filtered.length > 0) {
    html += '<div class="grid grid-2">';
    filtered.forEach(ch => {
      const freq = ch.examIds ? ch.examIds.length : 0;
      const nearestExam = exams.filter(e => ch.examIds?.includes(e.id) || false)
        .sort((a, b) => new Date(a.date) - new Date(b.date))[0];
      const daysUntil = nearestExam ? getDaysUntil(nearestExam.date) : 'N/A';
      
      html += `<div class="card" style="opacity: ${ch.completed ? 0.6 : 1};">
        <div style="display: flex; gap: 10px; margin-bottom: 10px;">
          <input type="checkbox" ${ch.completed ? 'checked' : ''} onchange="toggleChapterComplete('${ch.id}'); renderChapters();">
          <div style="flex: 1;">
            <p style="font-weight: 600; ${ch.completed ? 'text-decoration: line-through;' : ''}">${ch.name}</p>
            <p style="font-size: 12px; color: var(--text-muted);">In ${freq} exam(s)</p>
          </div>
        </div>
        <div style="display: flex; gap: 10px; margin-top: 10px;">
          <button class="btn btn-sm btn-secondary" style="flex: 1;" onclick="navigate('#/chapters/${ch.id}')">View</button>
        </div>
      </div>`;
    });
    html += '</div>';
  } else {
    html += '<div class="empty-state"><p class="empty-state-text">No chapters found</p></div>';
  }
  
  html += '</div>';
  document.getElementById('app').innerHTML = html;
  
  document.getElementById('filterSelect').addEventListener('change', (e) => {
    filterVal = e.target.value;
    renderChapters();
  });
  
  document.getElementById('sortSelect').addEventListener('change', (e) => {
    sortVal = e.target.value;
    renderChapters();
  });
}

function renderChapterDetail(chapterId) {
  const data = loadData();
  const chapter = data.chapters.find(c => c.id === chapterId);
  const exams = data.exams;
  
  if (!chapter) {
    return document.getElementById('app').innerHTML = '<p>Chapter not found</p>';
  }
  
  const relatedExams = exams.filter(e => chapter.examIds.includes(e.id));
  const nearestExam = relatedExams.sort((a, b) => new Date(a.date) - new Date(b.date))[0];
  const daysToNearest = nearestExam ? getDaysUntil(nearestExam.date) : 0;
  const urgency = getUrgencyLevel(daysToNearest);
  
  let html = '<div class="container mx-auto">';
  html += `<button class="btn btn-secondary btn-sm" style="margin-bottom: 20px;" onclick="history.back()">Back</button>`;
  
  html += `<div class="card" style="margin-bottom: 20px;">
    <div style="display: flex; justify-content: space-between; align-items: start;">
      <div style="flex: 1;">
        <h2 style="font-size: 24px; font-weight: 700; margin-bottom: 10px;">${chapter.name}</h2>
        <div style="display: flex; gap: 10px; margin-bottom: 15px;">
          <span class="badge ${chapter.completed ? 'badge-success' : 'badge-warning'}">${chapter.completed ? 'Completed' : 'Pending'}</span>
          <span class="badge badge-primary">In ${chapter.examIds.length} exam(s)</span>
          <span class="urgency-${urgency.toLowerCase()}">${urgency} Priority</span>
        </div>
      </div>
      <div class="checkbox-container">
        <input type="checkbox" ${chapter.completed ? 'checked' : ''} onchange="toggleChapterComplete('${chapterId}'); renderChapterDetail('${chapterId}');">
        <label style="cursor: pointer; margin: 0;">Mark Done</label>
      </div>
    </div>
  </div>`;
  
  html += '<h3 style="font-size: 18px; font-weight: 600; margin: 20px 0;">Related Exams</h3>';
  
  if (relatedExams.length > 0) {
    html += '<div class="grid grid-2">';
    relatedExams.forEach(exam => {
      const daysUntil = getDaysUntil(exam.date);
      html += `<div class="card" style="cursor: pointer;" onclick="navigate('#/exams/${exam.id}')">
        <p style="font-weight: 600;">${exam.subject}</p>
        <p style="font-size: 12px; color: var(--text-muted);">${exam.tag}</p>
        <p style="font-size: 12px; color: var(--text-muted); margin-top: 10px;">Date: ${formatDate(exam.date)}</p>
        <p style="font-size: 12px; color: var(--accent); font-weight: 600;">Days remaining: ${daysUntil}</p>
      </div>`;
    });
    html += '</div>';
  }
  
  html += '</div>';
  document.getElementById('app').innerHTML = html;
}

function renderToday() {
  const data = loadData();
  const exams = data.exams;
  const chapters = data.chapters;
  
  const recommendations = getTopRecommendations(exams, chapters, 10);
  const greeting = getGreeting();
  
  let html = '<div class="container mx-auto">';
  html += `<h2 style="font-size: 28px; font-weight: 700; margin-bottom: 10px;">${greeting}</h2>`;
  html += '<h3 style="font-size: 20px; color: var(--text-muted); margin-bottom: 20px;">What to study today</h3>';
  
  if (recommendations.length === 0) {
    html += `<div class="empty-state">
      <p class="empty-state-text">All caught up! Great work - no pending chapters</p>
    </div>`;
  } else {
    html += '<div class="grid grid-2">';
    
    recommendations.forEach((ch, index) => {
      const nearestExam = exams.filter(e => ch.examIds.includes(e.id))
        .sort((a, b) => new Date(a.date) - new Date(b.date))[0];
      const daysUntil = nearestExam ? getDaysUntil(nearestExam.date) : 0;
      const priority = calculateChapterPriority(ch, exams, chapters);
      let priorityLabel = 'Standard';
      if (priority > 70) priorityLabel = 'Urgent';
      else if (priority > 40) priorityLabel = 'Important';
      
      html += `<div class="card">
        <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
          <div>
            <p style="font-weight: 600; font-size: 16px;">${ch.name}</p>
            ${nearestExam ? `<p style="font-size: 12px; color: var(--text-muted);">${nearestExam.subject} - ${daysUntil} days</p>` : ''}
          </div>
          <span class="badge badge-primary">${priorityLabel}</span>
        </div>
        <div style="margin: 15px 0;">
          <span class="frequency-badge">In ${ch.examIds.length} exam(s)</span>
        </div>
        <div style="display: flex; gap: 10px; margin-top: 10px;">
          <button class="btn btn-sm btn-primary" style="flex: 1;" onclick="toggleChapterComplete('${ch.id}'); renderToday();">Mark Done</button>
          <button class="btn btn-sm btn-secondary" onclick="navigate('#/chapters/${ch.id}')">View</button>
        </div>
      </div>`;
    });
    
    html += '</div>';
  }
  
  html += '</div>';
  document.getElementById('app').innerHTML = html;
  startCountdowns();
}

function renderAnalytics() {
  const data = loadData();
  const exams = data.exams;
  const chapters = data.chapters;
  const stats = data.stats;
  
  const overallReadiness = calculateOverallReadiness(exams, chapters);
  const streak = calculateStudyStreak(stats);
  
  let html = '<div class="container mx-auto">';
  html += '<h2 style="font-size: 24px; font-weight: 700; margin-bottom: 20px;">Your Progress</h2>';
  
  html += '<div class="grid grid-3" style="margin-bottom: 30px;">';
  html += `<div class="stat-card">
    <div class="stat-label">Overall Readiness</div>
    <div class="stat-value">${overallReadiness}%</div>
  </div>`;
  html += `<div class="stat-card">
    <div class="stat-label">Study Streak</div>
    <div class="stat-value">${streak} Days</div>
  </div>`;
  html += `<div class="stat-card">
    <div class="stat-label">Chapters Done</div>
    <div class="stat-value">${stats.totalChaptersCompleted || 0}</div>
  </div>`;
  html += '</div>';
  
  html += '<h3 style="font-size: 18px; font-weight: 600; margin: 20px 0;">Readiness by Subject</h3>';
  html += '<div style="background: var(--surface); padding: 20px; border-radius: 8px; margin-bottom: 30px;">';
  html += '<canvas id="readinessChart" width="400" height="300"></canvas>';
  html += '</div>';
  
  html += '<h3 style="font-size: 18px; font-weight: 600; margin: 20px 0;">Progress by Exam</h3>';
  html += '<div style="background: var(--surface); padding: 20px; border-radius: 8px; margin-bottom: 30px;">';
  html += '<canvas id="progressChart" width="400" height="300"></canvas>';
  html += '</div>';
  
  html += '<h3 style="font-size: 18px; font-weight: 600; margin: 20px 0;">Most Frequent Chapters</h3>';
  html += '<div style="background: var(--surface); padding: 20px; border-radius: 8px; margin-bottom: 30px;">';
  html += '<canvas id="frequencyChart" width="400" height="300"></canvas>';
  html += '</div>';
  
  html += '<h3 style="font-size: 18px; font-weight: 600; margin: 20px 0;">Completion Velocity</h3>';
  html += '<div style="background: var(--surface); padding: 20px; border-radius: 8px;">';
  html += '<canvas id="velocityChart" width="400" height="300"></canvas>';
  html += '</div>';
  
  html += '</div>';
  document.getElementById('app').innerHTML = html;
  
  setTimeout(() => {
    if (exams.length > 0) {
      createReadinessChart(exams, chapters);
      createProgressChart(exams, chapters);
    }
    createFrequencyChart(exams, chapters);
    createVelocityChart();
  }, 100);
}

function renderDates() {
  const data = loadData();
  const exams = data.exams;
  
  const allDates = aggregateImportantDates(exams);
  
  let html = '<div class="container mx-auto">';
  html += '<h2 style="font-size: 24px; font-weight: 700; margin-bottom: 20px;">Important Dates</h2>';
  
  if (allDates.length === 0) {
    html += '<div class="empty-state"><p class="empty-state-text">No important dates</p></div>';
  } else {
    html += '<div class="timeline">';
    
    allDates.forEach(d => {
      const daysUntil = getDaysUntil(d.date);
      const typeLabel = {
        'exam': 'Exam',
        'practical': 'Practical',
        'admitCard': 'Admit Card',
        'preBoard': 'Pre-Board',
        'result': 'Result'
      }[d.type] || d.type;
      
      html += `<div class="timeline-item">
        <div style="display: flex; justify-content: space-between; margin-bottom: 5px;">
          <div>
            <p style="font-weight: 600;">${typeLabel}: ${d.examName}</p>
            <p style="font-size: 12px; color: var(--text-muted);">${formatDate(d.date)}</p>
          </div>
          <span class="badge badge-primary">${daysUntil} days</span>
        </div>
      </div>`;
    });
    
    html += '</div>';
  }
  
  html += '</div>';
  document.getElementById('app').innerHTML = html;
}

function renderSettings() {
  const data = loadData();
  const settings = data.settings;
  
  let html = '<div class="container mx-auto">';
  html += '<h2 style="font-size: 24px; font-weight: 700; margin-bottom: 20px;">Settings</h2>';
  
  html += '<div class="card" style="margin-bottom: 20px;">';
  html += '<h3 style="font-size: 16px; font-weight: 600; margin-bottom: 15px;">Theme</h3>';
  html += `<div style="display: flex; gap: 10px;">
    <button class="btn btn-secondary" onclick="setTheme('light'); renderSettings()">Light</button>
    <button class="btn btn-secondary" onclick="setTheme('dark'); renderSettings()">Dark</button>
  </div>`;
  html += '</div>';
  
  html += '<div class="card" style="margin-bottom: 20px;">';
  html += '<h3 style="font-size: 16px; font-weight: 600; margin-bottom: 15px;">Data Management</h3>';
  html += `<button class="btn btn-secondary" style="display: block; width: 100%; margin-bottom: 10px;" onclick="exportToJSON()">Export Data as JSON</button>`;
  html += `<button class="btn btn-secondary" style="display: block; width: 100%; margin-bottom: 10px;" onclick="document.getElementById('importFile').click()">Import Data from JSON</button>`;
  html += `<input type="file" id="importFile" accept=".json" style="display: none;" onchange="handleFileImport(event)">`;
  html += `<button class="btn btn-secondary" style="display: block; width: 100%; margin-bottom: 10px;" onclick="downloadICS(loadData().exams)">Export to Calendar (.ics)</button>`;
  html += '</div>';
  
  html += '<div class="card" style="margin-bottom: 20px;">';
  html += '<h3 style="font-size: 16px; font-weight: 600; margin-bottom: 15px; color: var(--danger);">Danger Zone</h3>';
  html += `<button class="btn btn-secondary" style="display: block; width: 100%; border-color: var(--danger); color: var(--danger); background: rgba(180, 35, 24, 0.1);" onclick="if(confirm('Are you sure? This cannot be undone.')) { clearAllData(); alert('All data cleared'); renderSettings(); }">Clear All Data</button>`;
  html += '</div>';
  
  html += '<div class="card">';
  html += '<h3 style="font-size: 16px; font-weight: 600; margin-bottom: 10px;">About</h3>';
  html += '<p style="font-size: 12px; color: var(--text-muted);">Soul Exam v1.0 - Board Exam Preparation Platform</p>';
  html += '<p style="font-size: 12px; color: var(--text-muted);">Data stored locally in your browser using localStorage</p>';
  html += '<p style="font-size: 12px; color: var(--text-muted);">Made for board exam students</p>';
  html += '</div>';
  
  html += '</div>';
  document.getElementById('app').innerHTML = html;
}

function showAddExamModal() {
  let html = `<div class="form-group">
    <label>Tag (e.g., CBSE Class 10)</label>
    <input type="text" id="examTag" placeholder="CBSE Class 10" required>
  </div>
  <div class="form-group">
    <label>Subject</label>
    <input type="text" id="examSubject" placeholder="Mathematics" required>
  </div>
  <div class="form-group">
    <label>Exam Date</label>
    <input type="date" id="examDate" required>
  </div>
  <div class="form-group">
    <label>Exam Time</label>
    <input type="time" id="examTime" required>
  </div>
  <div class="form-group">
    <label>Practical Date (optional)</label>
    <input type="date" id="practicalDate">
  </div>
  <div class="form-group">
    <label>Admit Card Date (optional)</label>
    <input type="date" id="admitCardDate">
  </div>
  <div class="form-group">
    <label>Pre-Board Date (optional)</label>
    <input type="date" id="preboardDate">
  </div>
  <div class="form-group">
    <label>Result Date (optional)</label>
    <input type="date" id="resultDate">
  </div>
  <div style="display: flex; gap: 10px;">
    <button class="btn btn-primary" style="flex: 1;" onclick="saveExam()">Add Exam</button>
    <button class="btn btn-secondary" style="flex: 1;" onclick="closeModal()">Cancel</button>
  </div>`;
  
  showModal('Add Exam', html);
}

function saveExam() {
  const tag = document.getElementById('examTag').value;
  const subject = document.getElementById('examSubject').value;
  const date = document.getElementById('examDate').value;
  const time = document.getElementById('examTime').value;
  
  if (!tag || !subject || !date || !time) {
    alert('Please fill required fields');
    return;
  }
  
  const exam = {
    tag: tag,
    subject: subject,
    date: new Date(date + 'T' + time).toISOString(),
    chapterIds: [],
    importantDates: {
      practical: document.getElementById('practicalDate').value ? new Date(document.getElementById('practicalDate').value).toISOString() : null,
      admitCard: document.getElementById('admitCardDate').value ? new Date(document.getElementById('admitCardDate').value).toISOString() : null,
      preBoard: document.getElementById('preboardDate').value ? new Date(document.getElementById('preboardDate').value).toISOString() : null,
      result: document.getElementById('resultDate').value ? new Date(document.getElementById('resultDate').value).toISOString() : null
    }
  };
  
  addExam(exam);
  closeModal();
  renderExams();
}

function showAddChapterModal(examId = null) {
  let html = `<div class="form-group">
    <label>Chapter Name</label>
    <input type="text" id="chapterName" placeholder="e.g., Real Numbers" required>
  </div>`;
  
  if (!examId) {
    html += `<div class="form-group">
      <label>Add to Exam</label>
      <select id="chapterExamId">
        <option value="">Standalone Chapter</option>`;
    
    loadData().exams.forEach(exam => {
      html += `<option value="${exam.id}">${exam.subject} (${exam.tag})</option>`;
    });
    
    html += `</select>
    </div>`;
  }
  
  html += `<div style="display: flex; gap: 10px;">
    <button class="btn btn-primary" style="flex: 1;" onclick="saveChapter('${examId || ''}')">Add Chapter</button>
    <button class="btn btn-secondary" style="flex: 1;" onclick="closeModal()">Cancel</button>
  </div>`;
  
  showModal('Add Chapter', html);
}

function saveChapter(examId) {
  const name = document.getElementById('chapterName').value;
  if (!name) {
    alert('Please enter chapter name');
    return;
  }
  
  if (examId) {
    addChapterToExam(examId, { name: name, examIds: [examId] });
    closeModal();
    renderExamDetail(examId);
  } else {
    const selectedExamId = document.getElementById('chapterExamId')?.value;
    const chapter = addChapter({
      name: name,
      examIds: selectedExamId ? [selectedExamId] : []
    });
    
    if (selectedExamId) {
      const exam = loadData().exams.find(e => e.id === selectedExamId);
      if (exam && !exam.chapterIds.includes(chapter.id)) {
        exam.chapterIds.push(chapter.id);
        updateExam(exam.id, exam);
      }
    }
    
    closeModal();
    renderChapters();
  }
}

function showModal(title, content) {
  const modal = document.createElement('div');
  modal.className = 'modal active';
  modal.innerHTML = `<div class="modal-content">
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
      <h2 style="font-size: 18px; font-weight: 700;">${title}</h2>
      <button class="btn" onclick="this.closest('.modal').remove()" style="background: none; border: none; cursor: pointer; font-size: 20px;">x</button>
    </div>
    <div>${content}</div>
  </div>`;
  document.body.appendChild(modal);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) modal.remove();
  });
}

function closeModal() {
  const modal = document.querySelector('.modal.active');
  if (modal) modal.remove();
}

function setTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  updateSettings({ theme: theme });
}

function handleFileImport(event) {
  const file = event.target.files[0];
  if (!file) return;
  
  importFromJSON(file).then(() => {
    alert('Data imported successfully');
    renderDashboard();
  }).catch(err => {
    alert('Error importing data: ' + err.message);
  });
}

function handleRouteChange() {
  const route = getCurrentRoute();
  
  document.querySelectorAll('.nav-link').forEach(link => {
    link.classList.remove('active');
    if (link.href.includes(route.substring(1))) {
      link.classList.add('active');
    }
  });
  
  if (route === '#/') {
    renderPage('dashboard');
  } else if (route === '#/exams') {
    renderPage('exams');
  } else if (route.startsWith('#/exams/')) {
    const id = route.split('/')[2];
    renderPage('exams-detail', { id });
  } else if (route === '#/chapters') {
    renderPage('chapters');
  } else if (route.startsWith('#/chapters/')) {
    const id = route.split('/')[2];
    renderPage('chapters-detail', { id });
  } else if (route === '#/today') {
    renderPage('today');
  } else if (route === '#/analytics') {
    renderPage('analytics');

function handleFileImport(event) {
  const file = event.target.files[0];
  if (!file) return;
  
  importFromJSON(file).then(() => {
    alert('Data imported successfully');
    renderDashboard();
  }).catch(err => {
    alert('Error importing data: ' + err.message);
  });
}

function handleRouteChange() {
  const route = getCurrentRoute();
  
  document.querySelectorAll('.nav-link').forEach(link => {
    link.classList.remove('active');
    if (link.href.includes(route.substring(1))) {
      link.classList.add('active');
    }
  });
  
  if (route === '#/') {
    renderPage('dashboard');
  } else if (route === '#/exams') {
    renderPage('exams');
  } else if (route.startsWith('#/exams/')) {
    const id = route.split('/')[2];
    renderPage('exams-detail', { id });
  } else if (route === '#/chapters') {
    renderPage('chapters');
  } else if (route.startsWith('#/chapters/')) {
    const id = route.split('/')[2];
    renderPage('chapters-detail', { id });
  } else if (route === '#/today') {
    renderPage('today');
  } else if (route === '#/analytics') {
    renderPage('analytics');
  } else if (route === '#/dates') {
    renderPage('dates');
  } else if (route === '#/settings') {
    renderPage('settings');
  }
}

window.addEventListener('hashchange', handleRouteChange);

function setupTheme() {
  const settings = getSettings();
  if (settings.theme) {
    document.documentElement.setAttribute('data-theme', settings.theme);
  }
}

function setupThemeToggle() {
  document.getElementById('theme-toggle').addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme') || 'light';
    const newTheme = current === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
  });
}

function setupMenuToggle() {
  const menuToggle = document.getElementById('menu-toggle');
  if (menuToggle) {
    menuToggle.addEventListener('click', () => {
      const nav = document.querySelector('nav');
      if (nav) {
        nav.style.display = nav.style.display === 'none' ? 'block' : 'none';
      }
    });
  }
}

function initializeApp() {
  console.log('Initializing Soul Exam...');
  setupTheme();
  setupThemeToggle();
  setupMenuToggle();
  
  if (!window.location.hash) {
    window.location.hash = '#/';
  } else {
    handleRouteChange();
  }
  
  const settings = getSettings();
  if (!settings.hasVisited) {
    updateSettings({ hasVisited: true });
  }
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initializeApp);
} else {
  initializeApp();
}
