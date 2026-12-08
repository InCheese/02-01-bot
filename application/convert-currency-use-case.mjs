import { telegramApiClient } from "../adapters/telegram-api-client.mjs";
import { frankfurterApiClient } from "../adapters/frankfurter-api-client.mjs";

// Application — /convert <сумма> <валюта>: перевод суммы в доллары США

const USAGE = "Формат: /convert <сумма> <валюта>, например /convert 100 EUR";
const AMOUNT_PATTERN = /^\d+([.,]\d+)?$/; // 100, 99.5, 99,5 — без минусов, 1e5 и прочего
const CURRENCY_PATTERN = /^[A-Z]{3}$/;
const MAX_AMOUNT = 1e12;

const formatNumber = (value) => Number(value.toFixed(2)).toString();

export const convertCurrencyUseCase = {
  async execute(chatId, args) {
    const parts = args.trim().split(/\s+/).filter(Boolean);

    if (parts.length !== 2) {
      await telegramApiClient.sendMessage(chatId, USAGE);
      return;
    }

    const [amountText, currencyText] = parts;
    const currency = currencyText.toUpperCase();

    if (!AMOUNT_PATTERN.test(amountText)) {
      await telegramApiClient.sendMessage(chatId, `«${amountText}» — не похоже на сумму. Нужно положительное число.\n${USAGE}`);
      return;
    }

    const amount = Number(amountText.replace(",", "."));

    if (amount <= 0 || amount > MAX_AMOUNT) {
      await telegramApiClient.sendMessage(chatId, `Сумма должна быть больше 0 и не больше ${MAX_AMOUNT.toLocaleString("ru-RU")}.`);
      return;
    }
    if (!CURRENCY_PATTERN.test(currency)) {
      await telegramApiClient.sendMessage(chatId, `«${currencyText}» — не похоже на код валюты. Нужны 3 латинские буквы, например EUR.\n${USAGE}`);
      return;
    }
    if (currency === "USD") {
      await telegramApiClient.sendMessage(chatId, `${formatNumber(amount)} USD = ${formatNumber(amount)} USD — это уже доллары 🙂`);
      return;
    }

    let quote;
    try {
      quote = await frankfurterApiClient.getRateToUsd(currency);
    } catch (error) {
      console.error("getRateToUsd failed:", error.message);
      await telegramApiClient.sendMessage(chatId, "Сервис курсов валют сейчас недоступен 😔 Попробуйте чуть позже.");
      return;
    }

    if (!quote) {
      await telegramApiClient.sendMessage(chatId, await this.unknownCurrencyText(currency));
      return;
    }

    await telegramApiClient.sendMessage(
      chatId,
      `${formatNumber(amount)} ${currency} = ${formatNumber(amount * quote.rate)} USD\n` +
        `Курс: 1 ${currency} = ${quote.rate} USD (ЕЦБ, ${quote.date})`,
    );
  },

  async unknownCurrencyText(currency) {
    try {
      const currencies = await frankfurterApiClient.getCurrencies();
      return `Валюта ${currency} не поддерживается. Доступные: ${currencies.join(", ")}`;
    } catch (error) {
      console.error("getCurrencies failed:", error.message);
      return `Валюта ${currency} не поддерживается. Попробуйте, например, EUR, GBP или JPY.`;
    }
  },
};
