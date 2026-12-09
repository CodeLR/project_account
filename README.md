# MarketPilot

A CRM project designed to identify potential buyers of rolled metal products and manage a database of companies.

> **Status as of December 9, 2026:** The backend and core company management functionality are in place; integration with Russian tender platforms has not yet been implemented. This README outlines the current state of the project and the plan for its completion.

## 1. Project Purpose

MarketPilot is intended to help identify companies with a potential need for rolled metal products, store their information in a CRM, and assess the likelihood of them making a purchase.

Key product categories:

- Pipes;
- Sheet metal;
- Rebar;
- Beams;
- Channel bars.

### Search Sources

| Region | Planned Source | Status |
|---|---|---|
| Russia | EIS (Unified Information System) procurement data (under Federal Laws 44-FZ and 223-FZ) | Not yet connected |
| Germany and other countries | Clay | Integration is already in place; the quality of results requires verification and improvement |

For Russia, the system should search for **completed procurement contracts from the last 12 months**. The history of these contracts will help identify recurring buyers of metal products. Future updates may include a separate search function for active/ongoing procurement opportunities.

## 2. Technologies and Infrastructure

Current project configuration:

- **Backend:** Python, FastAPI, SQLAlchemy, Pydantic.
- **Database:** PostgreSQL (Neon).
- **Company search (outside Russia):** Clay API.
- **Backend hosting:** Render.
- **Frontend hosting:** Vercel.
- **Repository:** GitHub. Application URL: <https://marketpilot.space>

Backend dashboard on Render: <https://dashboard.render.com/web/srv-dc5hlpl6e07s73aqll2g>

Local project directory (Windows):

```text
C:\Users\E7470\Desktop\Stepik\project_account
```

Active Git branch (at the time this documentation was prepared):

```text
v0/crm-frontend
```

## 3. Current Status

### Backend and Companies

The project includes a basic FastAPI structure and functionality for managing companies:

- Creating, viewing, updating, and deleting companies.
- Duplicate detection based on name, country, and website.
- Filtering companies by country, client grade, and the presence of tenders.
- Storing the results of potential metal demand assessments.

The company model includes the following fields:

| Field | Purpose |
|---|---|
| `metal_potential` | Potential for metal consumption |
| `purchase_potential` | Purchasing potential |
| `purchase_reason` | Rationale for the assessment |
| `client_grade` | Client category (A/B/C) |
| `last_analyzed_at` | Date of the last analysis |
| `has_tenders` | Indicator of whether tenders exist |
| `tender_count` | Number of associated tenders |

Columns for these fields have already been added to the PostgreSQL Neon database.

**Important:** `has_tenders` and `tender_count` are currently just database fields; they do not automatically trigger a search for tenders.

### Clay

The project includes a service for searching for companies via Clay, as well as backend routes to initiate these searches and save the resulting company data. Current caveat: Industry-based filtering has been removed due to issues with valid industry values ​​in the Clay API. Consequently, the results may include irrelevant companies. The filtering logic based on actual metal demand requires further refinement and validation against specific examples.

## Database

The project uses PostgreSQL hosted on Neon. In `main.py`, the call to `Base.metadata.create_all(engine)` creates new tables, provided that the models have been imported prior to this call.

Note that `create_all()` does not automatically add new columns to existing tables. Any changes to the current schema must be handled via SQL migrations or a dedicated migration tool.

## 4. What is NOT yet ready

The following features are not yet implemented:

1. Automated retrieval of procurement data from Russian clients via the Unified Information System (EIS).
2. Importing completed procurements from the last 12 months.
3. Saving tender records into a dedicated database table.
4. Linking each procurement to its respective client company.
5. Preventing duplicate entries for the same procurement.
6. Displaying procurement history within the CRM interface.
7. Comprehensive quality assessment of Clay search results and A/B/C scoring.
8. End-to-end (E2E) testing of the frontend, backend, and PostgreSQL database in the deployed environment.

