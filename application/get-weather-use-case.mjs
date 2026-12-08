import { telegramApiClient } from "../adapters/telegram-api-client.mjs";
import { weatherApiClient } from "../adapters/weather-api-client.mjs";

// Application — /weather <город>: текущая погода в городе

const MAX_CITY_LENGTH = 100;

const formatWeather = (weather) => [
  `Погода сейчас: ${weather.city}, ${weather.country}`,
  `🌡 ${weather.tempC}°C, ощущается как ${weather.feelsLikeC}°C`,
  `☁️ ${weather.condition}`,
  `💧 Влажность ${weather.humidity}%`,
  `💨 Ветер ${weather.windKph} км/ч`,
].join("\n");

export const getWeatherUseCase = {
  async execute(chatId, args) {
    const city = args.trim();

    if (!city) {
      await telegramApiClient.sendMessage(chatId, "Укажите город после команды, например: /weather Минск");
      return;
    }
    if (city.length > MAX_CITY_LENGTH) {
      await telegramApiClient.sendMessage(chatId, "Слишком длинное название города. Пример: /weather Минск");
      return;
    }

    let weather;
    try {
      weather = await weatherApiClient.getCurrentWeather(city);
    } catch (error) {
      console.error("getCurrentWeather failed:", error.message);
      await telegramApiClient.sendMessage(chatId, "Сервис погоды сейчас недоступен 😔 Попробуйте чуть позже.");
      return;
    }

    if (!weather) {
      await telegramApiClient.sendMessage(chatId, `Не нашёл город «${city}». Проверьте название, например: /weather Минск`);
      return;
    }

    await telegramApiClient.sendMessage(chatId, formatWeather(weather));
  },
};
