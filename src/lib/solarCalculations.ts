import type {
  Appliance,
  ApplianceCategory,
  LoadSummary,
  SolarConfiguration,
  SystemPreferences,
  WeatherData,
} from "../types";

const DIVERSITY_FACTOR = 0.7;

export function calculateLoad(appliances: Appliance[]): LoadSummary {
  const byCategory = {} as Record<ApplianceCategory, number>;

  let dailyEnergyWh = 0;
  let peakLoadW = 0;

  for (const appliance of appliances) {
    const dailyWh =
      appliance.watts * appliance.hoursPerDay * appliance.quantity;
    dailyEnergyWh += dailyWh;
    peakLoadW += appliance.watts * appliance.quantity;

    byCategory[appliance.category] =
      (byCategory[appliance.category] ?? 0) + dailyWh / 1000;
  }

  const dailyEnergyKwh = dailyEnergyWh / 1000;
  const adjustedPeakLoad = Math.ceil(peakLoadW * DIVERSITY_FACTOR);

  return {
    dailyEnergyKwh: Math.round(dailyEnergyKwh * 100) / 100,
    peakLoadW: adjustedPeakLoad,
    monthlyEnergyKwh: Math.round(dailyEnergyKwh * 30 * 100) / 100,
    byCategory,
  };
}

export function calculateSolarConfiguration(
  load: LoadSummary,
  weather: WeatherData,
  preferences: SystemPreferences
): SolarConfiguration {
  const {
    autonomyDays,
    batteryDepthOfDischarge,
    panelWattage,
    systemEfficiency,
    includeBattery,
    gridTied,
  } = preferences;

  const effectiveSunHours = weather.peakSunHours * systemEfficiency;
  const safetyMargin = 1.15;

  const requiredPanelWattage = Math.ceil(
    (load.dailyEnergyKwh * 1000 * safetyMargin) / effectiveSunHours
  );

  const recommendedPanelCount = Math.max(
    1,
    Math.ceil(requiredPanelWattage / panelWattage)
  );

  const totalPanelWattage = recommendedPanelCount * panelWattage;

  const estimatedDailyGenerationKwh =
    Math.round(
      ((totalPanelWattage * effectiveSunHours) / 1000) * 100
    ) / 100;

  const coveragePercent = Math.min(
    100,
    Math.round((estimatedDailyGenerationKwh / load.dailyEnergyKwh) * 100)
  );

  let batteryCapacityKwh = 0;
  if (includeBattery) {
    batteryCapacityKwh =
      Math.round(
        ((load.dailyEnergyKwh * autonomyDays) / batteryDepthOfDischarge) *
          100
      ) / 100;
  }

  const inverterSizeW = Math.ceil(
    Math.max(load.peakLoadW, totalPanelWattage * 0.8) * 1.25
  );

  const systemType = gridTied
    ? includeBattery
      ? "Hybrid Grid-Tied with Battery Backup"
      : "Grid-Tied (Net Metering)"
    : includeBattery
      ? "Off-Grid with Battery Storage"
      : "Grid-Tied (No Storage)";

  const daysInMonth = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  const monthlyGenerationKwh = weather.monthlyIrradiance.map((irr, i) => {
    const monthSunHours = irr / 3.6;
    const dailyGenKwh =
      (totalPanelWattage * monthSunHours * systemEfficiency) / 1000;
    return (
      Math.round(dailyGenKwh * daysInMonth[i] * 100) / 100
    );
  });

  const notes = buildNotes(
    load,
    weather,
    coveragePercent,
    includeBattery,
    gridTied,
    autonomyDays
  );

  return {
    recommendedPanelCount,
    totalPanelWattage,
    estimatedDailyGenerationKwh,
    batteryCapacityKwh,
    inverterSizeW,
    systemType,
    coveragePercent,
    monthlyGenerationKwh,
    notes,
  };
}

function buildNotes(
  load: LoadSummary,
  weather: WeatherData,
  coveragePercent: number,
  includeBattery: boolean,
  gridTied: boolean,
  autonomyDays: number
): string[] {
  const notes: string[] = [];

  if (coveragePercent >= 100) {
    notes.push(
      "Your system is sized to meet or exceed your daily energy needs on average."
    );
  } else if (coveragePercent >= 80) {
    notes.push(
      "System covers most of your daily usage. Consider adding 1–2 more panels for full coverage."
    );
  } else {
    notes.push(
      "Current sizing may not fully cover peak demand. Adding panels or reducing load is recommended."
    );
  }

  if (weather.avgCloudCover > 60) {
    notes.push(
      `High average cloud cover (${weather.avgCloudCover}%) in your area — battery storage is strongly recommended.`
    );
  }

  if (weather.avgTemperature > 30) {
    notes.push(
      "High temperatures reduce panel efficiency by ~10–15%. Panels are sized with this margin included."
    );
  }

  if (includeBattery && autonomyDays >= 2) {
    notes.push(
      `Battery sized for ${autonomyDays} days of autonomy at ${Math.round(load.dailyEnergyKwh * 100) / 100} kWh/day.`
    );
  }

  if (gridTied && !includeBattery) {
    notes.push(
      "Grid-tied without battery is most cost-effective but offers no backup during outages."
    );
  }

  if (load.peakLoadW > 5000) {
    notes.push(
      "High peak load detected. Consider staggering appliance use to reduce inverter and battery requirements."
    );
  }

  return notes;
}

export const DEFAULT_PREFERENCES: SystemPreferences = {
  autonomyDays: 2,
  batteryDepthOfDischarge: 0.8,
  panelWattage: 400,
  systemEfficiency: 0.75,
  includeBattery: true,
  gridTied: true,
};