For tender integration, an ESIA/EIS token for the SOAP gateway is currently unavailable. Therefore, before developing the integration, it is necessary to identify and verify a reliable data source—either an official public data access method or a third-party API. Relying on standard HTML-based scraping of the EIS portal is not a viable approach for stable, automated data extraction.

## 5. Project Completion Plan

It is recommended to proceed in stages, verifying each stage before moving on to the next.

### Stage 1. Establish the current baseline

- Check the status using `git status`. - Ensure that the necessary changes have been committed.
- Push the `v0/crm-frontend` branch to GitHub.
- Verify that Render has successfully built and launched the backend.
- Verify that Vercel has successfully built the frontend.
- Open the site and test the login process, as well as core operations involving companies.

### Stage 2. Verify the current CRM

- Create a test company.
- Open its record/card.
- Modify and save the data.
- Test the filters.
- Confirm that the data persists in Neon after the application is restarted.
- Test the Clay search functionality and the saving of search results.
- ____________________________________________________________________________________________________________________________________________________________________________________________________________________________________________________
 ____________________________________________________________________________________________________________________________________________________________________________________________________________________________________________________
 ____________________________________________________________________________________________________________________________________________________________________________________________________________________________________________________
 ____________________________________________________________________________________________________________________________________________________________________________________________________________________________________________________

# MarketPilot

CRM-проект для поиска потенциальных покупателей металлопроката и ведения базы компаний.

> **Статус на 9 декабря 2026 года:** backend и базовая работа с компаниями подготовлены; интеграция с российскими тендерами ещё не реализована. Этот README фиксирует известное текущее состояние и план завершения проекта.

## 1. Назначение проекта

MarketPilot должен помогать находить компании, которым потенциально нужен металлопрокат, сохранять их в CRM и оценивать вероятность закупок.

Основные категории продукции:

- трубы;
- листовой металл;
- арматура;
- балки;
- швеллеры.

### Источники поиска

| Регион | Планируемый источник | Состояние |
|---|---|---|
| Россия | Закупки ЕИС по 44-ФЗ и 223-ФЗ | Ещё не подключено |
| Германия и другие страны | Clay | Интеграция уже присутствует, качество результатов требует проверки и улучшения |

Для России требуется искать **завершённые закупки за последние 12 месяцев**. История таких закупок должна помогать выявлять постоянных покупателей металла. В дальнейшем можно добавить отдельный поиск актуальных закупок.

## 2. Технологии и инфраструктура

По текущей конфигурации проекта:

- **Backend:** Python, FastAPI, SQLAlchemy, Pydantic.
- **База данных:** PostgreSQL (Neon).
- **Поиск компаний за пределами России:** Clay API.
- **Backend hosting:** Render.
- **Frontend hosting:** Vercel.
- **Репозиторий:** GitHub.

Адрес приложения: <https://marketpilot.space>

Панель backend на Render: <https://dashboard.render.com/web/srv-dc5hlpl6e07s73aqll2g>

Локальная папка проекта (Windows):

```text
C:\Users\E7470\Desktop\Stepik\project_account
```

Рабочая ветка Git, известная на момент подготовки документации:

```text
v0/crm-frontend
```

## 3. Что уже подготовлено

### Backend и компании

В проекте есть базовая структура FastAPI и работа с компаниями:

- создание, просмотр, обновление и удаление компаний;
- проверка дубликатов по названию и стране, а также по сайту;
- фильтрация компаний по стране, оценке клиента и признаку наличия тендеров;
- сохранение результата оценки потенциального спроса на металл.

В модели компании предусмотрены поля:

| Поле | Назначение |
|---|---|
| `metal_potential` | Потенциал потребления металла |
| `purchase_potential` | Потенциал закупок |
| `purchase_reason` | Обоснование оценки |
| `client_grade` | Категория клиента A/B/C |
| `last_analyzed_at` | Дата последнего анализа |
| `has_tenders` | Признак наличия тендеров |
| `tender_count` | Количество связанных тендеров |

