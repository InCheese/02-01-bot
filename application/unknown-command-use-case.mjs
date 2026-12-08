import { telegramApiClient } from "../adapters/telegram-api-client.mjs";
import { HELP_TEXT } from "./help-text.mjs";

// Application — ответ на всё, что не является известной командой

export const unknownCommandUseCase = {
  async execute(chatId) {
    await telegramApiClient.sendMessage(chatId, `Не понимаю это сообщение 🤔\n\n${HELP_TEXT}`);
  },
};
