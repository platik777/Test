import { formatDateWithMoment } from './date-formatter.js';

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
  if (res.status === 401) { window.location.href = '/login'; throw new Error('Unauthorized'); }
  if (res.status === 403) { showToast('Доступ запрещён', 'error'); throw new Error('Forbidden'); }
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.message || `HTTP ${res.status}`);
  }
  return res.json();
}

function showError(containerId, message) {
  const el = document.getElementById(containerId);
  if (!el) return;
  el.textContent = message;
  el.style.display = 'block';
}

function hideError(containerId) {
  const el = document.getElementById(containerId);
  if (el) el.style.display = 'none';
}

function initTabs() {
  const tabs = document.querySelectorAll('.admin-tab');
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      document.querySelectorAll('.admin-section').forEach(s => s.style.display = 'none');
      const section = document.getElementById(`tab-${tab.dataset.tab}`);
      if (section) section.style.display = 'block';
    });
  });
}

async function loadUsers() {
  console.log('Загружаем список пользователей...');
  hideError('users-error');
  const container = document.getElementById('users-list');

  const data = await apiFetch('/api/users?page=1&limit=50');
  const items = data.data || [];

  if (items.length === 0) {
    container.innerHTML = '<p>Пользователей не найдено.</p>';
    return;
  }

  const template = document.getElementById('user-row-template');
  const table = document.createElement('table');
  table.className = 'pricing-table';
  table.innerHTML = `
        <thead class="table-header">
            <tr class="table-header-row">
                <th class="table-header-cell">Имя</th>
                <th class="table-header-cell">Email</th>
                <th class="table-header-cell">Роль</th>
                <th class="table-header-cell">Действия</th>
            </tr>
        </thead>
        <tbody class="table-body" id="users-tbody"></tbody>
    `;
  container.innerHTML = '';
  container.appendChild(table);

  const tbody = document.getElementById('users-tbody');
  items.forEach(user => {
    const row = template.content.cloneNode(true);
    row.querySelector('.user-name').textContent = user.name;
    row.querySelector('.user-email').textContent = user.email;
    row.querySelector('.user-role').textContent = user.role;
    const btn = row.querySelector('.delete-btn');
    btn.dataset.id = user.id;
    btn.addEventListener('click', () => deleteUser(user.id));
    tbody.appendChild(row);
  });

  console.log(`Загружено ${items.length} пользователей`);
}

async function deleteUser(id) {
  if (!confirm('Удалить пользователя? Это действие необратимо.')) return;
  try {
    await apiFetch(`/api/users/${id}`, { method: 'DELETE' });
    showToast('Пользователь удалён', 'error');
    await loadUsers();
  } catch (err) {
    showError('users-error', err.message);
  }
}

const STATUS_LABELS = {
  PENDING: 'Ожидает', CONFIRMED: 'Подтверждена',
  COMPLETED: 'Завершена', CANCELLED: 'Отменена',
};

async function loadAdminAppointments() {
  console.log('Загружаем все записи на приём...');
  hideError('appointments-error');
  const container = document.getElementById('admin-appointments-list');

  const data = await apiFetch('/api/appointments?page=1&limit=50');
  const items = data.data || [];

  if (items.length === 0) {
    container.innerHTML = '<p>Записей не найдено.</p>';
    return;
  }

  const template = document.getElementById('appointment-row-template');
  const table = document.createElement('table');
  table.className = 'pricing-table';
  table.innerHTML = `
        <thead class="table-header">
            <tr class="table-header-row">
                <th class="table-header-cell">Клиент</th>
                <th class="table-header-cell">Специалист</th>
                <th class="table-header-cell">Услуга</th>
                <th class="table-header-cell">Статус</th>
                <th class="table-header-cell">Действия</th>
            </tr>
        </thead>
        <tbody class="table-body" id="admin-appointments-tbody"></tbody>
    `;
  container.innerHTML = '';
  container.appendChild(table);

  const tbody = document.getElementById('admin-appointments-tbody');
  items.forEach(ap => {
    const row = template.content.cloneNode(true);
    row.querySelector('.ap-client').textContent = ap.clientName || '—';
    row.querySelector('.ap-specialist').textContent = ap.specialistName || '—';
    row.querySelector('.ap-service').textContent = ap.serviceType || '—';
    row.querySelector('.ap-status').textContent = STATUS_LABELS[ap.status] || ap.status || '—';
    const btn = row.querySelector('.delete-btn');
    btn.dataset.id = ap.id;
    btn.addEventListener('click', () => deleteAppointment(ap.id));
    tbody.appendChild(row);
  });

  console.log(`Загружено ${items.length} записей`);
}

async function deleteAppointment(id) {
  if (!confirm('Удалить запись на приём?')) return;
  try {
    await apiFetch(`/api/appointments/${id}`, { method: 'DELETE' });
    showToast('Запись удалена', 'error');
    await loadAdminAppointments();
  } catch (err) {
    showError('appointments-error', err.message);
  }
}