Столбцы для этих полей уже добавлялись в PostgreSQL Neon.

**Важно:** `has_tenders` и `tender_count` пока являются только полями базы данных. Они сами по себе не выполняют поиск тендеров.

### Clay

В проекте есть сервис поиска компаний через Clay и backend-маршруты для запуска поиска и сохранения компаний.

Текущая оговорка: фильтрация по отрасли была убрана из-за проблем с допустимыми значениями отраслей в Clay API. Поэтому результаты могут включать нерелевантные компании. Фильтрацию по реальной потребности в металле необходимо улучшить и проверить на примерах.

### База данных

В проекте используется PostgreSQL в Neon. В `main.py` вызывается `Base.metadata.create_all(engine)`, что позволяет создавать новые таблицы, если модели импортированы до этого вызова.

Для уже существующих таблиц `create_all()` не добавляет новые столбцы автоматически. Изменения существующей схемы нужно проводить SQL-миграцией или инструментом миграций.

## 4. Что ещё НЕ готово

Следующие функции нельзя считать реализованными:

1. Автоматический поиск закупок российских заказчиков в ЕИС.
2. Загрузка завершённых закупок за последние 12 месяцев.
3. Сохранение карточек тендеров в отдельной таблице.
4. Связь каждой закупки с компанией-заказчиком.
5. Защита от повторного сохранения одной и той же закупки.
6. Отображение истории закупок в интерфейсе CRM.
7. Полная проверка качества поиска Clay и оценки A/B/C.
8. Сквозное тестирование frontend + backend + PostgreSQL на развёрнутом сайте.

Для тендерной интеграции пока нет токена ЕСИА/ЕИС для SOAP-шлюза. Поэтому перед написанием интеграции нужно выбрать и проверить доступный источник данных: официальный открытый способ получения данных либо сторонний API. Нельзя считать, что обычный HTML-поиск ЕИС гарантирует стабильную автоматическую выгрузку.

## 5. План завершения проекта

Рекомендуемый порядок работ — выполнять по этапам и проверять каждый этап до перехода к следующему.

### Этап 1. Зафиксировать текущее состояние

- Проверить `git status`.
- Убедиться, что нужные изменения закоммичены.
- Отправить ветку `v0/crm-frontend` в GitHub.
- Проверить, что Render успешно собрал и запустил backend.
- Проверить, что Vercel успешно собрал frontend.
- Открыть сайт и проверить вход в систему и основные операции с компаниями.

### Этап 2. Проверить текущую CRM

- Создать тестовую компанию.
- Открыть её карточку.
- Изменить и сохранить данные.
- Проверить фильтры.
- Проверить, что данные остаются в Neon после перезапуска приложения.
- Проверить Clay-поиск и сохранение найденной компании.
- Проверить, что оценка A/B/C не присваивается без достаточных оснований.

### Этап 3. Подключить российские закупки

До разработки выбрать поставщика/способ получения данных и проверить на нескольких реальных закупках:

- доступен ли поиск по 44-ФЗ и 223-ФЗ;
- можно ли получить завершённые закупки за последние 12 месяцев;
- доступны ли заказчик, ИНН (если источник его отдаёт), предмет закупки, сумма, даты и ссылка;
- какие есть ограничения по запросам, авторизации и коммерческому использованию.

После проверки источника реализовать:

- модель `Tender` в отдельной таблице;
- связь тендера с компанией;
- сервис получения и нормализации закупок;
- API-маршрут запуска поиска;
- фильтр по периоду: последние 12 месяцев;
- дедупликацию по идентификатору закупки или устойчивому ключу источника;
- сохранение истории закупок и обновление `has_tenders` / `tender_count`.

Если используется `Base.metadata.create_all`, модель `Tender` должна быть импортирована до вызова `create_all()` в `main.py`. Для изменений уже существующих таблиц потребуется миграция.

