const LOCAL_DATA = [
    {
        id: 1,
        name: "Малецкая Мария",
        role: "Клинический психолог",
        experience: 8,
        specialization: "Тревожные расстройства, депрессия",
        email: "maletskaya@psycho.ru",
        phone: "+7 (999) 123-45-67",
        photo: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=200&h=200&fit=crop"
    },
    {
        id: 2,
        name: "Тинякова Мирослава",
        role: "Семейный терапевт",
        experience: 6,
        specialization: "Семейные конфликты, детско-родительские отношения",
        email: "tinyakova@psycho.ru",
        phone: "+7 (999) 123-45-68",
        photo: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200&h=200&fit=crop"
    },
    {
        id: 3,
        name: "Андреев Николай",
        role: "Детский психолог",
        experience: 5,
        specialization: "Школьная адаптация, возрастные кризисы",
        email: "andreev@psycho.ru",
        phone: "+7 (999) 123-45-69",
        photo: "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=200&h=200&fit=crop"
    },
    {
        id: 4,
        name: "Зубок Дмитрий",
        role: "Нейропсихолог",
        experience: 7,
        specialization: "Когнитивные нарушения, восстановление после травм",
        email: "zubok@psycho.ru",
        phone: "+7 (999) 123-45-70",
        photo: "https://images.unsplash.com/photo-1566492031773-4f4e4466fc4e?w=200&h=200&fit=crop"
    }
];

export class UserAPI {
    static async loadPsychologistsFromAPI() {
        const specialistsContainer = document.getElementById('psychologists-container');
        if (!specialistsContainer) return;

        this.showLoading(specialistsContainer);

        try {
            const response = await fetch('/api/specialists?page=1&limit=50');

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const payload = await response.json();
            const specialists = this.transformSpecialistsData(payload);

            this.renderPsychologists(specialists, specialistsContainer);
        } catch (error) {
            console.error('Error loading psychologists from API:', error);
            this.showError('Не удалось загрузить данные с сервера', specialistsContainer);
        }
    }

    static transformSpecialistsData(payload) {
        const rows = Array.isArray(payload?.data) ? payload.data : [];
        return rows.map((specialist, index) => ({
            id: specialist.id,
            name: specialist.name,
            role: specialist.role || "Психолог",
            experience: specialist.experience || "Без опыта",
            specialization: specialist.specialization || "Психологическая помощь",
            email: specialist.email || "—",
            phone: specialist.phone || "—",
            photo: specialist.photo || this.getDynamicPhoto(index)
        }));
    }

    static getDynamicPhoto(index) {
        const photoSources = [
            `https://randomuser.me/api/portraits/men/${index + 10}.jpg`,
            `https://randomuser.me/api/portraits/women/${index + 20}.jpg`,
            `https://i.pravatar.cc/200?img=${index + 30}`,
            `https://robohash.org/psychologist${index}?set=set4&size=200x200`
        ];
        return photoSources[index % photoSources.length];
    }

    static renderPsychologists(psychologists, container) {
        container.innerHTML = '';

        const template = document.getElementById('psychologist-template');
        if (!template) {
            this.renderFallbackPsychologists(container);
            return;
        }

        psychologists.forEach(psychologist => {
            const clone = template.content.cloneNode(true);
            const card = clone.querySelector('.psychologist-card');

            const img = card.querySelector('.psychologist-photo');
            if (img) {
                img.src = psychologist.photo;
                img.alt = psychologist.name;
                img.onerror = () => {
                    img.src = `https://via.placeholder.com/200/3498db/ffffff?text=${psychologist.name.charAt(0)}`;
                };
            }

            const nameElement = card.querySelector('.psychologist-name');
            if (nameElement) nameElement.textContent = psychologist.name;

            const roleElement = card.querySelector('.psychologist-role');
            if (roleElement) roleElement.textContent = psychologist.role;

            const expElement = card.querySelector('.psychologist-experience');
            if (expElement) {
                const experienceText = Number.isFinite(Number(psychologist.experience))
                    ? `Опыт работы: ${psychologist.experience} лет`
                    : `Опыт работы: ${psychologist.experience}`;
                expElement.textContent = experienceText;
            }

            const specElement = card.querySelector('.psychologist-specialization');
            if (specElement) specElement.textContent = psychologist.specialization;

            const emailElement = card.querySelector('.psychologist-email');
            if (emailElement) emailElement.textContent = `📧 ${psychologist.email}`;

            const phoneElement = card.querySelector('.psychologist-phone');
            if (phoneElement) phoneElement.textContent = `📞 ${psychologist.phone}`;

            container.appendChild(clone);
        });
    }

    static renderFallbackPsychologists(container) {
        container.innerHTML = '';
        LOCAL_DATA.forEach(psychologist => {
            const card = document.createElement('div');
            card.className = 'psychologist-card';
            card.innerHTML = `
                <img src="${psychologist.photo}" alt="${psychologist.name}" class="psychologist-photo"
                     onerror="this.src='https://via.placeholder.com/200/3498db/ffffff?text=${psychologist.name.charAt(0)}'">
                <h3 class="psychologist-name">${psychologist.name}</h3>
                <p class="psychologist-role">${psychologist.role}</p>
                <p class="psychologist-experience">Опыт работы: ${psychologist.experience} лет</p>
                <p class="psychologist-specialization">${psychologist.specialization}</p>
                <div class="psychologist-contacts">
                    <p class="psychologist-email">📧 ${psychologist.email}</p>
                    <p class="psychologist-phone">📞 ${psychologist.phone}</p>
                </div>
            `;
            container.appendChild(card);
        });
    }

    static showLoading(container) {
        const template = document.getElementById('loader-template');
        if (!template) {
            container.innerHTML = '<p>Загрузка...</p>';
            return;
        }

        const clone = template.content.cloneNode(true);
        container.innerHTML = '';
        container.appendChild(clone);
    }

    static showError(message, container) {
        const template = document.getElementById('error-template');
        if (!template) {
            container.innerHTML = `<p>Ошибка: ${message}</p>`;
            return;
        }

        const clone = template.content.cloneNode(true);
        container.innerHTML = '';
        container.appendChild(clone);

        const errorMessage = container.querySelector('.error-message');
        if (errorMessage) errorMessage.textContent = message;

        const retryBtn = container.querySelector('.retry-btn');
        if (retryBtn) retryBtn.onclick = () => this.loadPsychologistsFromAPI();

        const fallbackBtn = container.querySelector('.fallback-btn');
        if (fallbackBtn) fallbackBtn.onclick = () => this.useLocalData();
    }

    static useLocalData() {
        const container = document.getElementById('psychologists-container');
        if (!container) return;
        this.renderPsychologists(LOCAL_DATA, container);
    }
}

export default UserAPI;