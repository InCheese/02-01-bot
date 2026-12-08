# home-work1 — правила домашнего задания

Домашка учебного проекта `01-bot` (Telegram-бот на Node.js + Hono, webhook): бот с командами `/start`, `/weather <город>`, `/convert <сумма> <валюта>`, разложенный по слоям урезанной чистой архитектуры. Эти правила действуют для файлов этой папки. Описание для проверяющих — в `README.md`.

## Общение

- Отвечать на русском.
- Делать минимальное изменение, которое просили. Ничего сверх запроса не добавлять. Если без добавления не обойтись (например, чтобы не заваливать API запросами), сделать его и явно сказать, что это и зачем.
- Перед правкой перечитывать файл: пользователь часто меняет код сам между запросами. Его правки — текущее состояние, их не откатывать.

## Структура папки

```
home-work1/
├── index.mjs                         ← запуск Hono-сервера
├── presentation/                     ← http-app, not-found-handler, telegram-webhook-router, telegram-command-router
├── application/                      ← *-use-case.mjs, help-text.mjs
├── adapters/                         ← telegram-api-client, weather-api-client, frankfurter-api-client
└── docs/                             ← bot-dialog.png, c4/*.puml + *.png
```

- Файлы других этапов (`../01-simplest-bot` … `../07-hono-simple-backend`) из этой папки не менять, если не просили.
- Секреты лежат на уровень выше папки — в `01-bot/token.mjs` (токен бота), `01-bot/weatherToken.mjs` (ключ WeatherAPI), `01-bot/webhookSecret.mjs`. Импорт из слоёв: `import TOKEN from "../../token.mjs"`. Все в `.gitignore`: никогда не коммитить, не выводить содержимое, не вставлять значения в код.

## Git

- Репозиторий — вся папка `01-bot` (корень на уровень выше), remote `https://github.com/InCheese/01-bot.git`, ветка `main`. Git-команды выполнять из корня `01-bot`.
- Коммитить и пушить только по просьбе. «Закоммить» — только коммит; пушить, когда просят отправить на GitHub.
- Перед коммитом проверять, что токен не попал в индекс.
- Сообщения коммитов — на английском, кратко, по сути изменения.

## Стиль кода

- JavaScript, ES-модули, файлы `.mjs`, без сборки и без зависимостей (встроенный `fetch`).
- **Не использовать классы.** Вместо них — литералы объектов с методами: `const startUseCase = { async execute() {...} }`. Состояние — полем объекта (`offset: 0`), доступ через `this`.
- Имена файлов — kebab-case (`weather-api-client.mjs`), имена объектов внутри — camelCase (`weatherApiClient`).
- Пока без инверсии зависимостей: слои импортируют друг друга напрямую, без портов, фабрик `createX(deps)` и Composition Root.
- Экспорт — именованный: `export const telegramApiClient = {...}`. Импорт между слоями — относительным путём через `../`: `import { telegramApiClient } from "../adapters/telegram-api-client.mjs"`.
- Отступ 2 пробела, двойные кавычки, точки с запятой.
- Для вывода объектов в консоль — `JSON.stringify(value, null, 2)`, чтобы видеть вложенные поля, а не `[Object]`.

## Архитектура (урезанная чистая архитектура)

Три слоя, каждый в своей папке. Вызовы идут в одну сторону:

```
presentation  →  application  →  adapters
```

| Папка | Что там | Сейчас |
|---|---|---|
| `presentation/` | Точка входа: webhook, разбор команды, выбор use case | `telegramWebhookRouter`, `telegramCommandRouter`, `httpApp`, `notFoundHandler` |
| `application/` | Сценарии бота (use cases), метод `execute`; проверка ввода и текст для пользователя | `startUseCase`, `getWeatherUseCase`, `convertCurrencyUseCase`, `unknownCommandUseCase` |
| `adapters/` | HTTP к внешним API; возвращают данные (или `null`, если не найдено), бросают ошибку при сбое; текст для пользователя не формируют | `telegramApiClient`, `weatherApiClient`, `frankfurterApiClient` |

- Названия — из терминов чистой архитектуры: `…UseCase`, `…Router`, `…ApiClient`. Один объект — один файл, имя файла — имя объекта в kebab-case.
- Новый use case — новый файл в `application/`, новый внешний сервис — в `adapters/`.
- `index.mjs` только собирает Hono-приложение из presentation и запускает `serve`. Логики бота в нём нет.
- При новых adapters/use case'ах обновлять C4-диаграммы в `docs/c4/` и перерисовывать PNG: `plantuml -tpng *.puml` из `docs/c4`.
- Новые слои (entities, gateways, controllers) не вводить, пока не попросят.

## Telegram

- Обновления приходят на `POST /webhook` (туннель cloudflared → localhost:3002); секрет проверяется по заголовку `X-Telegram-Bot-Api-Secret-Token`. Адрес туннеля — в `WEBHOOK_URL` в `presentation/http-app.mjs`.
- Отвечать — через `sendMessage` в тот же `chat_id`. Обновления без `message` пропускать; сообщения без текста — подсказка со списком команд.
- На webhook всегда отвечать 200, даже если обработка упала (ошибку — в лог), иначе Telegram будет повторять update.

## Проверка

- После правки — `node --check <файл>`. Проверять, что импорты находят друг друга: импортировать модуль, не запуская бота, например из этой папки `node -e 'import("./presentation/telegram-webhook-router.mjs")'`.
- Запуск бота — `npm run tunnel` и `npm start` из этой папки. Самому не запускать без просьбы; в ответе честно говорить, что проверено, а что нет.
