document.addEventListener('DOMContentLoaded', () => {
  const searchInput = document.getElementById('searchInput');
  const clearBtn = document.getElementById('clearSearch');
  const searchStatus = document.getElementById('searchStatus');
  const themeBtn = document.getElementById('themeToggle');
  const toast = document.getElementById('toast');
  const sections = Array.from(document.querySelectorAll('section.wiki-section'));
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));

  // Theme toggle (Green CRT <-> Amber CRT)
  const savedTheme = localStorage.getItem('rc_wiki_theme') || 'green';
  if (savedTheme === 'amber') {
    document.documentElement.setAttribute('data-theme', 'amber');
    themeBtn.textContent = '[CRT: AMBER]';
  }

  themeBtn.addEventListener('click', () => {
    const isAmber = document.documentElement.getAttribute('data-theme') === 'amber';
    if (isAmber) {
      document.documentElement.removeAttribute('data-theme');
      localStorage.setItem('rc_wiki_theme', 'green');
      themeBtn.textContent = '[CRT: GREEN]';
    } else {
      document.documentElement.setAttribute('data-theme', 'amber');
      localStorage.setItem('rc_wiki_theme', 'amber');
      themeBtn.textContent = '[CRT: AMBER]';
    }
  });

  // Click-to-copy item names
  let toastTimer = null;
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 1800);
  }

  document.querySelectorAll('.item').forEach((el) => {
    el.title = 'Нажми, чтобы скопировать название';
    el.addEventListener('click', () => {
      const text = el.dataset.copy || el.childNodes[0].textContent.trim();
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(() => showToast(`СКОПИРОВАНО: ${text}`));
      } else {
        const ta = document.createElement('textarea');
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        showToast(`СКОПИРОВАНО: ${text}`);
      }
    });
  });

  // Live filter search
  function runSearch() {
    const q = searchInput.value.trim().toLowerCase();
    clearBtn.style.display = q ? 'block' : 'none';

    if (!q) {
      sections.forEach((sec) => {
        sec.style.display = '';
        sec.querySelectorAll('tbody tr').forEach((tr) => tr.classList.remove('hidden-row'));
        sec.querySelectorAll('ul li').forEach((li) => li.classList.remove('hidden-row'));
      });
      searchStatus.style.display = 'none';
      return;
    }

    let matchCount = 0;
    sections.forEach((sec) => {
      const rows = Array.from(sec.querySelectorAll('tbody tr'));
      const listItems = Array.from(sec.querySelectorAll('ul li'));
      let secMatches = 0;

      if (rows.length > 0) {
        rows.forEach((tr) => {
          const hit = tr.textContent.toLowerCase().includes(q);
          tr.classList.toggle('hidden-row', !hit);
          if (hit) secMatches++;
        });
      }
      if (listItems.length > 0) {
        listItems.forEach((li) => {
          const hit = li.textContent.toLowerCase().includes(q);
          li.classList.toggle('hidden-row', !hit);
          if (hit) secMatches++;
        });
      }

      if (sec.querySelector('h2').textContent.toLowerCase().includes(q)) {
        sec.style.display = '';
        rows.forEach((tr) => tr.classList.remove('hidden-row'));
        listItems.forEach((li) => li.classList.remove('hidden-row'));
        secMatches = Math.max(secMatches, 1);
      } else {
        sec.style.display = secMatches > 0 ? '' : 'none';
      }
      matchCount += secMatches;
    });

    searchStatus.style.display = 'block';
    searchStatus.textContent = matchCount > 0
      ? `> QUERY "${searchInput.value.trim()}" :: НАЙДЕНО СОВПАДЕНИЙ: ${matchCount}`
      : `> QUERY "${searchInput.value.trim()}" :: НИЧЕГО НЕ НАЙДЕНО`;
  }

  searchInput.addEventListener('input', runSearch);
  clearBtn.addEventListener('click', () => {
    searchInput.value = '';
    runSearch();
    searchInput.focus();
  });

  // Active nav highlight on scroll
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        navLinks.forEach((lnk) => {
          lnk.classList.toggle('active', lnk.getAttribute('href') === `#${id}`);
        });
      }
    });
  }, { rootMargin: '-20% 0px -70% 0px' });

  sections.forEach((sec) => observer.observe(sec));
});
