// Presentation — ответ на запросы к несуществующим адресам.
// Подключается в index.mjs через app.notFound(notFoundHandler)

export const notFoundHandler = (c) => c.json({ error: "Not found!" }, 404);
