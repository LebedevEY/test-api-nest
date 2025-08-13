# test-api-nest

## Требования
- Node.js 18+
- Docker (для локального Postgres и Redis)

## Быстрый старт
1. Скопируйте переменные окружения
```
cp .env.example .env
```
2. Запустите инфраструктуру
```
docker compose up -d
```
3. Установите зависимости
```
npm install
```
4. Примените миграции
```
npm run migration:run
```
5. Запустите сервер
```
npm run dev
```

Сервер запустится на http://localhost:3000
Документация Swagger: http://localhost:3000/docs

## Авторизация
- Регистрация: POST `/auth/register` { login, password }
- Логин: POST `/auth/login` { login, password }
- Передавайте токен в заголовке Authorization: `Bearer <token>`

После запуска миграций автоматически создается пользователь:
- Логин: `user`
- Пароль: `password`

## Роуты
- Публично:
  - GET `/articles` — список статей (кэш Redis)
- Под авторизацией (Bearer JWT):
  - GET `/articles/:id`
  - POST `/articles`
  - PATCH `/articles/:id`
  - DELETE `/articles/:id`
  - CRUD пользователей `/users` (создание, список, получение, удаление)

## БД и кэш
- Postgres: `localhost:5432`
- Redis: `localhost:6379`

## Типовые переменные окружения
Смотрите `.env.example`. Измените при необходимости.

## Работа с миграциями
- Применить миграции: `npm run migration:run`
- Откатить последнюю: `npm run migration:revert`
