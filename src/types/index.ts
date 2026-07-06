export interface Appliance {
  id: string;
  name: string;
  watts: number;
  hoursPerDay: number;
  quantity: number;
  category: ApplianceCategory;
}

export type ApplianceCategory =
  | "lighting"
  | "kitchen"
  | "climate"
  | "entertainment"
  | "laundry"
  | "office"
  | "other";

export interface PresetAppliance {
  name: string;
  watts: number;
  hoursPerDay: number;
  category: ApplianceCategory;
}

export interface Location {
  name: string;
  latitude: number;
  longitude: number;
  country?: string;
  countryCode?: string;
}

export interface WeatherData {
  peakSunHours: number;
  avgDailyIrradiance: number;
  avgTemperature: number;
  avgCloudCover: number;
  monthlyIrradiance: number[];
  monthlyTemperature: number[];
}

export interface SystemPreferences {
  autonomyDays: number;
  batteryDepthOfDischarge: number;
  panelWattage: number;
  systemEfficiency: number;
  includeBattery: boolean;
  gridTied: boolean;
}

export interface LoadSummary {
  dailyEnergyKwh: number;
  peakLoadW: number;
  monthlyEnergyKwh: number;
  byCategory: Record<ApplianceCategory, number>;
}

export interface SolarConfiguration {
  recommendedPanelCount: number;
  totalPanelWattage: number;
  estimatedDailyGenerationKwh: number;
  batteryCapacityKwh: number;
  inverterSizeW: number;
  systemType: string;
  coveragePercent: number;
  monthlyGenerationKwh: number[];
  notes: string[];
}

export interface AnalysisResult {
  location: Location;
  weather: WeatherData;
  load: LoadSummary;
  configuration: SolarConfiguration;
  preferences: SystemPreferences;
}
