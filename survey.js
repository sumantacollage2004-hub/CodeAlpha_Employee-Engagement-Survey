// ============================================================
//  EMPLOYEE ENGAGEMENT SURVEY — survey.js
// ============================================================

document.addEventListener('DOMContentLoaded', () => {

  // ── Set current date ──
  const dateEl = document.getElementById('current-date');
  if (dateEl) {
    dateEl.textContent = new Date().toLocaleDateString('en-US', {
      year: 'numeric', month: 'long', day: 'numeric'
    });
  }

  // ── Progress tracking ──
  const TOTAL_REQUIRED = 11; // Q1–Q11 (Q12 is optional)
  const progressFill = document.getElementById('progress-fill');
  const progressText = document.getElementById('progress-text');

  function countAnswered() {
    let count = 0;
    for (let i = 1; i <= 11; i++) {
      const checked = document.querySelector(`input[name="q${i}"]:checked`);
      if (checked) count++;
    }
    return count;
  }

  function updateProgress() {
    const answered = countAnswered();
    const pct = (answered / TOTAL_REQUIRED) * 100;
    progressFill.style.width = pct + '%';
    progressText.textContent = `${answered} of ${TOTAL_REQUIRED} answered`;
  }

  // ── Mark cards as answered ──
  function markCard(name, value) {
    const card = document.querySelector(`.question-card [data-name="${name}"]`)
                  ?.closest('.question-card');
    if (card) card.classList.add('answered');
  }

  // ── Attach change listeners to all radio inputs ──
  document.querySelectorAll('input[type="radio"]').forEach(input => {
    input.addEventListener('change', () => {
      markCard(input.name, input.value);
      updateProgress();
    });
  });

  // ── Smooth entrance animation for question cards ──
  const cards = document.querySelectorAll('.question-card');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateY(0)';
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  cards.forEach((card, i) => {
    card.style.opacity = '0';
    card.style.transform = 'translateY(20px)';
    card.style.transition = `opacity 0.5s ease ${i * 0.05}s, transform 0.5s ease ${i * 0.05}s`;
    observer.observe(card);
  });

  // ── Form submission ──
  const form = document.getElementById('survey-form');
  const successScreen = document.getElementById('success-screen');

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const answered = countAnswered();
    if (answered < TOTAL_REQUIRED) {
      const unanswered = [];
      for (let i = 1; i <= 11; i++) {
        if (!document.querySelector(`input[name="q${i}"]:checked`)) {
          unanswered.push(i);
        }
      }
      // Scroll to first unanswered
      const firstCard = document.querySelector(`.question-card[data-q="${unanswered[0]}"]`);
      if (firstCard) {
        firstCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
        firstCard.style.borderColor = '#e05f5f';
        setTimeout(() => { firstCard.style.borderColor = ''; }, 2000);
      }
      return;
    }

    // Collect responses
    const responses = {};
    for (let i = 1; i <= 12; i++) {
      if (i === 12) {
        responses[`q${i}`] = form.querySelector('[name="q12"]').value;
      } else {
        const checked = form.querySelector(`input[name="q${i}"]:checked`);
        responses[`q${i}`] = checked ? parseInt(checked.value) : null;
      }
    }

    // Store in sessionStorage for the report page
    sessionStorage.setItem('surveyResponse', JSON.stringify(responses));

    // Simulate submission
    const submitBtn = document.getElementById('submit-btn');
    submitBtn.innerHTML = '<span>Submitting…</span>';
    submitBtn.disabled = true;

    setTimeout(() => {
      form.style.display = 'none';
      successScreen.classList.add('visible');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 800);
  });

  // ── Initialize progress ──
  updateProgress();
});