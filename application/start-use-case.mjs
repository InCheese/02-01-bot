import { telegramApiClient } from "../adapters/telegram-api-client.mjs";
import { HELP_TEXT } from "./help-text.mjs";

// Application — /start: приветствие и список команд

export const startUseCase = {
  async execute(chatId) {
    await telegramApiClient.sendMessage(chatId, `Привет! Я подскажу погоду и переведу деньги в доллары.\n\n${HELP_TEXT}`);
  },
};
