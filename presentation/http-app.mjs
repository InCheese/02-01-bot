import { telegramApiClient } from "../adapters/telegram-api-client.mjs";

// Presentation — что делать, когда сервер запустился:
// сообщить адрес и зарегистрировать вебхук в Telegram.
// Подключается в index.mjs вторым аргументом serve(...)

// Публичный HTTPS-адрес, по которому Telegram будет слать обновления
// (например, адрес туннеля ngrok/cloudflared + /webhook)
const WEBHOOK_URL = "https://telephone-lease-hay-geographical.trycloudflare.com"+"/webhook";

export const httpApp = async (info) => {
  console.log(`Server is running: http://localhost:${info.port}`);

  try {
    const result =  await telegramApiClient.setWebhook(WEBHOOK_URL);
    console.log("setWebhook:", result);
  } catch (error) {
    console.error("setWebhook failed:", error.cause?.code ?? error.message);
  }
};
