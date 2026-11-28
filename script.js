document.addEventListener('DOMContentLoaded', () => {
  const searchInput = document.getElementById('searchInput');
  const clearBtn = document.getElementById('clearSearch');
  const searchStatus = document.getElementById('searchStatus');
  const themeBtn = document.getElementById('themeToggle');
  const toast = document.getElementById('toast');
  const tooltip = document.getElementById('tooltip');
  const itemStats = window.ITEM_STATS || {};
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

  function positionTooltip(e) {
    const pad = 14;
    const rect = tooltip.getBoundingClientRect();
    let x = e.clientX + pad;
    let y = e.clientY + pad;
    if (x + rect.width > window.innerWidth - 10) {
      x = Math.max(10, e.clientX - rect.width - pad);
    }
    if (y + rect.height > window.innerHeight - 10) {
      y = Math.max(10, e.clientY - rect.height - pad);
    }
    tooltip.style.left = `${x}px`;
    tooltip.style.top = `${y}px`;
  }

  function bindItem(el) {
    const name = el.childNodes[0].textContent.trim();
    const stat = itemStats[name];
    el.title = stat ? '' : 'Нажми, чтобы скопировать название';

    if (stat) {
      el.addEventListener('mouseenter', (e) => {
        tooltip.innerHTML =
          `<div class="tooltip-kind">${stat.kind}</div>` +
          `<div class="tooltip-title">${name}</div>` +
          stat.lines.map((l) => `<div class="tooltip-line">• ${l}</div>`).join('');
        tooltip.style.display = 'block';
        positionTooltip(e);
      });
      el.addEventListener('mousemove', positionTooltip);
      el.addEventListener('mouseleave', () => {
        tooltip.style.display = 'none';
      });
    }

    el.addEventListener('click', () => {
      const text = el.dataset.copy || name;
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
  }

  document.querySelectorAll('.item').forEach(bindItem);

  // Interactive Role Builders for Kiiro and Miho (with Early / Mid / Late tiers for combat)
  const BUILDER_DATA = {
    kiiro: {
      combat: {
        melee: {
          label: 'Боец ближнего боя (Скрытый / Милишник)',
          groups: [
            { title: '🟢 Начальная игра', items: [['противогаз кииро', 550], ['броня с разгрузкой кииро', 750], ['партизанская форма кииро', 1000], ['теневой ударный шарф кииро', 1000]] },
            { title: '🟡 Средняя игра', items: [['когти кииро', 1550], ['дуговой пояс-щит кииро', 1650], ['пояс-щит кииро', 1650], ['теневой ударный костюм кииро', 2000]] },
            { title: '🔴 Поздняя игра (Лейтгейм)', items: [['сабля доблести кииро', 2700], ['диадема доблести кииро', 3300], ['доспехи доблести кииро', 8000]] },
            { title: '🧠 Импланты', items: [['исцелитель', 500], ['коагулятор', 500], ['бионическая нога', 1000], ['архорука', 2500], ['Гачи грудная пластина', 3000]] }
          ]
        },
        ranged: {
          label: 'Стрелок / Снайпер',
          groups: [
            { title: '🟢 Начальная игра (оружие можно брать у других рас)', items: [['дымовые шашки кииро', 500], ['военный шлем кииро (А)', 675], ['броня с разгрузкой кииро', 750], ['реактивный ранец кииро', 750], ['защитные очки кииро', 925], ['легкая нагрудная пластина кииро', 925], ['партизанская форма кииро', 1000]] },
            { title: '🟡 Средняя игра', items: [['стелс одежда кииро', 1950], ['прототип высокоточной винтовки кииро', 2800]] },
            { title: '🔴 Поздняя игра (Лейтгейм)', items: [['диадема доблести кииро', 3300], ['доспехи доблести кииро', 8000]] },
            { title: '🧠 Импланты', items: [['бионический глаз', 1000], ['бионическая нога', 1000], ['архоглаз', 2500], ['Гачи глаз', 4000]] }
          ]
        },
        mechanitor: {
          label: 'Механитор',
          groups: [
            { title: '🟢 Начальная игра', items: [['управляющий ранец кииро', 650], ['матричная гарнитура кииро', 950]] },
            { title: '🟡 Средняя / 🔴 Поздняя игра', items: [['канальный ранец кииро', 1450], ['интеграционная гарнитура кииро', 1450]] }
          ]
        }
      },
      peaceful: {
        cook: { label: 'Повар', groups: [{ title: 'Инструменты и одежда', items: [['лопатка кииро', 400], ['кухонный нож кииро', 400], ['платье горничной кииро (стиль I)', 500], ['сумка-рюкзак кииро', 750]] }, { title: 'Импланты', items: [['гастроанализатор', 500], ['бионическая рука', 1000], ['ремни мастера', 3200]] }] },
        miner: { label: 'Шахтёр', groups: [{ title: 'Инструменты и одежда', items: [['кирка кииро', 400], ['каска шахтера кииро', 400], ['платье горничной кииро (стиль I)', 500], ['сумка-рюкзак кииро', 750]] }, { title: 'Импланты', items: [['рука-бур', 425], ['бионическая нога', 1000]] }] },
        farmer: { label: 'Фермер / Садовод', groups: [{ title: 'Инструменты и одежда', items: [['мотыга кииро', 400], ['топор кииро', 475], ['платье горничной кииро (стиль I)', 500], ['сумка-рюкзак кииро', 750]] }, { title: 'Импланты', items: [['агрорука', 425], ['бионическая нога', 1000]] }] },
        builder: { label: 'Строитель', groups: [{ title: 'Инструменты и одежда', items: [['молоток кииро', 600], ['платье горничной кииро (стиль I)', 500], ['сумка-рюкзак кииро', 750]] }, { title: 'Импланты', items: [['бионическая рука', 1000], ['архорука', 2500]] }] },
        medic: { label: 'Медик', groups: [{ title: 'Экипировка и медицина', items: [['военный шлем медика кииро', 675], ['платье горничной кииро (стиль I)', 500], ['передовые медикаменты', 50]] }, { title: 'Импланты', items: [['бионическая рука', 1000], ['бионический глаз', 1000], ['архорука', 2500]] }] },
        researcher: { label: 'Учёный', groups: [{ title: 'Одежда', items: [['белый халат кииро', 400], ['платье горничной кииро (стиль I)', 500]] }, { title: 'Импланты', items: [['нейрокалькулятор', 500], ['когнитивный стимулятор', 500], ['циркадный стимулятор', 500]] }] },
        crafter: { label: 'Ремесленник / Скульптор', groups: [{ title: 'Одежда', items: [['платье горничной кииро (стиль I)', 500], ['сумка-рюкзак кииро', 750]] }, { title: 'Импланты', items: [['когнитивный стимулятор', 500], ['бионическая рука', 1000], ['архорука', 2500], ['ремни мастера', 3200]] }] },
        handler: { label: 'Животновод', groups: [{ title: 'Одежда', items: [['платье горничной кииро (стиль I)', 500], ['сумка-рюкзак кииро', 750]] }, { title: 'Импланты', items: [['бионический язык', 500], ['бионическая нога', 1000], ['ошейник мастера', 1900]] }] },
        trader: { label: 'Торговец / Переговорщик', groups: [{ title: 'Одежда', items: [['платье горничной кииро (стиль I)', 500]] }, { title: 'Импланты и аксессуары', items: [['бионический язык', 500], ['эстетичный нос', 585], ['ошейник мастера', 1900]] }] }
      }
    },
    miho: {
      combat: {
        ranged: {
          label: 'Стрелок (Штурмовик)',
          groups: [
            { title: '🟢 Начальная игра', items: [['Охотничье ружьё михо', 550], ['Старая пехотная винтовка михо', 700], ['Тяжёлый дробовик михо', 1000], ['Военное пальто михо', 1000], ['Защитное бельё михо', 1500]] },
            { title: '🟡 Средняя игра', items: [['Карабин михо', 1500], ['Лёгкий пулемёт михо', 1950], ['Пехотная винтовка михо', 2000], ['Костюм пехотинца михо', 1800], ['Шлем пехотинца михо', 1800], ['Компьютер помощи прицеливанию михо', 2000], ['Броня пехотинца михо', 2150], ['Защитный костюм михо', 2500]] },
            { title: '🔴 Поздняя игра (Лейтгейм)', items: [['Уникальный укороченный пулемёт Михо', 3300], ['Плазменная винтовка михо', 5000], ['Тяжёлая плазменная винтовка михо', 6000], ['Ускорительная винтовка михо', 6000], ['Боевой шлем парии михо', 3500]] },
            { title: '🧠 Импланты', items: [['бионический глаз', 1000], ['бионическая нога', 1000], ['архоглаз', 2500], ['Гачи глаз', 4000]] }
          ]
        },
        sniper: {
          label: 'Снайпер',
          groups: [
            { title: '🟢 Начальная игра', items: [['Старая пехотная винтовка михо', 700], ['Военное пальто михо', 1000], ['Защитное бельё михо', 1500]] },
            { title: '🟡 Средняя игра', items: [['Уникальная крупнокалиберная винтовка Михо', 1700], ['Компьютер помощи прицеливанию михо', 2000], ['Броня пехотинца михо', 2150], ['Защитный костюм михо', 2500]] },
            { title: '🔴 Поздняя игра (Лейтгейм)', items: [['Адронная винтовка михо', 4000], ['Ускорительная винтовка михо', 6000], ['Боевой шлем парии михо', 3500]] },
            { title: '🧠 Импланты', items: [['бионический глаз', 1000], ['архоглаз', 2500], ['архонога', 2500], ['Гачи глаз', 4000]] }
          ]
        },
        melee: {
          label: 'Боец ближнего боя',
          groups: [
            { title: '🟢 Начальная игра', items: [['Силовой молот михо', 800], ['Военное пальто михо', 1000], ['Защитное бельё михо', 1500]] },
            { title: '🟡 Средняя игра', items: [['Одати михо', 2550], ['Силовой коготь михо', 2650], ['Элитный шлем пехотинца михо', 2000], ['Визор михо', 2500]] },
            { title: '🔴 Поздняя игра (Лейтгейм)', items: [['Плазменный одати михо', 3600], ['Боевой костюм парии михо', 5500], ['Тяжёлая броня с экзоскелетом михо', 6950]] },
            { title: '🧠 Импланты', items: [['исцелитель', 500], ['коагулятор', 500], ['бионическая нога', 1000], ['архорука', 2500], ['Гачи грудная пластина', 3000]] }
          ]
        },
        psycaster: {
          label: 'Псикастер (Маг)',
          groups: [
            { title: '🟢 Начальная игра', items: [['Элтекс-бельё михо', 800], ['Элтекс-маска михо', 1000], ['Племенное элтекс-бельё михо', 1000]] },
            { title: '🟡 Средняя игра', items: [['Элтекс-посох (А)', 2000], ['Элтекс-посох (Б)', 2000], ['Колдовской колпак михо', 1950], ['Плащ колдуньи михо', 2000], ['Элтекс-одеяние михо (Хранилище энтропии)', 2000], ['Элтекс-одеяние михо (Тайный щит)', 2700]] },
            { title: '🔴 Поздняя игра (Лейтгейм)', items: [['Элтекс-секира', 3200], ['Адронная винтовка михо', 4000], ['Небесное одеяние михо', 4000]] },
            { title: '🧠 Импланты и расходники', items: [['Чай из солнцецвета', 8], ['Отвар из солнцецвета', 75], ['пси-сенсибилизатор', 750], ['пси-гармонайзер', 750], ['нейроформер пси-связи', 1200]] }
          ]
        },
        mechanitor: {
          label: 'Танк / Механитор',
          groups: [
            { title: '🟡 Средняя игра', items: [['Броня пехотинца михо', 2150], ['Шлем пехотинца михо', 1800]] },
            { title: '🔴 Поздняя игра (Лейтгейм)', items: [['Экзоскелет механатора михо', 5100], ['Тяжёлая броня с экзоскелетом михо', 6950]] }
          ]
        }
      },
      peaceful: {
        miner: { label: 'Шахтёр', groups: [{ title: 'Инструменты и броня', items: [['Силовой молот михо', 800], ['Тяжёлая броня с экзоскелетом михо', 6950]] }, { title: 'Импланты', items: [['рука-бур', 425], ['бионическая нога', 1000]] }] },
        farmer: { label: 'Фермер / Садовод', groups: [{ title: 'Инструменты', items: [['Силовой коготь михо', 2650]] }, { title: 'Импланты', items: [['агрорука', 425], ['бионическая нога', 1000]] }] },
        builder: { label: 'Строитель', groups: [{ title: 'Инструменты и броня', items: [['Гвоздестрел михо', 1050], ['Тяжёлая броня с экзоскелетом михо', 6950]] }, { title: 'Импланты', items: [['бионическая рука', 1000], ['архорука', 2500]] }] },
        trader: { label: 'Торговец / Переговорщик', groups: [{ title: 'Одежда', items: [['Элтекс-маска михо', 1000], ['Элтекс-мундир офицера михо', 2000], ['Элтекс-фуражка офицера михо', 2000]] }, { title: 'Импланты', items: [['бионический язык', 500], ['ошейник мастера', 1900]] }] },
        cook: { label: 'Повар', groups: [{ title: 'Импланты и экипировка', items: [['гастроанализатор', 500], ['бионическая рука', 1000], ['ремни мастера', 3200]] }] },
        researcher: { label: 'Учёный', groups: [{ title: 'Импланты и экипировка', items: [['нейрокалькулятор', 500], ['когнитивный стимулятор', 500], ['циркадный стимулятор', 500], ['ремни мастера', 3200]] }] },
        crafter: { label: 'Ремесленник / Скульптор', groups: [{ title: 'Импланты и экипировка', items: [['когнитивный стимулятор', 500], ['бионическая рука', 1000], ['архорука', 2500], ['ремни мастера', 3200]] }] },
        medic: { label: 'Медик', groups: [{ title: 'Импланты и медицина', items: [['передовые медикаменты', 50], ['бионическая рука', 1000], ['бионический глаз', 1000], ['архорука', 2500]] }] },
        handler: { label: 'Животновод', groups: [{ title: 'Импланты и экипировка', items: [['бионический язык', 500], ['бионическая нога', 1000], ['ошейник мастера', 1900]] }] }
      }
    }
  };

  document.querySelectorAll('.builder').forEach((builderEl) => {
    const race = builderEl.dataset.race;
    const typeSel = builderEl.querySelector('.builder-type');
    const roleSel = builderEl.querySelector('.builder-role');
    const resultEl = builderEl.querySelector('.builder-result');

    function populateRoles() {
      const roles = BUILDER_DATA[race][typeSel.value];
      roleSel.innerHTML = Object.entries(roles)
        .map(([k, v]) => `<option value="${k}">${v.label}</option>`)
        .join('');
      renderResult();
    }

    function renderResult() {
      const roleData = BUILDER_DATA[race][typeSel.value][roleSel.value];
      if (!roleData) return;
      resultEl.innerHTML = roleData.groups.map((g) => {
        const chips = g.items.map(([name, price]) =>
          `<span class="item">${name}</span><span class="price">${price}</span>`
        ).join(' ');
        return `<div class="builder-group"><span class="builder-group-label">${g.title}:</span>${chips}</div>`;
      }).join('');
      resultEl.querySelectorAll('.item').forEach(bindItem);
    }

    typeSel.addEventListener('change', populateRoles);
    roleSel.addEventListener('change', renderResult);
    populateRoles();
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

      const builder = sec.querySelector('.builder');
      if (builder && BUILDER_DATA[builder.dataset.race]) {
        const raceData = BUILDER_DATA[builder.dataset.race];
        let foundMatch = null;
        for (const [tKey, roles] of Object.entries(raceData)) {
          for (const [rKey, rObj] of Object.entries(roles)) {
            const hit = rObj.groups.some((g) => g.items.some(([n]) => n.toLowerCase().includes(q)));
            if (hit) {
              secMatches++;
              if (!foundMatch) foundMatch = [tKey, rKey];
            }
          }
        }
        if (foundMatch) {
          const typeSel = builder.querySelector('.builder-type');
          const roleSel = builder.querySelector('.builder-role');
          typeSel.value = foundMatch[0];
          typeSel.dispatchEvent(new Event('change'));
          roleSel.value = foundMatch[1];
          roleSel.dispatchEvent(new Event('change'));
        }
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
