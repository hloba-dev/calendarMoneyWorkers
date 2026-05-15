(function () {
  const WORKERS = [
    { key: 'sergey', label: 'Сергей' },
    { key: 'nikita', label: 'Никита' },
    { key: 'anton', label: 'Антон' },
  ];

  const MONTH_NAMES = [
    'Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
    'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь',
  ];

  const WEEKDAY_SHORT = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];

  const calendarEl = document.getElementById('calendar');
  const monthLabelEl = document.getElementById('month-label');
  const prevBtn = document.getElementById('prev-month');
  const nextBtn = document.getElementById('next-month');
  const todayBtn = document.getElementById('today-btn');

  const today = new Date();
  let view = { year: today.getFullYear(), month: today.getMonth() + 1 };
  let dataCache = {};

  function pad(n) { return String(n).padStart(2, '0'); }
  function isoDate(y, m, d) { return `${y}-${pad(m)}-${pad(d)}`; }

  function daysInMonth(y, m) {
    return new Date(y, m, 0).getDate();
  }

  function weekdayMondayFirst(y, m, d) {
    const wd = new Date(y, m - 1, d).getDay();
    return (wd + 6) % 7;
  }

  async function loadMonth(year, month) {
    const res = await fetch(`/api/month?year=${year}&month=${month}`, {
      headers: { 'Accept': 'application/json' },
    });
    if (res.status === 401) { window.location.href = '/login'; return null; }
    if (!res.ok) throw new Error('Failed to load month');
    return res.json();
  }

  async function toggleWorker(date, worker, value) {
    const res = await fetch('/api/toggle', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ date, worker, value }),
    });
    if (res.status === 401) { window.location.href = '/login'; return null; }
    if (!res.ok) throw new Error('Failed to toggle');
    return res.json();
  }

  function render() {
    const { year, month } = view;
    monthLabelEl.textContent = `${MONTH_NAMES[month - 1]} ${year}`;

    const totalDays = daysInMonth(year, month);
    const firstOffset = weekdayMondayFirst(year, month, 1);

    const isMobile = window.matchMedia('(max-width: 640px)').matches;
    calendarEl.innerHTML = '';

    if (!isMobile) {
      for (let i = 0; i < firstOffset; i++) {
        const empty = document.createElement('div');
        empty.className = 'day empty';
        calendarEl.appendChild(empty);
      }
    }

    const todayIso = isoDate(today.getFullYear(), today.getMonth() + 1, today.getDate());

    for (let d = 1; d <= totalDays; d++) {
      const date = isoDate(year, month, d);
      const dayData = dataCache[date] || { sergey: false, nikita: false, anton: false };
      const jsWeekday = new Date(year, month - 1, d).getDay();
      const isWeekend = jsWeekday === 0 || jsWeekday === 6;

      const dayEl = document.createElement('div');
      dayEl.className = 'day';
      if (isWeekend) dayEl.classList.add('weekend');
      if (date === todayIso) dayEl.classList.add('today');

      const count = WORKERS.reduce((acc, w) => acc + (dayData[w.key] ? 1 : 0), 0);

      const header = document.createElement('div');
      header.className = 'day-header';
      header.setAttribute('data-weekday', WEEKDAY_SHORT[jsWeekday]);
      header.innerHTML = `<span class="day-number">${d}</span><span class="day-count">${count}/3</span>`;
      dayEl.appendChild(header);

      const workersBox = document.createElement('div');
      workersBox.className = 'workers';
      for (const w of WORKERS) {
        const checked = !!dayData[w.key];
        const label = document.createElement('label');
        label.className = 'worker' + (checked ? ' checked' : '');
        label.innerHTML = `
          <input type="checkbox" data-date="${date}" data-worker="${w.key}" ${checked ? 'checked' : ''} />
          <span>${w.label}</span>
        `;
        workersBox.appendChild(label);
      }
      dayEl.appendChild(workersBox);

      calendarEl.appendChild(dayEl);
    }
  }

  async function refresh() {
    const { year, month } = view;
    try {
      const data = await loadMonth(year, month);
      if (!data) return;
      dataCache = data.days || {};
      render();
    } catch (e) {
      console.error(e);
      calendarEl.innerHTML = '<div style="padding:16px;color:#991b1b;">Не удалось загрузить данные</div>';
    }
  }

  calendarEl.addEventListener('change', async (e) => {
    const input = e.target;
    if (!(input instanceof HTMLInputElement) || input.type !== 'checkbox') return;
    const date = input.dataset.date;
    const worker = input.dataset.worker;
    const value = input.checked;
    input.disabled = true;
    try {
      const updated = await toggleWorker(date, worker, value);
      if (!updated) return;
      dataCache[date] = {
        sergey: updated.sergey,
        nikita: updated.nikita,
        anton: updated.anton,
      };
      const label = input.closest('.worker');
      if (label) label.classList.toggle('checked', value);
      const dayEl = input.closest('.day');
      if (dayEl) {
        const count = (updated.sergey ? 1 : 0) + (updated.nikita ? 1 : 0) + (updated.anton ? 1 : 0);
        const counter = dayEl.querySelector('.day-count');
        if (counter) counter.textContent = `${count}/3`;
      }
    } catch (err) {
      console.error(err);
      input.checked = !value;
      alert('Не удалось сохранить. Попробуйте ещё раз.');
    } finally {
      input.disabled = false;
    }
  });

  prevBtn.addEventListener('click', () => {
    view.month -= 1;
    if (view.month < 1) { view.month = 12; view.year -= 1; }
    refresh();
  });

  nextBtn.addEventListener('click', () => {
    view.month += 1;
    if (view.month > 12) { view.month = 1; view.year += 1; }
    refresh();
  });

  todayBtn.addEventListener('click', () => {
    view = { year: today.getFullYear(), month: today.getMonth() + 1 };
    refresh();
  });

  let resizeTimer = null;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(render, 120);
  });

  refresh();
})();
