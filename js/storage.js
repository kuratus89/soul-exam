const STORAGE_KEY = 'soulExam_data';

function cloneDeepLocal(obj) {
  return JSON.parse(JSON.stringify(obj));
}

const defaultData = {
  exams: [],
  chapters: [],
  settings: { theme: 'light', lastActive: Date.now() },
  stats: { studyStreak: 0, lastStudyDate: null, totalChaptersCompleted: 0 }
};

function loadData() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : cloneDeepLocal(defaultData);
  } catch (e) {
    console.error('Error loading data:', e);
    return cloneDeepLocal(defaultData);
  }
}

function saveData(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch (e) {
    console.error('Error saving data:', e);
    return false;
  }
}

function getExams() {
  return loadData().exams;
}

function getChapters() {
  return loadData().chapters;
}

function getStats() {
  return loadData().stats;
}

function getSettings() {
  return loadData().settings;
}

function addExam(exam) {
  const data = loadData();
  exam.id = generateUUID();
  exam.createdAt = Date.now();
  exam.chapterIds = exam.chapterIds || [];
  data.exams.push(exam);
  saveData(data);
  return exam;
}

function updateExam(examId, updates) {
  const data = loadData();
  const exam = data.exams.find(e => e.id === examId);
  if (exam) {
    Object.assign(exam, updates);
    saveData(data);
  }
  return exam;
}

function deleteExam(examId) {
  const data = loadData();
  data.exams = data.exams.filter(e => e.id !== examId);
  data.chapters.forEach(ch => {
    ch.examIds = ch.examIds.filter(id => id !== examId);
  });
  saveData(data);
}

function addChapter(chapter) {
  const data = loadData();
  chapter.id = generateUUID();
  chapter.createdAt = Date.now();
  chapter.completed = false;
  chapter.completedAt = null;
  chapter.examIds = chapter.examIds || [];
  data.chapters.push(chapter);
  saveData(data);
  return chapter;
}

function updateChapter(chapterId, updates) {
  const data = loadData();
  const chapter = data.chapters.find(c => c.id === chapterId);
  if (chapter) {
    Object.assign(chapter, updates);
    saveData(data);
  }
  return chapter;
}

function deleteChapter(chapterId) {
  const data = loadData();
  data.chapters = data.chapters.filter(c => c.id !== chapterId);
  data.exams.forEach(exam => {
    exam.chapterIds = exam.chapterIds.filter(id => id !== chapterId);
  });
  saveData(data);
}

function toggleChapterComplete(chapterId) {
  const data = loadData();
  const chapter = data.chapters.find(c => c.id === chapterId);
  if (chapter) {
    chapter.completed = !chapter.completed;
    chapter.completedAt = chapter.completed ? Date.now() : null;
    
    if (chapter.completed) {
      data.stats.totalChaptersCompleted = (data.stats.totalChaptersCompleted || 0) + 1;
      
      const today = new Date().toDateString();
      const lastStudyDate = data.stats.lastStudyDate ? new Date(data.stats.lastStudyDate).toDateString() : null;
      
      if (lastStudyDate === today) {
        data.stats.studyStreak = (data.stats.studyStreak || 0);
      } else {
        data.stats.studyStreak = (data.stats.studyStreak || 0) + 1;
      }
      data.stats.lastStudyDate = Date.now();
    }
    
    saveData(data);
  }
  return chapter;
}

function addChapterToExam(examId, chapterData) {
  const data = loadData();
  let chapter = data.chapters.find(c => c.name === chapterData.name);
  
  if (!chapter) {
    chapter = addChapter(chapterData);
    data = loadData();
  }
  
  const exam = data.exams.find(e => e.id === examId);
  if (exam && !exam.chapterIds.includes(chapter.id)) {
    exam.chapterIds.push(chapter.id);
    if (!chapter.examIds.includes(examId)) {
      chapter.examIds.push(examId);
    }
    saveData(data);
  }
  
  return chapter;
}

function exportToJSON() {
  const data = loadData();
  const json = JSON.stringify(data, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'soul-exam-backup-' + new Date().toISOString().split('T')[0] + '.json';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function importFromJSON(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = function(e) {
      try {
        const imported = JSON.parse(e.target.result);
        const data = loadData();
        
        if (imported.exams && Array.isArray(imported.exams)) {
          data.exams = imported.exams;
        }
        if (imported.chapters && Array.isArray(imported.chapters)) {
          data.chapters = imported.chapters;
        }
        if (imported.stats) {
          data.stats = imported.stats;
        }
        
        saveData(data);
        resolve(true);
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = reject;
    reader.readAsText(file);
  });
}

function clearAllData() {
  localStorage.removeItem(STORAGE_KEY);
}

function updateSettings(settings) {
  const data = loadData();
  data.settings = { ...data.settings, ...settings };
  saveData(data);
}
