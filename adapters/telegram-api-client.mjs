import TOKEN from "../../token.mjs";
import WEBHOOK_SECRET from "../../webhookSecret.mjs";

// Adapter — общение с внешним миром (Telegram Bot API)

export const telegramApiClient = {
  baseUrl: `https://api.telegram.org/bot${TOKEN}`,

  async getUpdates(offset) {
    const response = await fetch(`${this.baseUrl}/getUpdates?offset=${offset}`);
    const data = await response.json();
    return data.result;
  },

  async sendMessage(chatId, text) {
    const response = await fetch(`${this.baseUrl}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text }),
    });

    if (!response.ok) {
      throw new Error(`Telegram sendMessage ${response.status}: ${await response.text()}`);
    }
  },

  async setWebhook(webhookUrl) {

    const response = await fetch(`${this.baseUrl}/setWebhook`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url: webhookUrl, secret_token: WEBHOOK_SECRET }),
    });
    return response.json();
  },
};
