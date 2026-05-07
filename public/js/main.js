import { initFeedbackSystem } from './modules/feedback.js';
import { highlightActiveMenuItem } from './modules/navigation.js';
import { initPerformanceTracking } from './modules/performance.js';
import { initProfile } from './modules/profile.js';
import { initAdmin } from './modules/admin.js';
import UserAPI from './modules/api-handler.js';

document.addEventListener('DOMContentLoaded', () => {
    console.log('🚀 Приложение запускается...');

    highlightActiveMenuItem();

    initPerformanceTracking();

    const psychologistsPage = document.getElementById('psychologists-container');
    if (psychologistsPage) {
        console.log('👥 Загружаем психологов...');
        UserAPI.loadPsychologistsFromAPI();
    }

    const feedbackForm = document.getElementById('feedbackForm');
    if (feedbackForm) {
        console.log('💬 Инициализируем систему отзывов...');
        initFeedbackSystem();
    }

    if (document.getElementById('profile-root')) {
      console.log('Инициализируем личный кабинет...');
      initProfile();
    }

    if (document.getElementById('admin-root')) {
      console.log('Инициализируем панель администратора...');
      initAdmin();
    }

    window.UserAPI = UserAPI;

    console.log('✅ Приложение готово');
});