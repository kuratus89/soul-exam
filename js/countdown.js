let countdownIntervals = [];

function startCountdowns() {
  clearCountdowns();
  
  const countdownElements = document.querySelectorAll('[data-countdown]');
  countdownElements.forEach(el => {
    const dateStr = el.getAttribute('data-countdown');
    if (!dateStr) return;
    
    const updateCountdown = () => {
      const formatted = formatCountdown(dateStr);
      el.textContent = formatted;
    };
    
    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    countdownIntervals.push(interval);
  });
}

function clearCountdowns() {
  countdownIntervals.forEach(interval => clearInterval(interval));
  countdownIntervals = [];
}
