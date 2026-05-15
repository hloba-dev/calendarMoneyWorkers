# Calendar Money Workers

Минималистичное Node.js приложение: календарь рабочих дней для троих сотрудников (Сергей, Никита, Антон) с авторизацией по логину/паролю из `.env` и хранением в MongoDB.

## Возможности

- Логин по логину/паролю из `.env` (сессии через `express-session`).
- Адаптивный календарь: десктоп — сетка 7×N; мобильный — список дней по одной колонке.
- В каждом дне три чекбокса (Сергей, Никита, Антон) — отмечают рабочий день.
- Навигация по месяцам вперёд/назад + кнопка «Сегодня».
- Состояние сохраняется в MongoDB (одна запись на дату).

## Установка

```bash
npm install
cp .env.example .env   # заполните MONGO_URI, AUTH_LOGIN, AUTH_PASSWORD, SESSION_SECRET
npm start
```

Откройте http://localhost:3000 — попадёте на форму входа.

## Переменные окружения

| Имя              | Описание                                       |
| ---------------- | ---------------------------------------------- |
| `PORT`           | Порт HTTP-сервера (по умолчанию 3000)          |
| `MONGO_URI`      | Строка подключения к MongoDB                   |
| `SESSION_SECRET` | Секрет для подписи кук сессии                  |
| `AUTH_LOGIN`     | Логин единственного пользователя               |
| `AUTH_PASSWORD`  | Пароль единственного пользователя              |

## Структура

```
server.js              # точка входа Express + Mongoose
routes/auth.js         # GET/POST /login, POST /logout
routes/api.js          # GET /api/month, POST /api/toggle
models/WorkDay.js      # mongoose-модель: { date, sergey, nikita, anton }
middleware/requireAuth.js
views/login.ejs
views/calendar.ejs
public/css/styles.css
public/js/calendar.js  # рендер календаря + toggle на клиенте
```

## API

- `GET /api/month?year=YYYY&month=M` → `{ year, month, days: { 'YYYY-MM-DD': { sergey, nikita, anton } } }`
- `POST /api/toggle` body `{ date, worker, value }` → обновлённый день.
