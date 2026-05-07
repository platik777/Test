import { formatDateWithMoment } from './date-formatter.js';
import { renderChart } from './charts.js';

let feedbacks = [];
let editMode = false;
let currentEditId = null;
let currentChart = null;
let isSubmitting = false;

export function initFeedbackSystem() {
  console.log('Инициализация системы отзывов...');

  setupEventListeners();
  loadFeedbacksFromServer()
    .then(() => {
      renderFeedbacks();
      updateFeedbackChart();
      console.log('Система отзывов готова (данные из БД)');
    })
    .catch((error) => {
      console.error('Не удалось загрузить отзывы с сервера', error);
    });

  initFeedbackStream();
}

async function loadFeedbacksFromServer() {
  const response = await fetch('/reviews');
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  const data = await response.json();
  feedbacks = data.map(review => ({
    id: review.id,
    userName: review.user?.name || 'Аноним',
    userEmail: review.user?.email || '',
    rating: review.rating,
    comment: review.text || '',
    date: review.createdAt,
    imageUrl: review.imageUrl || null
  }));
  console.log(`Загружено ${feedbacks.length} отзывов из базы данных`);
}

export function getFeedbacks() {
  return feedbacks;
}

function renderFeedbacks() {
  const feedbackList = document.getElementById('feedbackList');
  if (!feedbackList) {
    console.error('Элемент feedbackList не найден');
    return;
  }

  feedbackList.innerHTML = '';

  if (feedbacks.length === 0) {
    feedbackList.innerHTML = '<p class="no-feedback">Пока нет отзывов. Будьте первым!</p>';
    return;
  }

  const template = document.getElementById('feedbackTemplate');
  if (!template) {
    console.error('Шаблон feedbackTemplate не найден');
    return;
  }

  feedbacks.forEach(feedback => {
    const clone = template.content.cloneNode(true);
    const feedbackItem = clone.querySelector('.feedback-item');

    feedbackItem.dataset.id = feedback.id;
    feedbackItem.querySelector('.feedback-name').textContent = feedback.userName;
    feedbackItem.querySelector('.feedback-email').textContent = feedback.userEmail;
    feedbackItem.querySelector('.feedback-rating').textContent = getRatingStars(feedback.rating);
    feedbackItem.querySelector('.feedback-comment').textContent = feedback.comment;
    const imageElement = feedbackItem.querySelector('.feedback-image');
    if (imageElement && feedback.imageUrl) {
      imageElement.src = feedback.imageUrl;
      imageElement.hidden = false;
    }

    const dateElement = feedbackItem.querySelector('.feedback-date');
    if (dateElement) {
      dateElement.textContent = formatDateWithMoment(feedback.date);
      dateElement.className = 'feedback-date feedback-date-relative';
    }

    const deleteBtn = feedbackItem.querySelector('.delete-btn');
    if (deleteBtn) deleteBtn.onclick = () => deleteFeedbackOnServer(feedback.id);

    const editBtn = feedbackItem.querySelector('.edit-btn');
    if (editBtn) editBtn.onclick = () => startEditFeedback(feedback.id);

    feedbackList.appendChild(feedbackItem);
  });

  console.log(`Отрендерено ${feedbacks.length} отзывов`);
}

function getRatingStars(rating) {
  const stars = {
    5: '⭐️⭐️⭐️⭐️⭐️',
    4: '⭐️⭐️⭐️⭐️',
    3: '⭐️⭐️⭐️',
    2: '⭐️⭐️',
    1: '⭐️'
  };
  return stars[rating] || stars[5];
}

function setupEventListeners() {
  const feedbackForm = document.getElementById('feedbackForm');
  const feedbackList = document.getElementById('feedbackList');

  console.log('Настройка обработчиков событий...');
  console.log(`Форма найдена: ${!!feedbackForm}`);
  console.log(`Список отзывов найден: ${!!feedbackList}`);

  if (feedbackForm) {
    feedbackForm.addEventListener('submit', handleFormSubmit);
    console.log('Обработчик формы установлен');
  }

  if (feedbackList) {
    feedbackList.addEventListener('click', handleFeedbackActions);
    console.log('Обработчик списка установлен');
  }
}

