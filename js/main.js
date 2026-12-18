(() => {
  const STORAGE_KEY = 'intro_seen_v1';
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const overlay = document.getElementById('introOverlay');
  const skipBtn = document.getElementById('skipIntroBtn');

  let dismissed = false;
  let leaveTimer = null;
  let finishTimer = null;

  function markSeen() {
    try {
      sessionStorage.setItem(STORAGE_KEY, '1');
    } catch (_) {}
  }

  function revealPage() {
    document.body.classList.add('intro-finished');
  }

  function finishIntro(immediate) {
    if (dismissed) return;
    dismissed = true;
    clearTimeout(leaveTimer);
    clearTimeout(finishTimer);
    markSeen();

    if (!overlay) {
      revealPage();
      return;
    }

    if (immediate || prefersReduced) {
      overlay.classList.add('is-done');
      revealPage();
      return;
    }

    overlay.classList.add('is-leaving');
    revealPage();
    finishTimer = setTimeout(() => {
      overlay.classList.add('is-done');
    }, 300);
  }

  let alreadySeen = false;
  try {
    alreadySeen = sessionStorage.getItem(STORAGE_KEY) === '1';
  } catch (_) {
    alreadySeen = true;
  }

  if (alreadySeen || prefersReduced || document.documentElement.classList.contains('intro-skip')) {
    finishIntro(true);
  } else {
    // Total runtime ~780ms: 440ms reveal + short hold + 280ms curtain exit
    leaveTimer = setTimeout(() => finishIntro(false), 540);
    if (skipBtn) {
      skipBtn.addEventListener('click', () => finishIntro(true));
    }
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') finishIntro(true);
    });
  }

  // Subtle reveal for bands
  const reveals = document.querySelectorAll('.reveal');
  if (prefersReduced || !('IntersectionObserver' in window)) {
    reveals.forEach((el) => el.classList.add('is-visible'));
  } else {
    const io = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );
    reveals.forEach((el) => io.observe(el));
  }

  // Tactile magnetic shift on primary CTA
  const magBtn = document.querySelector('.magnetic-btn');
  if (magBtn && !prefersReduced) {
    magBtn.addEventListener('mousemove', (e) => {
      const r = magBtn.getBoundingClientRect();
      const x = (e.clientX - r.left - r.width / 2) * 0.14;
      const y = (e.clientY - r.top - r.height / 2) * 0.14;
      magBtn.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
    });
    magBtn.addEventListener('mouseleave', () => {
      magBtn.style.transform = 'translate(0, 0)';
    });
  }

  // Clipboard copy with feedback
  const feedback = document.getElementById('copyFeedback');
  let feedbackTimer = null;

  document.querySelectorAll('[data-copy]').forEach((el) => {
    el.addEventListener('click', async () => {
      const text = el.getAttribute('data-copy');
      if (!text) return;
      let label = `Copied ${text}`;
      try {
        await navigator.clipboard.writeText(text);
      } catch (_) {
        label = `Copy manually: ${text}`;
      }
      if (feedback) {
        feedback.textContent = label;
        clearTimeout(feedbackTimer);
        feedbackTimer = setTimeout(() => {
          feedback.textContent = '';
        }, 2200);
      }
    });
  });
})();
