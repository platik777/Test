import { formatDateWithMoment } from './date-formatter.js';

let userId = null;

function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  if (!container) return;
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `<span>${message}</span><button class="toast-close" aria-label="Закрыть">&times;</button>`;
  const close = () => {
    toast.style.animation = 'toast-out 0.3s forwards';
    setTimeout(() => toast.parentNode?.removeChild(toast), 300);
  };
  toast.querySelector('.toast-close').addEventListener('click', close);
  container.appendChild(toast);
  setTimeout(close, 3500);
}

async function apiFetch(url, options = {}) {
  const res = await fetch(url, { credentials: 'include', ...options });
  if (res.status === 401) {
    window.location.href = '/login';
    throw new Error('Unauthorized');
  }
  if (res.status === 403) {
    showToast('Доступ запрещён', 'error');
    throw new Error('Forbidden');
  }
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.message || `HTTP ${res.status}`);
  }
  return res.json();
}

async function loadProfile() {
  console.log('Загружаем профиль пользователя...');
  const user = await apiFetch(`/api/users/${userId}`);
  document.getElementById('profile-name').value = user.name || '';
  document.getElementById('profile-email').value = user.email || '';
  console.log('Профиль загружен');
}

function initProfileForm() {
  const form = document.getElementById('profile-form');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const errorEl = document.getElementById('profile-error');
    errorEl.style.display = 'none';

    const name = document.getElementById('profile-name').value.trim();

    try {
      await apiFetch(`/api/users/${userId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name }),
      });
      showToast('Имя обновлено', 'success');
    } catch (err) {
      errorEl.textContent = err.message;
      errorEl.style.display = 'block';
    }
  });
}

function initEmailForm() {
  const form = document.getElementById('email-form');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const errorEl = document.getElementById('email-error');
    errorEl.style.display = 'none';

    const email = document.getElementById('profile-email').value.trim();

    try {
      const res = await fetch('/profile/change-email', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      if (res.status === 401) { window.location.href = '/login'; return; }

      const data = await res.json();

      if (!res.ok) {
        errorEl.textContent = data.message || 'Ошибка при смене email';
        errorEl.style.display = 'block';
        return;
      }

      showToast('Email успешно изменён', 'success');
    } catch (err) {
      errorEl.textContent = err.message;
      errorEl.style.display = 'block';
    }
  });
}

function initPasswordForm() {
  const form = document.getElementById('password-form');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const errorEl = document.getElementById('password-error');
    errorEl.style.display = 'none';

    const password = document.getElementById('profile-password').value;
    const confirm = document.getElementById('profile-password-confirm').value;

    if (password !== confirm) {
      errorEl.textContent = 'Пароли не совпадают';
      errorEl.style.display = 'block';
      return;
    }

    try {
      const res = await fetch('/profile/change-password', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });

      if (res.status === 401) { window.location.href = '/login'; return; }

      const data = await res.json();

      if (!res.ok) {
        errorEl.textContent = data.message || 'Ошибка при смене пароля';
        errorEl.style.display = 'block';
        return;
      }

      showToast('Пароль успешно изменён', 'success');
      form.reset();
    } catch (err) {
      errorEl.textContent = err.message;
      errorEl.style.display = 'block';
    }
  });
}

const STATUS_LABELS = {
  PENDING: 'Ожидает подтверждения',
  CONFIRMED: 'Подтверждена',
  COMPLETED: 'Завершена',
  CANCELLED: 'Отменена',
};

async function loadAppointments() {
  console.log('Загружаем записи на приём...');
  const container = document.getElementById('appointments-list');
  const data = await apiFetch(`/api/users/${userId}/appointments?page=1&limit=20`);
  const items = data.data || [];

  if (items.length === 0) {
    container.innerHTML = '<p>У вас пока нет записей на приём.</p>';
    return;
  }

  const template = document.getElementById('appointment-row-template');
  const table = document.createElement('table');
  table.className = 'pricing-table';
  table.innerHTML = `
        <thead class="table-header">
            <tr class="table-header-row">
                <th class="table-header-cell">Специалист</th>
                <th class="table-header-cell">Услуга</th>
                <th class="table-header-cell">Дата</th>
                <th class="table-header-cell">Статус</th>
            </tr>
        </thead>
        <tbody class="table-body" id="appointments-tbody"></tbody>
    `;
  container.innerHTML = '';
  container.appendChild(table);

  const tbody = document.getElementById('appointments-tbody');
  items.forEach(ap => {
    const row = template.content.cloneNode(true);
    row.querySelector('.appointment-specialist').textContent = ap.specialistName || '—';
    row.querySelector('.appointment-service').textContent = ap.serviceType || '—';
    row.querySelector('.appointment-date').textContent = ap.scheduledAt
      ? formatDateWithMoment(ap.scheduledAt)
      : '—';
    row.querySelector('.appointment-status').textContent =
      STATUS_LABELS[ap.status] || ap.status || '—';
    tbody.appendChild(row);
  });

  console.log(`Загружено ${items.length} записей`);
}

async function loadReviews() {
  console.log('Загружаем отзывы пользователя...');
  const container = document.getElementById('reviews-list');
  const data = await apiFetch(`/api/users/${userId}/reviews?page=1&limit=20`);
  const items = data.data || [];

  if (items.length === 0) {
    container.innerHTML = '<p>У вас пока нет отзывов.</p>';
    return;
  }

  const template = document.getElementById('review-row-template');
  const table = document.createElement('table');
  table.className = 'pricing-table';
  table.innerHTML = `
        <thead class="table-header">
            <tr class="table-header-row">
                <th class="table-header-cell">Оценка</th>
                <th class="table-header-cell">Комментарий</th>
                <th class="table-header-cell">Дата</th>
            </tr>
        </thead>
        <tbody class="table-body" id="reviews-tbody"></tbody>
    `;
  container.innerHTML = '';
  container.appendChild(table);

  const tbody = document.getElementById('reviews-tbody');
  items.forEach(rv => {
    const row = template.content.cloneNode(true);
    const stars = '⭐'.repeat(rv.rating || 0);
    row.querySelector('.review-rating').textContent = `${stars} (${rv.rating}/5)`;
    row.querySelector('.review-comment').textContent = rv.text || '—';
    row.querySelector('.review-date').textContent = rv.createdAt
      ? formatDateWithMoment(rv.createdAt)
      : '—';
    tbody.appendChild(row);
  });

  console.log(`Загружено ${items.length} отзывов`);
}

export function initProfile() {
  const root = document.getElementById('profile-root');
  if (!root) return;

  userId = root.dataset.userId;
  if (!userId) {
    console.error('userId не найден в data-атрибуте');
    return;
  }

  console.log('Инициализация личного кабинета для userId:', userId);

  initProfileForm();
  initEmailForm();
  initPasswordForm();

  Promise.all([
    loadProfile(),
    loadAppointments(),
    loadReviews(),
  ]).catch(err => console.error('Ошибка загрузки данных профиля:', err));
}