### Этап 4. Доработать интерфейс

В frontend добавить:

- запуск поиска закупок;
- список закупок компании;
- предмет закупки, заказчика, сумму и даты;
- ссылку на исходную закупку;
- фильтр по периоду и типу закупки;
- отображение количества найденных закупок в карточке компании.

### Этап 5. Улучшить поиск и оценку клиентов

- Настроить ключевые слова и признаки спроса для труб, листа, арматуры, балок и швеллеров.
- Отсеивать компании, не связанные с производством, строительством, инфраструктурой или закупкой металла.
- Учитывать реальные предметы закупок, а не только описание компании.
- Хранить причину присвоения категории A/B/C.
- Проверить результаты вручную на тестовой выборке.

### Этап 6. Финальное тестирование и запуск

- Проверить регистрацию и авторизацию.
- Проверить доступ пользователя только к своим компаниям и закупкам.
- Проверить обработку ошибок внешнего API и лимитов запросов.
- Проверить повторный запуск поиска без дублей.
- Проверить работу на Render, Vercel и Neon.
- Убедиться, что секреты хранятся только в переменных окружения и не попали в Git.

## 6. Локальный запуск backend (Windows PowerShell)

Перейти в папку backend-проекта:

```powershell
cd C:\Users\E7470\Desktop\Stepik\project_account
```

Создать виртуальное окружение, если его ещё нет:

```powershell
python -m venv .venv
```

Активировать его:

```powershell
.\.venv\Scripts\Activate.ps1
```

Установить зависимости:

```powershell
pip install -r requirements.txt
```

Создать локальный `.env` на основе требуемых переменных окружения. Не добавлять настоящий `.env` в Git.

Известные по текущему коду переменные:

```text
DATABASE_URL
MY_ALGORITHM
MY_CODE
ACCESS_MINUTES
REFRESH_TOKEN_DAYS
CLAY_API_KEY
```

Значения секретов нужно брать из собственного защищённого окружения. Не публикуйте их в README, GitHub, сообщениях или скриншотах.

Запустить backend:

```powershell
uvicorn main:app --reload
```

После запуска документация FastAPI обычно доступна по адресу:

```text
http://127.0.0.1:8000/docs
```

Если команда запуска или расположение frontend отличаются, ориентируйтесь на фактическую структуру репозитория и конфигурацию проекта.

## 7. Переменные окружения и безопасность

- `DATABASE_URL` — строка подключения к PostgreSQL.
- `MY_ALGORITHM` — алгоритм подписи токенов.
- `MY_CODE` — секрет приложения, используемый текущей конфигурацией.
- `ACCESS_MINUTES` — срок действия access-токена в минутах.
- `REFRESH_TOKEN_DAYS` — срок действия refresh-токена в днях.
- `CLAY_API_KEY` — ключ доступа к Clay.

Не храните секреты в исходном коде и не коммитьте `.env`. Для Render используйте Environment Variables в настройках сервиса, для локальной разработки — локальный `.env`, исключённый через `.gitignore`.

## 8. Критерии готовности MVP

Проект можно считать готовым к первому практическому использованию, когда:

- пользователь может войти в CRM;
- компании создаются, редактируются, фильтруются и сохраняются;
- Clay-поиск возвращает проверяемые компании для зарубежных рынков;
- российский поиск получает завершённые закупки за последние 12 месяцев;
- закупки сохраняются в отдельной таблице и связаны с заказчиками;
- повторный поиск не создаёт дубликаты;
- в карточке компании видна история закупок;
- оценка A/B/C объяснима и основана на данных;
- frontend, backend и база данных стабильно работают в production.

---

## Текущий следующий шаг

Сначала нужно убедиться, что последние изменения backend действительно отправлены в GitHub и успешно развернуты на Render. После этого — проверить базовые операции CRM, и только затем подключать источник российских закупок.
