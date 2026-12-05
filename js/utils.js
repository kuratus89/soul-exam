function generateUUID() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    var r = Math.random() * 16 | 0, v = c == 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

function formatDate(date) {
  if (!date) return '';
  const d = new Date(date);
  return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

function formatDateTime(date) {
  if (!date) return '';
  const d = new Date(date);
  return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }) + 
    ' ' + d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
}

function parseDate(dateString) {
  return new Date(dateString).getTime();
}

function getDaysUntil(date) {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const target = new Date(date);
  target.setHours(0, 0, 0, 0);
  const diff = target - now;
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

function getHoursUntil(date) {
  const now = new Date();
  const target = new Date(date);
  const diff = target - now;
  return Math.ceil(diff / (1000 * 60 * 60));
}

function formatCountdown(date) {
  const now = new Date();
  const target = new Date(date);
  const diff = target - now;

  if (diff <= 0) return 'Time passed';

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

  if (days > 0) return days + ' day' + (days > 1 ? 's' : '') + (hours > 0 ? ', ' + hours + 'h' : '');
  if (hours > 0) return hours + ' hour' + (hours > 1 ? 's' : '') + (minutes > 0 ? ', ' + minutes + 'm' : '');
  return minutes + ' minute' + (minutes > 1 ? 's' : '');
}

function groupBy(array, key) {
  return array.reduce((result, item) => {
    const group = item[key];
    if (!result[group]) result[group] = [];
    result[group].push(item);
    return result;
  }, {});
}

function sortBy(array, key, descending = false) {
  return [...array].sort((a, b) => {
    if (descending) return b[key] > a[key] ? 1 : -1;
    return a[key] > b[key] ? 1 : -1;
  });
}

function cloneDeep(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function aggregateImportantDates(exams) {
  const dates = [];
  exams.forEach(exam => {
    dates.push({
      date: exam.date,
      type: 'exam',
      examId: exam.id,
      examName: exam.subject + ' (' + exam.tag + ')',
      tag: exam.tag
    });
    if (exam.importantDates?.practical) {
      dates.push({
        date: exam.importantDates.practical,
        type: 'practical',
        examId: exam.id,
        examName: exam.subject + ' - Practical',
        tag: exam.tag
      });
    }
    if (exam.importantDates?.admitCard) {
      dates.push({
        date: exam.importantDates.admitCard,
        type: 'admitCard',
        examId: exam.id,
        examName: exam.subject + ' - Admit Card',
        tag: exam.tag
      });
    }
    if (exam.importantDates?.preBoard) {
      dates.push({
        date: exam.importantDates.preBoard,
        type: 'preBoard',
        examId: exam.id,
        examName: exam.subject + ' - Pre-Board',
        tag: exam.tag
      });
    }
    if (exam.importantDates?.result) {
      dates.push({
        date: exam.importantDates.result,
        type: 'result',
        examId: exam.id,
        examName: exam.subject + ' - Result',
        tag: exam.tag
      });
    }
  });
  return dates.sort((a, b) => new Date(a.date) - new Date(b.date));
}

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

function calculateChapterFrequency(chapters, exams) {
  const freq = {};
  chapters.forEach(ch => {
    freq[ch.id] = ch.examIds ? ch.examIds.length : 0;
  });
  return freq;
}

function getIconForDateType(type) {
  const icons = {
    'exam': 'fa-book-open',
    'practical': 'fa-flask',
    'admitCard': 'fa-id-card',
    'preBoard': 'fa-clipboard',
    'result': 'fa-certificate'
  };
  return icons[type] || 'fa-calendar';
}

function getColorForDateType(type) {
  const colors = {
    'exam': '#0F766E',
    'practical': '#B54708',
    'admitCard': '#067647',
    'preBoard': '#B42318',
    'result': '#0F766E'
  };
  return colors[type] || '#0F766E';
}