function handleFormSubmit(event) {
  event.preventDefault();
  if (isSubmitting) {
    return;
  }
  console.log('Форма отправлена!');

  if (!validateForm(event.target)) {
    console.log('Валидация не пройдена');
    return;
  }

  const formData = new FormData(event.target);
  const feedbackData = {
    userName: formData.get('userName').trim(),
    userEmail: formData.get('userEmail').trim(),
    rating: parseInt(formData.get('rating'), 10),
    comment: formData.get('comment').trim()
  };

  console.log('Данные отзыва:', feedbackData);

  if (editMode) {
    isSubmitting = true;
    updateFeedbackOnServer(currentEditId, feedbackData)
      .then(() => {
        resetForm();
      })
      .catch((error) => {
        console.error('Ошибка при обновлении отзыва', error);
        showToast('Не удалось обновить отзыв', 'error');
      })
      .finally(() => {
        isSubmitting = false;
      });
  } else {
    isSubmitting = true;
    createFeedbackOnServer(feedbackData)
      .then(() => {
        resetForm();
      })
      .catch((error) => {
        console.error('Ошибка при создании отзыва', error);
        showToast('Не удалось добавить отзыв', 'error');
      })
      .finally(() => {
        isSubmitting = false;
      });
  }
}

function validateForm(form) {
  const userName = form.querySelector('#userName');
  const userEmail = form.querySelector('#userEmail');
  const rating = form.querySelector('#rating');
  const comment = form.querySelector('#comment');

  let isValid = true;

  clearErrors();

  if (!userName.checkValidity()) {
    showError(userName, 'Имя должно содержать от 2 до 50 символов');
    isValid = false;
  }

  if (!userEmail.checkValidity()) {
    showError(userEmail, 'Введите корректный email адрес');
    isValid = false;
  }

  if (!rating.checkValidity()) {
    showError(rating, 'Выберите оценку');
    isValid = false;
  }

  if (!comment.checkValidity()) {
    showError(comment, 'Отзыв должен содержать от 10 до 1000 символов');
    isValid = false;
  }

  return isValid;
}

function showError(input, message) {
  const existingError = input.parentNode.querySelector('.error-message');
  if (existingError) existingError.remove();

  input.style.borderColor = '#e74c3c';
  const errorElement = document.createElement('div');
  errorElement.className = 'error-message';
  errorElement.style.color = '#e74c3c';
  errorElement.style.fontSize = '0.8rem';
  errorElement.style.marginTop = '5px';
  errorElement.textContent = message;
  input.parentNode.appendChild(errorElement);
}

function clearErrors() {
  const inputs = document.querySelectorAll('.form-control');
  inputs.forEach(input => {
    input.style.borderColor = '';
    const error = input.parentNode.querySelector('.error-message');
    if (error) error.remove();
  });
}

async function createFeedbackOnServer(feedbackData) {
  console.log('Добавление отзыва на сервер:', feedbackData);
  const response = await fetch('/reviews', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(feedbackData)
  });
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  await loadFeedbacksFromServer();
  renderFeedbacks();
  updateFeedbackChart();
  showToast('Отзыв добавлен', 'success');
}

