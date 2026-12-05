// SoulExam — Storage, Presets, and Streak Persistence
(function (global) {
  const STORAGE_KEY = 'soulexam_v2_state';
  const THEME_KEY = 'soulexam_theme';
  const TUTORIAL_KEY = 'soulexam_tutorial_seen_v1';

  function uid(prefix) {
    return prefix + '_' + Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);
  }

  function addDaysStr(days) {
    const d = new Date();
    d.setDate(d.getDate() + days);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function todayStr() {
    return addDaysStr(0);
  }

  function buildCbse12Preset() {
    const ch = (subject, title, offsetDays, completed = false, notes = '') => ({
      id: uid('ch'),
      subject,
      title,
      targetDate: addDaysStr(offsetDays),
      completed,
      completedAt: completed ? new Date().toISOString() : null,
      notes,
    });

    const chapters = [
      // Physics
      ch('Physics', 'Electrostatics & Capacitance', -2, false, 'Gauss law derivations & numericals'),
      ch('Physics', 'Current Electricity', 2, true, 'Kirchhoff rules & Wheatstone bridge'),
      ch('Physics', 'Moving Charges & Magnetism', 5, false, 'Biot-Savart & Ampere circuital law'),
      ch('Physics', 'Ray & Wave Optics', 9, false, 'Lens maker formula, YDSE'),
      ch('Physics', 'Dual Nature & Atoms', 14, false, 'Photoelectric equation graphs'),
      // Chemistry
      ch('Chemistry', 'Solutions & Colligative Properties', -1, false, 'Raoult law & van t Hoff factor'),
      ch('Chemistry', 'Electrochemistry', 3, true, 'Nernst equation & conductance'),
      ch('Chemistry', 'Chemical Kinetics', 6, false, 'Integrated rate laws'),
      ch('Chemistry', 'Aldehydes, Ketones & Carboxylic Acids', 11, false, 'Named reactions & tests'),
      // Mathematics
      ch('Mathematics', 'Matrices & Determinants', 1, true, 'Inverse & system of equations'),
      ch('Mathematics', 'Continuity & Differentiability', 4, false, 'Chain rule, logarithmic diff'),
      ch('Mathematics', 'Integrals & Applications', 8, false, 'Definite integral properties'),
      ch('Mathematics', 'Differential Equations', 12, false, 'Linear & homogeneous equations'),
      ch('Mathematics', 'Vectors & 3D Geometry', 15, false, 'Shortest distance between skew lines'),
      // English Core
      ch('English Core', 'Flamingo Prose & Poetry', 7, true, 'Key themes & poetic devices'),
      ch('English Core', 'Reading Comprehension & Writing Skills', 10, false, 'Notice, invitation & formal letters'),
    ];

    const bySubj = (s) => chapters.filter((c) => c.subject === s).map((c) => c.id);

    const exams = [
      {
        id: uid('ex'),
        subject: 'Physics',
        tag: 'Pre-Board 2',
        date: addDaysStr(5),
        time: '10:30',
        chapterIds: bySubj('Physics').slice(0, 3),
        notes: 'Covers Part 1 syllabus',
      },
      {
        id: uid('ex'),
        subject: 'Chemistry',
        tag: 'Pre-Board 2',
        date: addDaysStr(7),
        time: '10:30',
        chapterIds: bySubj('Chemistry').slice(0, 3),
        notes: 'Physical + Organic basics',
      },
      {
        id: uid('ex'),
        subject: 'Mathematics',
        tag: 'Pre-Board 2',
        date: addDaysStr(9),
        time: '10:30',
        chapterIds: bySubj('Mathematics').slice(0, 3),
        notes: 'Calculus focus',
      },
      {
        id: uid('ex'),
        subject: 'English Core',
        tag: 'CBSE Board 2027',
        date: addDaysStr(22),
        time: '10:30',
        chapterIds: bySubj('English Core'),
        notes: 'Reporting time 10:00 AM',
      },
      {
        id: uid('ex'),
        subject: 'Physics',
        tag: 'CBSE Board 2027',
        date: addDaysStr(26),
        time: '10:30',
        chapterIds: bySubj('Physics'),
        notes: 'Full syllabus board paper',
      },
      {
        id: uid('ex'),
        subject: 'Chemistry',
        tag: 'CBSE Board 2027',
        date: addDaysStr(28),
        time: '10:30',
        chapterIds: bySubj('Chemistry'),
        notes: 'Full syllabus board paper',
      },
      {
        id: uid('ex'),
        subject: 'Mathematics',
        tag: 'CBSE Board 2027',
        date: addDaysStr(33),
        time: '10:30',
        chapterIds: bySubj('Mathematics'),
        notes: 'Full syllabus board paper',
      },
    ];

    const importantDates = [
      {
        id: uid('dt'),
        title: 'Physics Practical & Viva',
        category: 'Practical',
        date: addDaysStr(12),
        time: '09:00',
        subject: 'Physics',
        notes: 'Bring signed practical file & investigatory project',
      },
      {
        id: uid('dt'),
        title: 'CBSE Board Admit Card Release',
        category: 'Admit Card',
        date: addDaysStr(15),
        time: '12:00',
        subject: '',
        notes: 'Collect signed copy from school office',
      },
      {
        id: uid('dt'),
        title: 'Chemistry Practical Exam',
        category: 'Practical',
        date: addDaysStr(16),
        time: '09:00',
        subject: 'Chemistry',
        notes: 'Titration & salt analysis',
      },
      {
        id: uid('dt'),
        title: 'CBSE Class 12 Result Day (Expected)',
        category: 'Result',
        date: addDaysStr(75),
        time: '12:00',
        subject: '',
        notes: 'Check cbseresults.nic.in with roll number',
      },
    ];

    return {
      version: 2,
      boardName: 'CBSE Class 12 (Science)',
      chapters,
      exams,
      importantDates,
      streak: {
        count: 3,
        lastStudyDate: todayStr(),
        activityDates: [addDaysStr(-2), addDaysStr(-1), todayStr()],
      },
      settings: {
        notificationsEnabled: false,
        lastSavedAt: new Date().toISOString(),
      },
    };
  }

  function buildCbse10Preset() {
    const ch = (subject, title, offsetDays, completed = false, notes = '') => ({
      id: uid('ch'),
      subject,
      title,
      targetDate: addDaysStr(offsetDays),
      completed,
      completedAt: completed ? new Date().toISOString() : null,
      notes,
    });

    const chapters = [
      ch('Mathematics', 'Real Numbers & Polynomials', 1, true, 'NCERT exemplar'),
      ch('Mathematics', 'Quadratic Equations & AP', 4, false, 'Word problems'),
      ch('Mathematics', 'Triangles & Trigonometry', 7, false, 'Identities & BPT proof'),
      ch('Mathematics', 'Surface Areas & Statistics', 12, false, 'Mean, median, mode'),
      ch('Science', 'Chemical Reactions & Acids, Bases', 2, true, 'Balanced equations'),
      ch('Science', 'Life Processes & Control', 5, false, 'Diagrams & nephron'),
      ch('Science', 'Light — Reflection & Refraction', 8, false, 'Sign convention numericals'),
      ch('Science', 'Electricity & Magnetic Effects', 11, false, 'Circuit diagrams'),
      ch('Social Science', 'Nationalism in India & Europe', 6, false, 'Map work included'),
      ch('Social Science', 'Power Sharing & Federalism', 9, false, 'Case studies'),
      ch('English', 'First Flight & Footprints', 10, true, 'Character sketches'),
    ];

    const bySubj = (s) => chapters.filter((c) => c.subject === s).map((c) => c.id);

    const exams = [
      {
        id: uid('ex'),
        subject: 'Mathematics',
        tag: 'Pre-Board',
        date: addDaysStr(6),
        time: '10:30',
        chapterIds: bySubj('Mathematics').slice(0, 3),
        notes: 'Standard Maths',
      },
      {
        id: uid('ex'),
        subject: 'Science',
        tag: 'Pre-Board',
        date: addDaysStr(8),
        time: '10:30',
        chapterIds: bySubj('Science').slice(0, 3),
        notes: 'Physics + Chem + Bio',
      },
      {
        id: uid('ex'),
        subject: 'English',
        tag: 'CBSE Board 2027',
        date: addDaysStr(20),
        time: '10:30',
        chapterIds: bySubj('English'),
        notes: 'Board Exam',
      },
      {
        id: uid('ex'),
        subject: 'Science',
        tag: 'CBSE Board 2027',
        date: addDaysStr(24),
        time: '10:30',
        chapterIds: bySubj('Science'),
        notes: 'Board Exam',
      },
      {
        id: uid('ex'),
        subject: 'Social Science',
        tag: 'CBSE Board 2027',
        date: addDaysStr(26),
        time: '10:30',
        chapterIds: bySubj('Social Science'),
        notes: 'Board Exam',
      },
      {
        id: uid('ex'),
        subject: 'Mathematics',
        tag: 'CBSE Board 2027',
        date: addDaysStr(30),
        time: '10:30',
        chapterIds: bySubj('Mathematics'),
        notes: 'Board Exam',
      },
    ];

    const importantDates = [
      {
        id: uid('dt'),
        title: 'Internal Assessment & Practical Submission',
        category: 'Practical',
        date: addDaysStr(10),
        time: '09:30',
        subject: 'Science',
        notes: 'Lab manual & portfolio',
      },
      {
        id: uid('dt'),
        title: 'CBSE Class 10 Admit Card Release',
        category: 'Admit Card',
        date: addDaysStr(14),
        time: '11:00',
        subject: '',
        notes: 'Verify name, DOB, and subject codes',
      },
      {
        id: uid('dt'),
        title: 'CBSE Class 10 Result Day (Expected)',
        category: 'Result',
        date: addDaysStr(70),
        time: '12:00',
        subject: '',
        notes: 'Online result portal',
      },
    ];

    return {
      version: 2,
      boardName: 'CBSE Class 10',
      chapters,
      exams,
      importantDates,
      streak: {
        count: 1,
        lastStudyDate: todayStr(),
        activityDates: [todayStr()],
      },
      settings: {
        notificationsEnabled: false,
        lastSavedAt: new Date().toISOString(),
      },
    };
  }

  function buildBlankState() {
    return {
      version: 2,
      boardName: 'Custom Plan',
      chapters: [],
      exams: [],
      importantDates: [],
      streak: {
        count: 0,
        lastStudyDate: null,
        activityDates: [],
      },
      settings: {
        notificationsEnabled: false,
        lastSavedAt: new Date().toISOString(),
      },
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const initial = buildBlankState();
        saveState(initial);
        return initial;
      }
      const parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.exams) || !Array.isArray(parsed.chapters)) {
        const initial = buildBlankState();
        saveState(initial);
        return initial;
      }
      parsed.importantDates = Array.isArray(parsed.importantDates) ? parsed.importantDates : [];
      parsed.streak = parsed.streak || { count: 0, lastStudyDate: null, activityDates: [] };
      parsed.settings = parsed.settings || { notificationsEnabled: false, lastSavedAt: new Date().toISOString() };
      return parsed;
    } catch (e) {
      return buildBlankState();
    }
  }

  function saveState(state) {
    state.settings = state.settings || {};
    state.settings.lastSavedAt = new Date().toISOString();
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.error('Failed to save to localStorage:', e);
    }
    return state;
  }

  function recordStudyActivity(state) {
    const today = todayStr();
    const yesterday = addDaysStr(-1);
    const streak = state.streak || { count: 0, lastStudyDate: null, activityDates: [] };

    if (!streak.activityDates.includes(today)) {
      streak.activityDates.push(today);
      if (streak.lastStudyDate === yesterday) {
        streak.count = (streak.count || 0) + 1;
      } else if (streak.lastStudyDate !== today) {
        streak.count = 1;
      }
      streak.lastStudyDate = today;
    } else if (streak.count === 0) {
      streak.count = 1;
      streak.lastStudyDate = today;
    }

    state.streak = streak;
  }

  function getTheme() {
    return document.documentElement.getAttribute('data-theme') || localStorage.getItem(THEME_KEY) || 'light';
  }

  function setTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch (e) {}
  }

  function hasSeenTutorial() {
    try {
      return localStorage.getItem(TUTORIAL_KEY) === '1';
    } catch (e) {
      return false;
    }
  }

  function setTutorialSeen(seen = true) {
    try {
      if (seen) localStorage.setItem(TUTORIAL_KEY, '1');
      else localStorage.removeItem(TUTORIAL_KEY);
    } catch (e) {}
  }

  global.SoulStorage = {
    uid,
    todayStr,
    addDaysStr,
    loadState,
    saveState,
    recordStudyActivity,
    buildCbse12Preset,
    buildCbse10Preset,
    buildBlankState,
    getTheme,
    setTheme,
    hasSeenTutorial,
    setTutorialSeen,
  };
})(window);
