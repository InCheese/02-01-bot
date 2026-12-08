import { Hono } from "hono";
import WEBHOOK_SECRET from "../../webhookSecret.mjs";
import { telegramCommandRouter } from "./telegram-command-router.mjs";

// Presentation — Telegram webhook router: маршруты, на которые Telegram присылает обновления (update).
// Отдельное Hono-приложение, монтируется в index.mjs через app.route("/webhook", ...)

export const telegramWebhookRouter = new Hono();

// POST /webhook
telegramWebhookRouter.post("/", async (c) => {
  // Telegram присылает секрет из setWebhook в этом заголовке
  if (c.req.header("X-Telegram-Bot-Api-Secret-Token") !== WEBHOOK_SECRET) {
    return c.json({ error: "Forbidden" }, 403);
  }

  const update = await c.req.json().catch(() => null);
  const message = update?.message;

  // Бывают обновления без сообщения (edited_message, my_chat_member и т.п.) — их пропускаем
  if (!message) {
    return c.json({});
  }

  try {
    // text нет у стикеров, фото и т.п. — роутер ответит подсказкой
    await telegramCommandRouter.handle(message.chat.id, message.text);
  } catch (error) {
    // Отвечаем Telegram 200, иначе он будет повторять этот update снова и снова
    console.error("update handling failed:", error.message);
  }

  return c.json({});
});
