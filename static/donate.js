(function () {
  const btn = document.getElementById('donate-btn');
  const overlay = document.getElementById('donate-overlay');
  const closeBtn = document.getElementById('close-donate');

  if (!btn || !overlay || !closeBtn) return;

  function openDonate() {
    overlay.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    closeBtn.focus();
  }

  function closeDonate() {
    overlay.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    btn.focus();
  }

  btn.addEventListener('click', openDonate);
  closeBtn.addEventListener('click', closeDonate);

  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closeDonate();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && overlay.getAttribute('aria-hidden') === 'false') {
      closeDonate();
    }
  });

  // Basic focus trap
  overlay.addEventListener('keydown', (e) => {
    if (e.key !== 'Tab') return;
    const focusables = overlay.querySelectorAll('a[href], button');
    if (!focusables.length) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  });
})();
