# 🍎 NutriTrack — Трекер правильного питания

Полноценное PWA-приложение для отслеживания правильного питания с анимированным дизайном, анонимными профилями и мультиустройственной поддержкой.

![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Drizzle-blue?logo=postgresql)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-38bdf8?logo=tailwindcss)
![PWA](https://img.shields.io/badge/PWA-Ready-10b981)

## ✨ Функции

### 📊 Дневник питания
- Анимированное SVG-кольцо калорий
- Прогресс-бары белков, жиров и углеводов
- Группировка по приёмам пищи (завтрак, обед, ужин, перекус)
- Навигация по датам

### 📖 Каталог продуктов
- 46 продуктов с полными КБЖУ
- Категории: мясо, рыба, молочные, крупы, овощи, фрукты, орехи
- Поиск и фильтрация

### 📈 История и аналитика
- График калорий за 14 дней
- Средние значения за 30 дней
- Счётчик дней подряд в норме
- Streak-трекер

### 🔐 Анонимные профили
- Регистрация без email и паролей
- Уникальный код формата `ЖИВОТНОЕ-1234`
- Вход по коду с любого устройства
- Синхронизация данных через сервер

### 📱 PWA
- Установка на домашний экран
- Офлайн-поддержка (Service Worker)
- Индикатор подключения
- Быстрые действия (shortcuts)

### 🎨 Дизайн
- Glassmorphism-карточки
- Плавные CSS-анимации
- Staggered-появление элементов
- Glow-эффекты и микро-взаимодействия
- Адаптивная вёрстка (мобильная + десктопная навигация)

## 🛠 Технологии

- **Next.js 16** — App Router, Server Components, API Routes
- **PostgreSQL** — через Drizzle ORM
- **Tailwind CSS 4** — стили и анимации
- **Lucide React** — иконки
- **PWA** — manifest.json + Service Worker

## 🚀 Быстрый старт

### 1. Клонируйте репозиторий

```bash
git clone https://github.com/YOUR_USERNAME/nutritrack.git
cd nutritrack
```

### 2. Установите зависимости

```bash
npm install
```

### 3. Настройте базу данных

Создайте PostgreSQL базу (бесплатно на [Neon](https://neon.tech) или [Supabase](https://supabase.com)) и добавьте `.env`:

```env
DATABASE_URL=postgresql://user:password@host:5432/database
```

### 4. Примените схему базы

```bash
npx drizzle-kit push --force
```

### 5. Запустите

```bash
npm run dev
```

Откройте [http://localhost:3000](http://localhost:3000) — вас встретит страница регистрации.

## 📁 Структура проекта

```
src/
├── app/
│   ├── page.tsx              # Главная — дневник
│   ├── welcome/page.tsx      # Вход / регистрация
│   ├── history/page.tsx      # История и графики
│   ├── catalog/page.tsx      # Каталог продуктов
│   ├── settings/page.tsx     # Настройки + код профиля
│   └── api/
│       ├── auth/             # Регистрация, вход, выход
│       ├── profile/          # Профиль пользователя
│       ├── food-entries/     # CRUD записей питания
│       ├── food-catalog/     # Каталог продуктов
│       └── stats/            # Агрегатная статистика
├── components/               # React-компоненты
├── db/
│   ├── schema.ts             # Таблицы БД
│   └── index.ts              # Подключение к PostgreSQL
├── lib/auth.ts               # Авторизация через cookies
├── hooks/usePWA.ts           # PWA-хук
└── middleware.ts              # Редирект незалогиненных
```

## 🌐 Деплой

### Vercel (рекомендуется)

1. Залейте на GitHub
2. [vercel.com](https://vercel.com) → Import Project
3. Добавьте `DATABASE_URL` в Environment Variables
4. Deploy!

### Docker

```bash
docker build -t nutritrack .
docker run -p 3000:3000 -e DATABASE_URL=your_url nutritrack
```

## 📝 Лицензия

MIT — используйте свободно!