async function loadSpecialists() {
  console.log('Загружаем специалистов...');
  hideError('specialists-error');
  const container = document.getElementById('specialists-list');

  const data = await apiFetch('/api/specialists?page=1&limit=50');
  const items = data.data || [];

  if (items.length === 0) {
    container.innerHTML = '<p>Специалистов не найдено.</p>';
    return;
  }

  const template = document.getElementById('specialist-row-template');
  const table = document.createElement('table');
  table.className = 'pricing-table';
  table.innerHTML = `
        <thead class="table-header">
            <tr class="table-header-row">
                <th class="table-header-cell">Имя</th>
                <th class="table-header-cell">Роль</th>
                <th class="table-header-cell">Специализация</th>
                <th class="table-header-cell">Действия</th>
            </tr>
        </thead>
        <tbody class="table-body" id="specialists-tbody"></tbody>
    `;
  container.innerHTML = '';
  container.appendChild(table);

  const tbody = document.getElementById('specialists-tbody');
  items.forEach(sp => {
    const row = template.content.cloneNode(true);
    row.querySelector('.sp-name').textContent = sp.name;
    row.querySelector('.sp-role').textContent = sp.role;
    row.querySelector('.sp-specialization').textContent = sp.specialization;
    const btn = row.querySelector('.delete-btn');
    btn.dataset.id = sp.id;
    btn.addEventListener('click', () => deleteSpecialist(sp.id));
    tbody.appendChild(row);
  });

  console.log(`Загружено ${items.length} специалистов`);
}

function initSpecialistForm() {
  const form = document.getElementById('specialist-form');
  if (!form) return;
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    hideError('specialists-error');
    const body = {
      name: document.getElementById('sp-name').value.trim(),
      role: document.getElementById('sp-role').value.trim(),
      specialization: document.getElementById('sp-specialization').value.trim(),
      experience: document.getElementById('sp-experience').value.trim(),
      photo: document.getElementById('sp-photo').value.trim() || undefined,
    };
    try {
      await apiFetch('/api/specialists', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      showToast('Специалист добавлен', 'success');
      form.reset();
      await loadSpecialists();
    } catch (err) {
      showError('specialists-error', err.message);
    }
  });
}

async function deleteSpecialist(id) {
  if (!confirm('Удалить специалиста?')) return;
  try {
    await apiFetch(`/api/specialists/${id}`, { method: 'DELETE' });
    showToast('Специалист удалён', 'error');
    await loadSpecialists();
  } catch (err) {
    showError('specialists-error', err.message);
  }
}

async function loadServices() {
  console.log('Загружаем услуги...');
  hideError('services-error');
  const container = document.getElementById('services-list');

  const data = await apiFetch('/api/services?page=1&limit=50');
  const items = data.data || [];

  if (items.length === 0) {
    container.innerHTML = '<p>Услуг не найдено.</p>';
    return;
  }

  const template = document.getElementById('service-row-template');
  const table = document.createElement('table');
  table.className = 'pricing-table';
  table.innerHTML = `
        <thead class="table-header">
            <tr class="table-header-row">
                <th class="table-header-cell">Название</th>
                <th class="table-header-cell">Цена</th>
                <th class="table-header-cell">Длительность</th>
                <th class="table-header-cell">Действия</th>
            </tr>
        </thead>
        <tbody class="table-body" id="services-tbody"></tbody>
    `;
  container.innerHTML = '';
  container.appendChild(table);

  const tbody = document.getElementById('services-tbody');
  items.forEach(svc => {
    const row = template.content.cloneNode(true);
    row.querySelector('.svc-title').textContent = `${svc.icon || ''} ${svc.title}`.trim();
    row.querySelector('.svc-price').textContent = `${Number(svc.price).toLocaleString('ru-RU')} ₽`;
    row.querySelector('.svc-duration').textContent = `${svc.durationMin} мин`;
    const btn = row.querySelector('.delete-btn');
    btn.dataset.id = svc.id;
    btn.addEventListener('click', () => deleteService(svc.id));
    tbody.appendChild(row);
  });

  console.log(`Загружено ${items.length} услуг`);
}

function initServiceForm() {
  const form = document.getElementById('service-form');
  if (!form) return;
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    hideError('services-error');
    const body = {
      title: document.getElementById('svc-title').value.trim(),
      icon: document.getElementById('svc-icon').value.trim() || undefined,
      price: Number(document.getElementById('svc-price').value),
      durationMin: Number(document.getElementById('svc-duration').value),
      description: document.getElementById('svc-description').value.trim() || undefined,
    };
    try {
      await apiFetch('/api/services', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      showToast('Услуга добавлена', 'success');
      form.reset();
      await loadServices();
    } catch (err) {
      showError('services-error', err.message);
    }
  });
}

async function deleteService(id) {
  if (!confirm('Удалить услугу?')) return;
  try {
    await apiFetch(`/api/services/${id}`, { method: 'DELETE' });
    showToast('Услуга удалена', 'error');
    await loadServices();
  } catch (err) {
    showError('services-error', err.message);
  }
}

export function initAdmin() {
  if (!document.getElementById('admin-root')) return;
  console.log('Инициализация панели администратора...');

  initTabs();
  initSpecialistForm();
  initServiceForm();

  // Загружаем данные активной вкладки (по умолчанию — пользователи)
  loadUsers().catch(err => console.error('Ошибка загрузки пользователей:', err));

  // Подгружаем остальные вкладки при первом открытии
  document.querySelectorAll('.admin-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      const name = tab.dataset.tab;
      if (name === 'appointments') loadAdminAppointments().catch(console.error);
      if (name === 'specialists') loadSpecialists().catch(console.error);
      if (name === 'services') loadServices().catch(console.error);
    });
  });

  console.log('Панель администратора готова');
}
