import { initFeedbackSystem } from './modules/feedback.js';
import { highlightActiveMenuItem } from './modules/navigation.js';
import { initPerformanceTracking } from './modules/performance.js';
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

    window.UserAPI = UserAPI;

    console.log('✅ Приложение готово');
});