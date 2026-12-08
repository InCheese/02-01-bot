# Telegram-бот: погода и курсы валют

Домашнее задание по модулю 1. Эхо-бот из уроков превращён в бота с полезными командами.
Node.js + Hono, webhook через туннель cloudflared, три слоя: presentation → application → adapters.

## Команды

| Команда | Что делает | Пример |
|---|---|---|
| `/start` | Приветствие и список команд | `/start` |
| `/weather <город>` | Текущая погода из [WeatherAPI.com](https://www.weatherapi.com/): температура, ощущается как, небо, влажность, ветер | `/weather Минск` |
| `/convert <сумма> <валюта>` | Перевод суммы в USD по курсу ЕЦБ из [Frankfurter](https://frankfurter.dev/) | `/convert 100 EUR` |

На любой другой текст, стикер или неизвестную команду бот отвечает подсказкой со списком команд.

## Скриншот диалога

![Диалог с ботом: /start, /weather, /convert](docs/bot-dialog.png)

## Обработка ошибок

Бот не падает и не молчит. На некорректный ввод и сбои внешних API пользователь получает понятное сообщение:

- `/weather` без города, слишком длинное название, город не найден (WeatherAPI отвечает `400`, код `1006`);
- `/convert` с неверным числом аргументов, нечисловой, отрицательной или нулевой суммой, кодом валюты не из трёх латинских букв;
- валюта, которой нет у Frankfurter (например RUB, BYN, UAH): бот присылает список поддерживаемых валют;
- `/convert … USD`: бот отвечает сам, потому что Frankfurter возвращает `422` на пару USD→USD;
- внешний API недоступен, отвечает ошибкой или не уложился в 5 секунд: «Сервис … сейчас недоступен, попробуйте позже».

Статус ответа проверяется через `response.ok`. Ошибки при обработке сообщения пишутся в лог, а Telegram всё равно получает `200`, чтобы он не присылал то же обновление повторно.

## Структура

```
home-work1/
├── index.mjs                                 ← запуск Hono-сервера
├── presentation/
│   ├── http-app.mjs                          ← при старте регистрирует webhook
│   ├── not-found-handler.mjs                 ← 404 для неизвестных адресов
│   ├── telegram-webhook-router.mjs           ← POST /webhook, проверка секрета
│   └── telegram-command-router.mjs           ← разбор команды и выбор use case
├── application/
│   ├── help-text.mjs                         ← текст подсказки со списком команд
│   ├── start-use-case.mjs
│   ├── get-weather-use-case.mjs
│   ├── convert-currency-use-case.mjs
│   └── unknown-command-use-case.mjs
├── adapters/                                 ← только HTTP и данные, без текста для пользователя
│   ├── telegram-api-client.mjs
│   ├── weather-api-client.mjs
│   └── frankfurter-api-client.mjs
└── docs/
    ├── bot-dialog.png
    └── c4/                                   ← C4-диаграммы: .puml и отрендеренные .png
```

## C4-диаграммы

| Контекст | Контейнеры | Компоненты |
|---|---|---|
| [c4-context.puml](docs/c4/c4-context.puml) | [c4-container.puml](docs/c4/c4-container.puml) | [c4-component.puml](docs/c4/c4-component.puml) |
| ![](docs/c4/c4-context.png) | ![](docs/c4/c4-container.png) | ![](docs/c4/c4-component.png) |

PNG перерисовываются из папки `docs/c4` командой `plantuml -tpng *.puml`.

## Запуск

Секреты лежат на уровень выше, в корне репозитория `01-bot`, и в git не попадают (`.gitignore`):

```js
// token.mjs
export default "<токен бота от @BotFather>";
// weatherToken.mjs
export default "<ключ WeatherAPI.com>";
// webhookSecret.mjs
export default "<любая секретная строка для заголовка webhook>";
```

```bash
npm install
npm run tunnel   # в отдельном терминале; адрес туннеля вставить в WEBHOOK_URL в presentation/http-app.mjs
npm start        # сервер на localhost:3002, при старте вызывает setWebhook
```
