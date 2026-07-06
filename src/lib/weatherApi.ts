import type { Location, WeatherData } from "../types";

interface OpenMeteoResponse {
  daily: {
    shortwave_radiation_sum: number[];
    temperature_2m_mean: number[];
    cloud_cover_mean: number[];
  };
  hourly?: {
    shortwave_radiation: number[];
  };
}

export async function fetchWeatherData(location: Location): Promise<WeatherData> {
  const endDate = new Date();
  const startDate = new Date();
  startDate.setFullYear(startDate.getFullYear() - 1);

  const formatDate = (d: Date) => d.toISOString().split("T")[0];

  const params = new URLSearchParams({
    latitude: String(location.latitude),
    longitude: String(location.longitude),
    start_date: formatDate(startDate),
    end_date: formatDate(endDate),
    daily:
      "shortwave_radiation_sum,temperature_2m_mean,cloud_cover_mean",
    timezone: "auto",
  });

  const response = await fetch(
    `https://archive-api.open-meteo.com/v1/archive?${params}`
  );

  if (!response.ok) {
    throw new Error("Failed to fetch weather data for this location");
  }

  const data: OpenMeteoResponse = await response.json();
  const irradiance = data.daily.shortwave_radiation_sum;
  const temperatures = data.daily.temperature_2m_mean;
  const cloudCover = data.daily.cloud_cover_mean;

  const avgDailyIrradiance =
    irradiance.reduce((a, b) => a + b, 0) / irradiance.length;

  // Convert MJ/m² to peak sun hours (1 peak sun hour ≈ 1 kWh/m² = 3.6 MJ/m²)
  const peakSunHours = avgDailyIrradiance / 3.6;

  const avgTemperature =
    temperatures.reduce((a, b) => a + b, 0) / temperatures.length;

  const avgCloudCover =
    cloudCover.reduce((a, b) => a + b, 0) / cloudCover.length;

  const monthlyIrradiance = aggregateMonthly(irradiance, startDate);
  const monthlyTemperature = aggregateMonthly(temperatures, startDate);

  return {
    peakSunHours: Math.round(peakSunHours * 100) / 100,
    avgDailyIrradiance: Math.round(avgDailyIrradiance * 100) / 100,
    avgTemperature: Math.round(avgTemperature * 10) / 10,
    avgCloudCover: Math.round(avgCloudCover),
    monthlyIrradiance,
    monthlyTemperature,
  };
}

function aggregateMonthly(values: number[], startDate: Date): number[] {
  const monthly: number[][] = Array.from({ length: 12 }, () => []);

  values.forEach((value, index) => {
    const date = new Date(startDate);
    date.setDate(date.getDate() + index);
    monthly[date.getMonth()].push(value);
  });

  return monthly.map((month) => {
    if (month.length === 0) return 0;
    return Math.round((month.reduce((a, b) => a + b, 0) / month.length) * 100) / 100;
  });
}

export const MONTH_LABELS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];
