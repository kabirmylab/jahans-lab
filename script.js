(function () {
  'use strict';

  /* Theme Toggle */
  const root = document.documentElement;
  const themeToggle = document.getElementById('theme-toggle');
  const iconSun = document.getElementById('theme-icon-sun');
  const iconMoon = document.getElementById('theme-icon-moon');

  function applyTheme(theme) {
    if (theme === 'dark') {
      root.setAttribute('data-theme', 'dark');
      if (iconSun) iconSun.hidden = true;
      if (iconMoon) iconMoon.hidden = false;
    } else {
      root.removeAttribute('data-theme');
      if (iconSun) iconSun.hidden = false;
      if (iconMoon) iconMoon.hidden = true;
    }
  }

  try {
    applyTheme(localStorage.getItem('jahans-lab-theme') === 'dark' ? 'dark' : 'light');
  } catch {
    applyTheme('light');
  }

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      try {
        localStorage.setItem('jahans-lab-theme', next);
      } catch {
        // Ignore restricted storage
      }
    });
  }

  /* Toast Helper */
  const toastEl = document.getElementById('toast');
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('visible'), 3400);
  }

  async function copyText(text, label) {
    let ok = false;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      try {
        await navigator.clipboard.writeText(text);
        ok = true;
      } catch {
        ok = false;
      }
    }
    if (!ok) {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'absolute';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      try {
        ok = document.execCommand('copy');
      } catch {
        ok = false;
      }
      document.body.removeChild(ta);
    }
    showToast(ok ? `${label} copied to clipboard.` : `Please copy manually: ${text}`);
  }

  /* Mobile Nav */
  const menuToggle = document.getElementById('mobile-menu-toggle');
  const mobileNav = document.getElementById('mobile-nav');

  function closeMenu() {
    if (!mobileNav || !menuToggle) return;
    mobileNav.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
  }

  if (menuToggle && mobileNav) {
    menuToggle.addEventListener('click', () => {
      const open = mobileNav.classList.toggle('open');
      menuToggle.setAttribute('aria-expanded', String(open));
    });
    mobileNav.querySelectorAll('a').forEach((a) => a.addEventListener('click', closeMenu));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeMenu();
    });
  }

  /* Scroll-Spy */
  const navLinks = Array.from(document.querySelectorAll('#desktop-nav a, #mobile-nav a'));
  const sections = ['research', 'projects', 'publications', 'people', 'honors', 'contact']
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  if ('IntersectionObserver' in window && sections.length) {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible.length) {
          const id = visible[0].target.id;
          navLinks.forEach((a) => {
            const match = a.getAttribute('href') === `#${id}`;
            a.classList.toggle('active', match);
            if (match) a.setAttribute('aria-current', 'location');
            else a.removeAttribute('aria-current');
          });
        }
      },
      { rootMargin: '-25% 0px -60% 0px', threshold: [0.05, 0.25, 0.5] }
    );
    sections.forEach((s) => observer.observe(s));
  }

  /* Project Status Filter */
  const projBtns = Array.from(document.querySelectorAll('[data-project-filter]'));
  const projCards = Array.from(document.querySelectorAll('#projects-grid .project-card'));

  projBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const status = btn.getAttribute('data-project-filter');
      projBtns.forEach((b) => b.classList.toggle('active', b === btn));
      projCards.forEach((card) => {
        card.hidden = status !== 'all' && card.getAttribute('data-project-status') !== status;
      });
    });
  });

  /* Publication Search & Category Filter */
  const pubSearch = document.getElementById('pub-search');
  const pubBtns = Array.from(document.querySelectorAll('[data-pub-filter]'));
  const pubItems = Array.from(document.querySelectorAll('#pub-list .pub-item'));
  const pubEmpty = document.getElementById('pub-empty');
  let activePubCat = 'all';

  function updatePublications() {
    const query = (pubSearch ? pubSearch.value : '').trim().toLowerCase();
    let shown = 0;

    pubItems.forEach((item) => {
      const cat = item.getAttribute('data-pub-cat');
      const text = item.textContent.toLowerCase();
      const matchCat = activePubCat === 'all' || cat === activePubCat;
      const matchQuery = !query || text.includes(query);
      const visible = matchCat && matchQuery;
      item.hidden = !visible;
      if (visible) shown += 1;
    });

    if (pubEmpty) pubEmpty.hidden = shown > 0;
  }

  pubBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      activePubCat = btn.getAttribute('data-pub-filter') || 'all';
      pubBtns.forEach((b) => b.classList.toggle('active', b === btn));
      updatePublications();
    });
  });

  if (pubSearch) {
    pubSearch.addEventListener('input', updatePublications);
  }

  /* Copy Citation Buttons */
  document.querySelectorAll('.pub-copy-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.pub-item');
      const citation = item ? item.getAttribute('data-citation') : '';
      if (citation) copyText(citation, 'Citation');
    });
  });

  /* Copy PI Email */
  const copyPiBtn = document.getElementById('copy-pi-email');
  if (copyPiBtn) {
    copyPiBtn.addEventListener('click', () => {
      copyText(copyPiBtn.getAttribute('data-email') || 'jahan-gen@sust.edu', 'PI email');
    });
  }
})();
