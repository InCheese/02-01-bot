import { startUseCase } from "../application/start-use-case.mjs";
import { getWeatherUseCase } from "../application/get-weather-use-case.mjs";
import { convertCurrencyUseCase } from "../application/convert-currency-use-case.mjs";
import { unknownCommandUseCase } from "../application/unknown-command-use-case.mjs";

// Presentation — разбирает текст сообщения на команду и аргументы
// и вызывает нужный use case. "/weather@MyBot Минск" → command "/weather", args "Минск"

const useCases = {
  "/start": startUseCase,
  "/weather": getWeatherUseCase,
  "/convert": convertCurrencyUseCase,
};

const parseCommand = (text) => {
  const match = text.trim().match(/^(\/\w+)(@\w+)?(?:\s+([\s\S]*))?$/);
  if (!match) {
    return null;
  }
  return { command: match[1].toLowerCase(), args: match[3] ?? "" };
};

export const telegramCommandRouter = {
  async handle(chatId, text) {
    const parsed = text ? parseCommand(text) : null;
    const useCase = parsed ? useCases[parsed.command] : undefined;

    if (!useCase) {
      await unknownCommandUseCase.execute(chatId);
      return;
    }

    await useCase.execute(chatId, parsed.args);
  },
};