async function updateFeedbackOnServer(id, updatedFeedback) {
  console.log('Обновление отзыва на сервере:', { id, ...updatedFeedback });
  if (!id) {
    console.error('Нет id для обновления отзыва');
    return;
  }
  const response = await fetch(`/api/reviews/${id}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json'
    },
    credentials: 'include',
    body: JSON.stringify({ rating: updatedFeedback.rating, comment: updatedFeedback.comment }),
  });
  if (response.status === 401) {
    showToast('Необходимо войти в систему', 'error');
    setTimeout(() => window.location.href = '/login', 1500);
    return;
  }
  if (response.status === 403) {
    showToast('Нельзя редактировать чужие отзывы', 'error');
    resetForm();
    return;
  }
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  await loadFeedbacksFromServer();
  renderFeedbacks();
  updateFeedbackChart();
  showToast('Отзыв обновлён', 'info');
}

async function deleteFeedbackOnServer(id) {
  if (!id) return;
  if (!confirm('Вы уверены, что хотите удалить этот отзыв?')) {
    return;
  }
  const response = await fetch(`/api/reviews/${id}`, {
    method: 'DELETE',
    credentials: 'include',
  });
  if (response.status === 401) {
    showToast('Необходимо войти в систему', 'error');
    setTimeout(() => window.location.href = '/login', 1500);
    return;
  }
  if (response.status === 403) {
    showToast('Нельзя удалять чужие отзывы', 'error');
    return;
  }
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  await loadFeedbacksFromServer();
  renderFeedbacks();
  updateFeedbackChart();
  showToast('Отзыв удалён', 'error');
}

function startEditFeedback(id) {
  const feedback = feedbacks.find(f => f.id === id);
  if (feedback) {
    document.getElementById('userName').value = feedback.userName;
    document.getElementById('userEmail').value = feedback.userEmail;
    document.getElementById('rating').value = feedback.rating;
    document.getElementById('comment').value = feedback.comment;

    editMode = true;
    currentEditId = id;

    const submitBtn = document.querySelector('.submit-btn');
    if (submitBtn) submitBtn.textContent = 'Обновить отзыв';

    console.log('Режим редактирования для отзыва:', id);
  }
}

function handleFeedbackActions(event) {
  const target = event.target;
  const feedbackItem = target.closest('.feedback-item');

  if (!feedbackItem) return;

  const feedbackId = feedbackItem.dataset.id;

  if (target.classList.contains('delete-btn')) {
    deleteFeedbackOnServer(feedbackId).catch((error) => {
      console.error('Ошибка при удалении отзыва', error);
    });
  } else if (target.classList.contains('edit-btn')) {
    startEditFeedback(feedbackId);
  }
}

function resetForm() {
  const feedbackForm = document.getElementById('feedbackForm');
  if (feedbackForm) {
    feedbackForm.reset();
    clearErrors();
    editMode = false;
    currentEditId = null;

    const submitBtn = feedbackForm.querySelector('.submit-btn');
    if (submitBtn) submitBtn.textContent = 'Добавить отзыв';

    console.log('Форма сброшена');
  }
}

function updateFeedbackChart() {
  console.log('Обновление графика...');

  const chartContainer = document.getElementById('ratings-chart-container');
  if (!chartContainer) {
    console.error('Контейнер графика не найден!');
    return;
  }

  if (currentChart) {
    console.log('Удаляем старый график');
    currentChart.destroy();
    currentChart = null;
  }

  if (feedbacks.length > 0) {
    console.log(`Создаем график для ${feedbacks.length} отзывов`);
    currentChart = renderChart(feedbacks);
    if (currentChart) {
      console.log('График успешно создан');
    }
  } else {
    console.log('Нет отзывов для отображения графика');
    chartContainer.innerHTML = `
            <div class="no-chart-data">
                <p>График оценок</p>
                <p class="empty-message">Добавьте первый отзыв, чтобы увидеть статистику</p>
            </div>
        `;
  }
}

window.debugFeedback = {
  getFeedbacks: () => feedbacks,
  updateChart: updateFeedbackChart
};

function initFeedbackStream() {
  if (!window.EventSource) {
    console.warn('SSE не поддерживается в этом браузере');
    return;
  }

  try {
    const source = new EventSource('/reviews/stream');
    console.log('Подключение к SSE потоку отзывов...');

    source.onopen = () => {
      console.log('SSE соединение для отзывов установлено');
      showToast('Подключено к потоку обновлений отзывов', 'info');
    };

    source.onmessage = (event) => {
      try {
        let payload;
        try {
          payload = JSON.parse(event.data);
        } catch {
          payload = { type: 'updated', payload: event.data };
        }
        console.log('SSE событие от отзывов:', payload);

        let message = 'Обновление отзывов';
        let type = 'info';
        if (payload?.type === 'created') {
          message = 'Добавлен новый отзыв';
          type = 'success';
        } else if (payload?.type === 'updated') {
          message = 'Отзыв обновлён';
          type = 'info';
        } else if (payload?.type === 'deleted') {
          message = 'Отзыв удалён';
          type = 'error';
        }
        showToast(message, type);

        loadFeedbacksFromServer()
          .then(() => {
            renderFeedbacks();
            updateFeedbackChart();
          })
          .catch((error) => {
            console.error('Ошибка обновления отзывов по SSE', error);
          });
      } catch (e) {
        console.error('Ошибка обработки SSE события отзывов', e);
      }
    };

    source.onerror = (error) => {
      console.error('Ошибка SSE соединения для отзывов', error);
      // Ошибка может быть временной (переподключение), поэтому не показываем постоянный тост
    };
  } catch (e) {
    console.error('Не удалось инициализировать SSE для отзывов', e);
    showToast('Ошибка инициализации потока отзывов', 'error');
  }
}

function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `
        <span>${message}</span>
        <button class="toast-close" aria-label="Закрыть уведомление">&times;</button>
    `;

  const close = () => {
    toast.style.animation = 'toast-out 0.3s forwards';
    setTimeout(() => {
      if (toast.parentNode) {
        toast.parentNode.removeChild(toast);
      }
    }, 300);
  };

  toast.querySelector('.toast-close')?.addEventListener('click', close);

  container.appendChild(toast);

  setTimeout(close, 3500);
}