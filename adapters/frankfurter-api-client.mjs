// Adapter — общение с Frankfurter (курсы валют ЕЦБ, ключ не нужен).
// Возвращает данные, а не текст для пользователя: текст формирует use case.

export const frankfurterApiClient = {
  baseUrl: "https://api.frankfurter.dev/v1",
  timeoutMs: 5000,

  // Возвращает { rate, date } — сколько USD стоит 1 единица валюты,
  // или null, если валюту сервис не знает. При сбое сервиса бросает ошибку.
  async getRateToUsd(currency) {
    const url = `${this.baseUrl}/latest?base=${encodeURIComponent(currency)}&symbols=USD`;
    const response = await fetch(url, { signal: AbortSignal.timeout(this.timeoutMs) });

    if (response.status === 404) {
      return null;
    }
    if (!response.ok) {
      throw new Error(`Frankfurter ${response.status}: ${await response.text()}`);
    }

    const data = await response.json();
    return { rate: data.rates.USD, date: data.date };
  },

  // Возвращает массив кодов поддерживаемых валют: ["AUD", "BRL", ...]
  async getCurrencies() {
    const response = await fetch(`${this.baseUrl}/currencies`, { signal: AbortSignal.timeout(this.timeoutMs) });

    if (!response.ok) {
      throw new Error(`Frankfurter ${response.status}: ${await response.text()}`);
    }

    return Object.keys(await response.json());
  },
};
