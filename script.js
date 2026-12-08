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

  // Accent toggle (Cruesoe Gold <-> Vanilla UI+ Cyan)
  const savedAccent = localStorage.getItem('rc_wiki_accent') || 'gold';
  if (savedAccent === 'cyan') {
    document.documentElement.setAttribute('data-accent', 'cyan');
    themeBtn.textContent = 'ACCENT: CYAN';
  } else {
    themeBtn.textContent = 'ACCENT: GOLD';
  }

  themeBtn.addEventListener('click', () => {
    const isCyan = document.documentElement.getAttribute('data-accent') === 'cyan';
    if (isCyan) {
      document.documentElement.removeAttribute('data-accent');
      localStorage.setItem('rc_wiki_accent', 'gold');
      themeBtn.textContent = 'ACCENT: GOLD';
    } else {
      document.documentElement.setAttribute('data-accent', 'cyan');
      localStorage.setItem('rc_wiki_accent', 'cyan');
      themeBtn.textContent = 'ACCENT: CYAN';
    }
  });

  // Press '/' to focus search
  document.addEventListener('keydown', (e) => {
    if (e.key === '/' && document.activeElement !== searchInput) {
      e.preventDefault();
      searchInput.focus();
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

  // Tabs switching
  const tabBtns = Array.from(document.querySelectorAll('.tab-btn'));
  const tabPanels = Array.from(document.querySelectorAll('.tab-panel'));
  let activeTab = 'guide';

  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeTab = btn.dataset.tab;
      tabBtns.forEach((b) => b.classList.toggle('active', b === btn));
      tabPanels.forEach((p) => p.classList.toggle('active', p.id === `tab-${activeTab}`));
      runSearch();
    });
  });

  // Render Traits & Implants Catalogs
  const traitsData = window.TRAITS_CATALOG || [];
  const implantsData = window.IMPLANTS_CATALOG || [];
  const traitsCountEl = document.getElementById('traitsCount');
  const implantsCountEl = document.getElementById('implantsCount');
  const traitsGrid = document.getElementById('traitsGrid');
  const implantsGrid = document.getElementById('implantsGrid');
  const traitModFilter = document.getElementById('traitModFilter');
  const implantBodyFilter = document.getElementById('implantBodyFilter');
  const implantModFilter = document.getElementById('implantModFilter');
  const implantShopFilter = document.getElementById('implantShopFilter');

  if (traitsCountEl) traitsCountEl.textContent = traitsData.length;
  if (implantsCountEl) implantsCountEl.textContent = implantsData.length;

  function fillModSelect(sel, data, allLabel) {
    if (!sel) return;
    sel.innerHTML = `<option value="all">${allLabel} (${data.length})</option>`;
    const counts = {};
    data.forEach((d) => {
      counts[d.mod] = (counts[d.mod] || 0) + 1;
    });
    Object.keys(counts).sort().forEach((m) => {
      const opt = document.createElement('option');
      opt.value = m;
      opt.textContent = `${m} (${counts[m]})`;
      sel.appendChild(opt);
    });
  }
  fillModSelect(traitModFilter, traitsData, 'Все моды');
  fillModSelect(implantModFilter, implantsData, 'Все моды');

  if (implantBodyFilter) {
    implantBodyFilter.innerHTML = `<option value="all">Все части тела (${implantsData.length})</option>`;
    const partCounts = {};
    implantsData.forEach((im) => {
      (im.bodyParts || []).forEach((p) => {
        partCounts[p] = (partCounts[p] || 0) + 1;
      });
    });
    Object.keys(partCounts).sort().forEach((p) => {
      const opt = document.createElement('option');
      opt.value = p;
      opt.textContent = `${p} (${partCounts[p]})`;
      implantBodyFilter.appendChild(opt);
    });
  }

  if (implantShopFilter) {
    const inShopCount = implantsData.filter((im) => im.price).length;
    implantShopFilter.innerHTML =
      `<option value="all">Все импланты (${implantsData.length})</option>` +
      `<option value="shop">Можно заказать (${inShopCount})</option>`;
  }

  function getModClass(mod) {
    const m = (mod || '').toLowerCase();
    if (m === 'core') return 'mod-core';
    if (m === 'royalty') return 'mod-royalty';
    if (m === 'biotech') return 'mod-biotech';
    if (m === 'ideology') return 'mod-ideology';
    if (m === 'anomaly') return 'mod-anomaly';
    if (m === 'odyssey') return 'mod-odyssey';
    return 'mod-other';
  }

  // Modal logic
  const detailModal = document.getElementById('detailModal');
  const modalTopTitle = document.getElementById('modalTopTitle');
  const modalBody = document.getElementById('modalBody');
  const modalClose = document.getElementById('modalClose');

  function closeModal() {
    if (!detailModal) return;
    detailModal.classList.remove('open');
    detailModal.setAttribute('aria-hidden', 'true');
  }
  if (modalClose) modalClose.addEventListener('click', closeModal);
  if (detailModal) {
    detailModal.addEventListener('click', (e) => {
      if (e.target === detailModal) closeModal();
    });
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
  });

  function openImplantModal(im) {
    if (!detailModal) return;
    modalTopTitle.textContent = im.name;
    const modCls = getModClass(im.mod);
    const priceHtml = im.price
      ? `<div class="cat-tags"><span class="item">${im.name}</span><span class="price">${im.price} серебра</span></div>`
      : '';
    const effTag = im.efficiency !== null && im.efficiency !== undefined
      ? `<span class="tag-pill eff">Эффективность части тела: ${im.efficiency}%</span>` : '';
    const effList = im.effects.length
      ? `<div><div class="modal-section-title">Эффекты</div><ul class="cat-list">${im.effects.map((e) => `<li>${e}</li>`).join('')}</ul></div>`
      : '';
    const partsHtml = im.bodyParts && im.bodyParts.length
      ? `<div><div class="modal-section-title">Совместимые части тела (${im.bodyParts.length})</div><div class="modal-recipe-box"><div class="modal-recipe-name">${im.recipeLabel || 'Вживление'}</div><div class="cat-tags">${im.bodyParts.map((bp) => `<span class="tag-pill slot">${bp}</span>`).join('')}</div></div></div>`
      : '';
    const stStr = im.stations && im.stations.length ? ` (${im.stations.join(', ')})` : '';
    const obtainWay = im.price
      ? `не крафтится — можно купить в магазине RimConnect (${im.price} серебра), у торговцев или в наградах за квесты`
      : `не крафтится — можно получить у торговцев, в наградах за квесты или в событиях`;
    const craftHtml = im.craft.length
      ? `<div><div class="modal-section-title">Крафт${stStr}</div><div class="cat-craft">${im.craft.join(' + ')}</div></div>`
      : `<div><div class="modal-section-title">Получение</div><div class="cat-desc">${obtainWay}</div></div>`;

    const iconHtml = im.icon ? `<img class="modal-icon" src="${im.icon}" alt="">` : '';
    modalBody.innerHTML = `
      <div class="cat-title-wrap">
        ${iconHtml}
        <div class="cat-tags">
          <span class="mod-badge ${modCls}">📦 ${im.mod}</span>
          ${effTag}
          <span class="tag-pill">${im.tech}</span>
        </div>
      </div>
      ${priceHtml}
      ${im.desc ? `<div class="cat-desc">${im.desc}</div>` : ''}
      ${effList}
      ${partsHtml}
      ${craftHtml}
      <div class="modal-defname">${im.defName}</div>
    `;
    modalBody.querySelectorAll('.item').forEach(bindItem);
    detailModal.classList.add('open');
    detailModal.setAttribute('aria-hidden', 'false');
  }

  function openTraitModal(t) {
    if (!detailModal) return;
    modalTopTitle.textContent = t.name;
    const modCls = getModClass(t.mod);
    const effList = t.effects.length
      ? `<div><div class="modal-section-title">Эффекты и характеристики</div><ul class="cat-list">${t.effects.map((e) => `<li>${e}</li>`).join('')}</ul></div>`
      : '';
    const confHtml = t.conflicts.length
      ? `<div><div class="modal-section-title">Конфликтует с (${t.conflicts.length})</div><div class="cat-tags">${t.conflicts.map((c) => `<span class="tag-pill">${c}</span>`).join('')}</div></div>`
      : '';

    modalBody.innerHTML = `
      <div class="cat-tags">
        <span class="mod-badge ${modCls}">📦 ${t.mod}</span>
      </div>
      ${t.desc ? `<div class="cat-desc">${t.desc}</div>` : ''}
      ${effList}
      ${confHtml}
      <div class="modal-defname">${t.defName}</div>
    `;
    detailModal.classList.add('open');
    detailModal.setAttribute('aria-hidden', 'false');
  }

  function renderTraits(q) {
    if (!traitsGrid) return;
    const modVal = traitModFilter ? traitModFilter.value : 'all';
    const filtered = traitsData.filter((t) => {
      if (modVal !== 'all' && t.mod !== modVal) return false;
      if (!q) return true;
      return (t.name + ' ' + t.desc + ' ' + t.effects.join(' ') + ' ' + t.mod).toLowerCase().includes(q);
    });
    traitsGrid.innerHTML = filtered.map((t, i) => {
      const modCls = getModClass(t.mod);
      const effHtml = t.effects.length
        ? `<ul class="cat-list">${t.effects.slice(0, 4).map((e) => `<li>${e}</li>`).join('')}</ul>`
        : '';
      return `<article class="cat-card" data-tidx="${i}">
        <div class="cat-card-head">
          <span class="cat-card-title">${t.name}</span>
          <span class="mod-badge ${modCls}">📦 ${t.mod}</span>
        </div>
        ${t.desc ? `<div class="cat-desc cat-desc-clamp">${t.desc}</div>` : ''}
        ${effHtml}
        <div class="cat-card-footer"><span class="cat-more">Подробнее →</span></div>
      </article>`;
    }).join('');
    traitsGrid.querySelectorAll('.cat-card').forEach((card, i) => {
      card.addEventListener('click', () => openTraitModal(filtered[i]));
    });
    return filtered.length;
  }

  function renderImplants(q) {
    if (!implantsGrid) return;
    const bodyVal = implantBodyFilter ? implantBodyFilter.value : 'all';
    const modVal = implantModFilter ? implantModFilter.value : 'all';
    const shopVal = implantShopFilter ? implantShopFilter.value : 'all';
    const filtered = implantsData.filter((im) => {
      if (bodyVal !== 'all' && !(im.bodyParts || []).includes(bodyVal)) return false;
      if (modVal !== 'all' && im.mod !== modVal) return false;
      if (shopVal === 'shop' && !im.price) return false;
      if (!q) return true;
      return (im.name + ' ' + im.slot + ' ' + im.effects.join(' ') + ' ' + im.craft.join(' ') + ' ' + im.mod).toLowerCase().includes(q);
    });
    implantsGrid.innerHTML = filtered.map((im) => {
      const modCls = getModClass(im.mod);
      const copyBtn = im.price
        ? `<button type="button" class="copy-icon-btn" data-copy="${im.name.replace(/"/g, '&quot;')}" title="Копировать название">⧉</button>`
        : '';
      const rightHtml = im.price
        ? `<span class="price">${im.price}</span>`
        : `<span class="out-of-stock">Нет в наличии</span>`;
      const slotTag = im.slot ? `<span class="tag-pill slot">${im.slot}</span>` : '';
      const effTag = im.efficiency !== null && im.efficiency !== undefined
        ? `<span class="tag-pill eff">Эффективность части тела: ${im.efficiency}%</span>` : '';
      const techTag = `<span class="tag-pill">${im.tech}</span>`;
      const iconHtml = im.icon ? `<img class="implant-icon" src="${im.icon}" alt="" loading="lazy">` : '';
      return `<article class="cat-card ${im.price ? 'has-shop' : ''}">
        <div class="cat-card-head">
          <div class="cat-title-wrap">
            ${iconHtml}
            <span class="cat-card-title">${im.name}</span>
            ${copyBtn}
          </div>
          ${rightHtml}
        </div>
        <div class="cat-tags">
          <span class="mod-badge ${modCls}">📦 ${im.mod}</span>
          ${slotTag}
          ${effTag}
          ${techTag}
        </div>
        ${im.desc ? `<div class="cat-desc cat-desc-clamp">${im.desc}</div>` : ''}
        <div class="cat-card-footer"><span class="cat-more">Подробнее →</span></div>
      </article>`;
    }).join('');
    implantsGrid.querySelectorAll('.copy-icon-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const text = btn.dataset.copy;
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
    implantsGrid.querySelectorAll('.cat-card').forEach((card, i) => {
      card.addEventListener('click', () => openImplantModal(filtered[i]));
    });
    return filtered.length;
  }

  if (traitModFilter) traitModFilter.addEventListener('change', runSearch);
  if (implantBodyFilter) implantBodyFilter.addEventListener('change', runSearch);
  if (implantModFilter) implantModFilter.addEventListener('change', runSearch);
  if (implantShopFilter) implantShopFilter.addEventListener('change', runSearch);

  // Live filter search across active tab
  function runSearch() {
    const q = searchInput.value.trim().toLowerCase();
    clearBtn.style.display = q ? 'block' : 'none';

    if (activeTab === 'traits') {
      const cnt = renderTraits(q);
      searchStatus.style.display = q ? 'block' : 'none';
      if (q) searchStatus.textContent = `> ЧЕРТЫ // ПО ЗАПРОСУ "${searchInput.value.trim()}" НАЙДЕНО: ${cnt}`;
      return;
    }

    if (activeTab === 'implants-cat') {
      const cnt = renderImplants(q);
      searchStatus.style.display = q ? 'block' : 'none';
      if (q) searchStatus.textContent = `> ИМПЛАНТЫ // ПО ЗАПРОСУ "${searchInput.value.trim()}" НАЙДЕНО: ${cnt}`;
      return;
    }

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

  renderTraits('');
  renderImplants('');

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
