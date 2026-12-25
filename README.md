# AI Task Assistant

Веб-приложение для управления задачами с автоматическим анализом текста задач.
Backend — Node.js и Express.
Frontend — React.
База данных - PostgreSQL.
Анализатор текста в виде отдельного сервиса - Python.

## Возможности

- Авторизация и регистрация;
- Создание задач с использованием анализа текста;
- Просмотр своих задач;
- Изменение статуса задачи;
- Удаление задач.

## Требования

- Yarn;
- Node.js 20+;
- Python 3.9+;
- PostgreSQL 12+;
- Утилиты `createdb` и `psql` из комплекта PostgreSQL.

### Создание базы данных

Запустите PostgreSQL, подключитесь к серверу и создайте базу данных `tasks`. Имя создаваемой базы должно совпадать с именем в `.env` backend:

```bash
createdb tasks
```

Подключитесь к созданной базе `tasks` и запуск скрипта `schema.sql`, в котором описаны структуры таблицы `user` и `tasks`. Подставьте имя пользователя и пароль PostgreSQL, настроенные на вашем компьютере.

```bash
psql "postgresql://postgres:postgres@localhost:5432/tasks" -f database/schema.sql
```
### Настройка окружения

Создайте локальные файлы окружения из примеров:

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

В `backend/.env` укажите параметры API и подключения к PostgreSQL:

- `PORT` — порт API-сервера (по умолчанию `3001`).
- `DATABASE_URL` — полная строка подключения к PostgreSQL. Например: `postgresql://postgres:ваш_пароль@localhost:5432/tasks`.
- `JWT_SECRET` — секрет для подписи токенов. Замените пример на длинное случайное значение.
- `ANALYZER_URL` — адрес сервиса анализа текста (по умолчанию `http://127.0.0.1:8000`).
- `CLIENT_ORIGIN` — адрес frontend, разрешенный для CORS (по умолчанию `http://localhost:5173`).
- `NODE_ENV` — режим работы Node.js; для локальной разработки используется `development`.

В `frontend/.env` укажите `VITE_API_PROXY_TARGET` — адрес backend-сервера, куда Vite перенаправляет запросы `/auth` и `/tasks`. Для локального запуска оставьте `http://localhost:3001`. После запуска frontend обычно доступен по адресу `http://localhost:5173`.

Если frontend запущен с другого адреса, укажите этот адрес в `CLIENT_ORIGIN` файла `backend/.env`, чтобы backend разрешил запросы к API с этого origin.

Не публикуйте файл `.env` и храните `JWT_SECRET` в секрете.

JWT хранится в HttpOnly cookie, поэтому JavaScript фронтенда не может прочитать токен. Для локальной разработки cookie использует `SameSite=Lax`; в production флаг `Secure` включается при `NODE_ENV=production` в .env.

## Установка зависимостей

Выполните команды из корня проекта:

```bash
cd backend && yarn
cd ../frontend && yarn
```

## Запуск сервисов

Каждый сервис запускается в отдельном терминале.

**Терминал 1 — Python-анализатор текста:**

Для macOS/Linux:

```bash
cd analyzer
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

Для Windows PowerShell:

```bash
cd analyzer
py -3 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python -m uvicorn main:app --reload --port 8000
```
**Терминал 2 — Node.js API:**

```bash
cd backend
yarn start
```

**Терминал 3 — React frontend:**

```bash
cd frontend
yarn dev
```

Откройте адрес Vite из терминала, обычно `http://localhost:5173`.

## Описание API

| Метод | URL | Доступ | Описание |
|---|---|---|---|
| `POST` | `/auth/register` | Без токена | Регистрация по email и паролю |
| `POST` | `/auth/login` | Без токена | Вход и получение JWT |
| `GET` | `/auth/me` | Cookie | Данные текущего пользователя |
| `POST` | `/auth/logout` | Не требуется | Выход и удаление cookie |
| `GET` | `/tasks` | Cookie | Список задач пользователя |
| `POST` | `/tasks` | Cookie | Создать задачу по `title` |
| `PUT` | `/tasks/:id` | Cookie | Обновить `title` и/или `status` |
| `DELETE` | `/tasks/:id` | Cookie | Удалить свою задачу |

После регистрации или входа backend устанавливает HttpOnly cookie `task_token`. Защищённые запросы `/auth/me` и `/tasks` используют эту cookie автоматически; передавать JWT в заголовке `Authorization` не нужно. Допустимые статусы задач: `new`, `in_progress`, `done`.

## Описание анализатора на Python

Python-сервис принимает `POST /analyze` с JSON `{"text":"Подготовить презентацию для клиента до пятницы"}` и возвращает `{"priority":"high","category":"business"}`. Проверка доступности: `GET http://127.0.0.1:8000/health`; документация FastAPI: `http://127.0.0.1:8000/docs`.
