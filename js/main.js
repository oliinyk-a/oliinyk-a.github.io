(() => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Section reveal via IntersectionObserver
  const revealElements = document.querySelectorAll('.reveal');
  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealElements.forEach((el) => el.classList.add('is-visible'));
  } else {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealElements.forEach((el) => observer.observe(el));
  }

  // Subtle magnetic response on primary button
  const magBtn = document.querySelector('.magnetic-btn');
  if (magBtn && !prefersReducedMotion) {
    magBtn.addEventListener('mousemove', (e) => {
      const rect = magBtn.getBoundingClientRect();
      const x = (e.clientX - rect.left - rect.width / 2) * 0.16;
      const y = (e.clientY - rect.top - rect.height / 2) * 0.16;
      magBtn.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
    });

    magBtn.addEventListener('mouseleave', () => {
      magBtn.style.transform = 'translate(0, 0)';
    });
  }

  // Copy contact handle with clear status feedback
  const copyBtn = document.getElementById('copyHandleBtn');
  const copyStatus = document.getElementById('copyStatus');
  let statusTimer;

  if (copyBtn && copyStatus) {
    copyBtn.addEventListener('click', async () => {
      const value = copyBtn.getAttribute('data-copy');
      try {
        await navigator.clipboard.writeText(value);
        copyStatus.textContent = `Copied: ${value}`;
      } catch {
        copyStatus.textContent = `Select manually: ${value}`;
      }
      clearTimeout(statusTimer);
      statusTimer = setTimeout(() => {
        copyStatus.textContent = '';
      }, 2400);
    });
  }
})();
