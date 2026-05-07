# Веб-приложение на NestJS

**Автор:** Мария Малецкая  
**Группа:** M3311  
**Дисциплина:** Веб-программирование  
**Ссылка:** https://m3311-maletskaya-backend.onrender.com

## О проекте

Данный проект представляет собой серверную часть веб-приложения психологического центра, разработанного в рамках лабораторных работ. Включает интеграцию фронтенда из прошлого семестра, использует шаблонизацию на стороне сервера и реляционную СУБД PostgreSQL с ORM Prisma.

**Деплой:** [https://m3311-maletskaya-backend.onrender.com](https://m3311-maletskaya-backend.onrender.com)

## Технологии

- **Backend:** NestJS (Node.js)
- **База данных:** PostgreSQL
- **ORM:** Prisma
- **Шаблонизатор:** Handlebars (hbs)
- **Статика:** HTML, CSS, JavaScript
- **Хостинг:** Render Cloud

## Доменная область и модель данных

Приложение предназначено для психологического центра и охватывает следующие сущности:

### Описание доменных сущностей

1. **User (Пользователь)** — клиенты и администраторы системы. Хранит email, имя, хеш пароля и роль (CLIENT или ADMIN). Пользователь может создавать записи на приём и оставлять отзывы о специалистах.

2. **Specialist (Специалист)** — психологи, работающие в центре. Содержит имя, должность (клинический психолог, семейный терапевт и т.д.), фотографию, стаж работы и специализацию. Специалист принимает записи и получает отзывы от клиентов.

3. **Service (Услуга)** — типы консультаций: индивидуальная, семейная, групповая терапия, онлайн-консультация и др. Включает название, описание, длительность (в минутах) и стоимость.

4. **Appointment (Запись на приём)** — связывает пользователя, специалиста и услугу. Хранит дату и время сеанса, а также статус (PENDING, CONFIRMED, COMPLETED, CANCELLED). Уникальное ограничение не допускает двойной записи специалиста на одно время.

5. **Review (Отзыв)** — оценка специалиста клиентом. Содержит рейтинг (1–5), текстовый отзыв и привязку к пользователю и специалисту.

### ER-диаграмма схемы данных

```mermaid
erDiagram
    USER ||--o{ APPOINTMENT : creates
    USER ||--o{ REVIEW : writes
    SPECIALIST ||--o{ APPOINTMENT : receives
    SPECIALIST ||--o{ REVIEW : has
    SERVICE ||--o{ APPOINTMENT : "booked for"
    
    USER {
        uuid id PK
        string email UK
        string name
        string password_hash
        enum role // UserRole: CLIENT, ADMIN
        datetime created_at
    }
    
    SPECIALIST {
        uuid id PK
        string name
        enum role  // SpecialistRole: CLINICAL_PSYCHOLOGIST, FAMILY_THERAPIST, CHILD_PSYCHOLOGIST, NEUROPSYCHOLOGIST
        enum photo // SpecialistPhoto: MALETSKAYA_MARIA, TINYAKOVA_MIROSLAVA, ANDREEV_NIKOLAI, ZUBOK_DMITY
        string experience
        string specialization
        datetime created_at
    }
    
    SERVICE {
        uuid id PK
        string title
        string description
        string icon
        int duration_min
        decimal price
        datetime created_at
    }
    
    APPOINTMENT {
        uuid id PK
        uuid user_id FK
        uuid specialist_id FK
        uuid service_id FK
        datetime scheduled_at
        enum status // AppointmentStatus: PENDING, CONFIRMED, COMPLETED, CANCELLED
        datetime created_at
    }
    
    REVIEW {
        uuid id PK
        uuid user_id FK
        uuid specialist_id FK
        int rating
        string text
        datetime created_at
    }
```

Схема в формате Mermaid также сохранена в файле [`er-diagram.mmd`](er-diagram.mmd) в корне репозитория.

## База данных

Для локальной разработки настройте переменную окружения `DATABASE_URL` в файле `.env` (см. `.env.example`).

```bash
# Генерация Prisma Client
npm run db:generate

# Применение миграций 
npm run db:migrate

# Prisma Studio — веб-интерфейс для просмотра данных
npm run db:studio
```

## Локальный запуск

```bash
# Установка зависимостей
npm install

# Создание .env с DATABASE_URL 
cp .env.example .env

# Генерация Prisma Client
npm run db:generate

# Запуск в режиме разработки
npm run start:dev
```

![img.png](img.png)
