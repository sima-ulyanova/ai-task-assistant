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

## Запуск сервисов

Каждый сервис запускается в отдельном терминале.

**Терминал 1 — Python-анализатор текста:**

```bash
cd analyzer
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

```Windows PowerShell
cd analyzer
py -3 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python -m uvicorn main:app --reload --port 8000
```


