import type { PresetAppliance } from "../types";

export const APPLIANCE_PRESETS: PresetAppliance[] = [
  { name: "LED Bulb", watts: 10, hoursPerDay: 6, category: "lighting" },
  { name: "Ceiling Fan", watts: 75, hoursPerDay: 8, category: "climate" },
  { name: "Refrigerator", watts: 150, hoursPerDay: 24, category: "kitchen" },
  { name: "Microwave", watts: 1000, hoursPerDay: 0.5, category: "kitchen" },
  { name: "Electric Kettle", watts: 1500, hoursPerDay: 0.25, category: "kitchen" },
  { name: "TV (LED 55\")", watts: 100, hoursPerDay: 4, category: "entertainment" },
  { name: "Laptop", watts: 65, hoursPerDay: 6, category: "office" },
  { name: "Desktop PC", watts: 200, hoursPerDay: 8, category: "office" },
  { name: "Wi-Fi Router", watts: 12, hoursPerDay: 24, category: "office" },
  { name: "Air Conditioner (1.5 ton)", watts: 1500, hoursPerDay: 6, category: "climate" },
  { name: "Washing Machine", watts: 500, hoursPerDay: 1, category: "laundry" },
  { name: "Water Heater", watts: 2000, hoursPerDay: 1, category: "other" },
  { name: "Electric Iron", watts: 1000, hoursPerDay: 0.5, category: "laundry" },
  { name: "Phone Charger", watts: 10, hoursPerDay: 3, category: "other" },
  { name: "Dishwasher", watts: 1800, hoursPerDay: 1, category: "kitchen" },
];

export const CATEGORY_LABELS: Record<string, string> = {
  lighting: "Lighting",
  kitchen: "Kitchen",
  climate: "Climate Control",
  entertainment: "Entertainment",
  laundry: "Laundry",
  office: "Office & Tech",
  other: "Other",
};
