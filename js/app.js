console.log('app.js loaded');

function navigate(route) {
  window.location.hash = route;
}

function getCurrentRoute() {
  return window.location.hash || '#/';
}

function renderDashboard() {
  console.log('Rendering dashboard');
  const data = loadData();
  const exams = data.exams;
  
  let html = '<div class="container mx-auto">';
  
  if (exams.length === 0) {
    html += '<div style="text-align: center; padding: 40px 20px;">';
    html += '<h2 style="font-size: 24px; margin-bottom: 20px;">Welcome to Soul Exam</h2>';
    html += '<p style="margin-bottom: 20px; color: var(--text-muted);">Start by adding your first exam to track your board exam preparation</p>';
    html += '<button class="btn btn-primary" onclick="showAddExamModal()">Add Your First Exam</button>';
    html += '</div>';
  } else {
    html += '<h2>Your Exams</h2>';
    exams.forEach(exam => {
      html += '<div class="card" style="margin: 10px 0; padding: 15px;">';
      html += '<p><strong>' + exam.subject + '</strong></p>';
      html += '<p style="color: var(--text-muted);">' + exam.tag + '</p>';
      html += '</div>';
    });
  }
  
  html += '</div>';
  document.getElementById('app').innerHTML = html;
}

function renderExams() {
  console.log('Rendering exams list');
  document.getElementById('app').innerHTML = '<div class="container mx-auto"><h2>Exams</h2><button class="btn btn-primary" onclick="showAddExamModal()">Add Exam</button></div>';
}

function renderChapters() {
  console.log('Rendering chapters list');
  document.getElementById('app').innerHTML = '<div class="container mx-auto"><h2>Chapters</h2></div>';
}

function renderToday() {
  console.log('Rendering today');
  document.getElementById('app').innerHTML = '<div class="container mx-auto"><h2>Today</h2></div>';
}

function renderAnalytics() {
  console.log('Rendering analytics');
  document.getElementById('app').innerHTML = '<div class="container mx-auto"><h2>Analytics</h2></div>';
}

function renderDates() {
  console.log('Rendering dates');
  document.getElementById('app').innerHTML = '<div class="container mx-auto"><h2>Important Dates</h2></div>';
}

function renderSettings() {
  console.log('Rendering settings');
  document.getElementById('app').innerHTML = '<div class="container mx-auto"><h2>Settings</h2><button class="btn btn-primary" onclick="setTheme(\'dark\')">Dark Theme</button><button class="btn btn-secondary" onclick="setTheme(\'light\')">Light Theme</button></div>';
}

function renderPage(pageName) {
  console.log('renderPage called with:', pageName);
  
  switch(pageName) {
    case 'dashboard': 
      renderDashboard();
      break;
    case 'exams': 
      renderExams();
      break;
    case 'chapters': 
      renderChapters();
      break;
    case 'today': 
      renderToday();
      break;
    case 'analytics': 
      renderAnalytics();
      break;
    case 'dates': 
      renderDates();
      break;
    case 'settings': 
      renderSettings();
      break;
    default: 
      renderDashboard();
  }
}

function handleRouteChange() {
  const route = getCurrentRoute();
  console.log('Route changed to:', route);
  
  if (route === '#/') {
    renderPage('dashboard');
  } else if (route === '#/exams') {
    renderPage('exams');
  } else if (route === '#/chapters') {
    renderPage('chapters');
  } else if (route === '#/today') {
    renderPage('today');
  } else if (route === '#/analytics') {
    renderPage('analytics');
  } else if (route === '#/dates') {
    renderPage('dates');
  } else if (route === '#/settings') {
    renderPage('settings');
  } else {
    renderPage('dashboard');
  }
}

window.addEventListener('hashchange', handleRouteChange);

function showAddExamModal() {
  const tag = prompt('Exam tag (e.g., CBSE Class 10):');
  const subject = prompt('Subject name:');
  const dateStr = prompt('Exam date (YYYY-MM-DD):');
  
  if (!tag || !subject || !dateStr) return;
  
  const exam = {
    tag: tag,
    subject: subject,
    date: new Date(dateStr).toISOString(),
    chapterIds: [],
    importantDates: {}
  };
  
  addExam(exam);
  renderDashboard();
}

function setTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  updateSettings({ theme: theme });
  console.log('Theme set to:', theme);
}

function setupThemeToggle() {
  const btn = document.getElementById('theme-toggle');
  if (btn) {
    btn.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme') || 'light';
      setTheme(current === 'light' ? 'dark' : 'light');
    });
  }
}

function setupMenuToggle() {
  const btn = document.getElementById('menu-toggle');
  if (btn) {
    btn.addEventListener('click', () => {
      const nav = document.querySelector('nav');
      if (nav) {
        nav.style.display = nav.style.display === 'none' ? 'block' : 'none';
      }
    });
  }
}

function initializeApp() {
  console.log('Initializing app...');
  
  setupThemeToggle();
  setupMenuToggle();
  
  if (!window.location.hash || window.location.hash === '') {
    window.location.hash = '#/';
  } else {
    handleRouteChange();
  }
  
  console.log('App initialized');
}

// Initialize
if (document.readyState === 'loading') {
  console.log('DOM is loading, waiting for DOMContentLoaded');
  document.addEventListener('DOMContentLoaded', initializeApp);
} else {
  console.log('DOM already loaded, initializing now');
  initializeApp();
}
