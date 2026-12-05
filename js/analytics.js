let charts = {};

function initChart(canvasId, type, data, options = {}) {
  const ctx = document.getElementById(canvasId);
  if (!ctx) return;
  
  if (charts[canvasId]) {
    charts[canvasId].destroy();
  }
  
  charts[canvasId] = new Chart(ctx, {
    type: type,
    data: data,
    options: {
      responsive: true,
      maintainAspectRatio: true,
      ...options
    }
  });
}

function createReadinessChart(exams, chapters) {
  const labels = exams.map(e => e.subject);
  const data = exams.map(e => calculateReadinessScore(e, chapters));
  
  initChart('readinessChart', 'doughnut', {
    labels: labels,
    datasets: [{
      data: data,
      backgroundColor: ['#0F766E', '#B54708', '#067647', '#B42318', '#FDB022', '#2DD4BF'],
      borderColor: 'var(--surface)',
      borderWidth: 2
    }]
  });
}

function createProgressChart(exams, chapters) {
  const labels = exams.map(e => e.subject);
  const data = exams.map(e => calculateExamProgress(e, chapters));
  
  initChart('progressChart', 'bar', {
    labels: labels,
    datasets: [{
      label: 'Progress %',
      data: data,
      backgroundColor: '#0F766E',
      borderRadius: 4,
      borderSkipped: false
    }]
  }, {
    indexAxis: 'y',
    plugins: {
      legend: {
        display: false
      }
    },
    scales: {
      x: {
        min: 0,
        max: 100
      }
    }
  });
}

function createVelocityChart() {
  const data = loadData();
  const chapters = data.chapters;
  
  const last30Days = [];
  for (let i = 29; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    const dateStr = date.toISOString().split('T')[0];
    last30Days.push(dateStr);
  }
  
  const velocityData = last30Days.map(date => {
    return chapters.filter(ch => {
      if (!ch.completedAt) return false;
      const completedDate = new Date(ch.completedAt).toISOString().split('T')[0];
      return completedDate === date;
    }).length;
  });
  
  initChart('velocityChart', 'line', {
    labels: last30Days.map(d => d.split('-')[2]),
    datasets: [{
      label: 'Chapters Completed',
      data: velocityData,
      borderColor: '#0F766E',
      backgroundColor: 'rgba(15, 118, 110, 0.1)',
      tension: 0.4,
      fill: true,
      pointRadius: 3,
      pointBackgroundColor: '#0F766E'
    }]
  });
}

function createFrequencyChart(exams, chapters) {
  const sortedByFreq = [...chapters]
    .filter(c => c.examIds && c.examIds.length > 0)
    .sort((a, b) => (b.examIds?.length || 0) - (a.examIds?.length || 0))
    .slice(0, 10);
  
  const labels = sortedByFreq.map(c => c.name.substring(0, 20));
  const data = sortedByFreq.map(c => c.examIds?.length || 0);
  
  initChart('frequencyChart', 'bar', {
    labels: labels,
    datasets: [{
      label: 'Appears in Exams',
      data: data,
      backgroundColor: '#B54708',
      borderRadius: 4,
      borderSkipped: false
    }]
  }, {
    indexAxis: 'y',
    plugins: {
      legend: {
        display: false
      }
    }
  });
}

function destroyAllCharts() {
  Object.values(charts).forEach(chart => {
    if (chart) chart.destroy();
  });
  charts = {};
}
