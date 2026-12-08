import WEATHER_TOKEN from "../../weatherToken.mjs";

// Adapter — общение с WeatherAPI.com (текущая погода).
// Возвращает данные, а не текст для пользователя: текст формирует use case.

const CITY_NOT_FOUND_CODE = 1006;

export const weatherApiClient = {
  baseUrl: "https://api.weatherapi.com/v1",
  timeoutMs: 5000,

  // Возвращает { city, country, tempC, feelsLikeC, condition, humidity, windKph }
  // или null, если город не найден. При сбое сервиса бросает ошибку.
  async getCurrentWeather(city) {
    const url = `${this.baseUrl}/current.json?key=${WEATHER_TOKEN}&q=${encodeURIComponent(city)}&lang=ru`;
    const response = await fetch(url, { signal: AbortSignal.timeout(this.timeoutMs) });
    const data = await response.json().catch(() => null);

    if (!response.ok) {
      if (data?.error?.code === CITY_NOT_FOUND_CODE) {
        return null;
      }
      throw new Error(`WeatherAPI ${response.status}: ${data?.error?.message ?? "unknown error"}`);
    }

    return {
      city: data.location.name,
      country: data.location.country,
      tempC: data.current.temp_c,
      feelsLikeC: data.current.feelslike_c,
      condition: data.current.condition.text,
      humidity: data.current.humidity,
      windKph: data.current.wind_kph,
    };
  },
};
