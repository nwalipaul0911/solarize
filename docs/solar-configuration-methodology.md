# Solarize — Solar Configuration Calculation Methodology

**Version:** 1.0  
**Application:** Solarize Web Configurator  
**Purpose:** Planning-grade sizing of residential solar systems based on user load, location, and preferences.

---

## 1. Overview

Solarize recommends a solar power system through a four-stage pipeline:

1. **Load profiling** — Calculate daily energy consumption and peak demand from appliances.
2. **Weather analysis** — Fetch 12 months of solar irradiance and climate data for the user's location.
3. **System sizing** — Derive panel count, battery capacity, and inverter rating.
4. **Recommendations** — Generate contextual notes based on coverage, weather, and preferences.

All calculations are **approximations for planning**. Final design should be validated by a licensed installer.

---

## 2. Inputs

### 2.1 Appliance load profile

Each appliance is defined by:

| Field | Symbol | Unit | Description |
|-------|--------|------|-------------|
| Rated power | P | W | Nameplate wattage |
| Daily usage | h | hours/day | Average hours running per day |
| Quantity | n | count | Number of identical units |

### 2.2 Location

Geographic coordinates (latitude, longitude) are used to fetch weather data. Country metadata is used for display only.

**Data sources:**
- Location search: OpenStreetMap Nominatim
- Geolocation fallback: BigDataCloud reverse geocoding

### 2.3 Weather data

Fetched from the **Open-Meteo Archive API** for the past 12 months at the user's coordinates.

| Metric | API field | Unit |
|--------|-----------|------|
| Daily solar irradiance | `shortwave_radiation_sum` | MJ/m²/day |
| Mean temperature | `temperature_2m_mean` | °C |
| Mean cloud cover | `cloud_cover_mean` | % |

### 2.4 User preferences

| Preference | Default | Range / Options |
|------------|---------|-----------------|
| Panel wattage | 400 W | 300, 400, 500, 550 W |
| System efficiency | 75% | 65%, 75%, 85% |
| Include battery | Yes | Yes / No |
| Grid-tied | Yes | Yes / No |
| Backup autonomy | 2 days | 1–5 days |
| Battery depth of discharge (DoD) | 80% | 50%–90% |

---

## 3. Load Calculation

### 3.1 Daily energy consumption

For each appliance *i*:

```
DailyWhᵢ = Pᵢ × hᵢ × nᵢ
```

Total daily energy:

```
DailyWh = Σ DailyWhᵢ
DailyKWh = DailyWh / 1000
```

### 3.2 Peak load (simultaneous demand)

Raw peak load assumes all appliances could run at once:

```
PeakLoadRaw = Σ (Pᵢ × nᵢ)
```

A **diversity factor** of 0.7 is applied to reflect that not all appliances run simultaneously:

```
PeakLoadW = ⌈PeakLoadRaw × 0.7⌉
```

### 3.3 Monthly consumption (for charts)

```
MonthlyKWh = DailyKWh × 30
```

### 3.4 Category breakdown

Energy is grouped by appliance category (lighting, kitchen, climate, etc.) for the results chart.

---

## 4. Weather & Solar Resource

### 4.1 Peak sun hours

Average daily irradiance is converted to equivalent peak sun hours:

```
PeakSunHours = AvgDailyIrradiance / 3.6
```

**Conversion basis:** 1 peak sun hour ≈ 1 kWh/m² of solar energy ≈ 3.6 MJ/m².

### 4.2 Effective sun hours

System losses (cabling, inverter, soiling, orientation) are captured in the user-selected efficiency factor:

```
EffectiveSunHours = PeakSunHours × SystemEfficiency
```

Example: 5.0 peak sun hours × 75% efficiency = **3.75 effective sun hours/day**.

### 4.3 Monthly irradiance

Daily irradiance values are averaged by calendar month to produce 12 monthly data points used for seasonal generation charts.

---

## 5. Solar Panel Sizing

### 5.1 Required panel wattage

A **15% safety margin** is applied to daily load:

```
RequiredPanelW = ⌈(DailyKWh × 1000 × 1.15) / EffectiveSunHours⌉
```

### 5.2 Panel count

Panels are rounded up to whole units based on selected panel wattage:

```
PanelCount = max(1, ⌈RequiredPanelW / PanelWattage⌉)
TotalPanelW = PanelCount × PanelWattage
```

### 5.3 Estimated daily generation

```
DailyGenerationKWh = (TotalPanelW × EffectiveSunHours) / 1000
```

### 5.4 Coverage percentage

```
Coverage% = min(100, round(DailyGenerationKWh / DailyKWh × 100))
```

---

## 6. Battery Sizing

When battery storage is enabled:

```
BatteryKWh = (DailyKWh × AutonomyDays) / DoD
```

Where:
- **AutonomyDays** = number of days of backup without solar input
- **DoD** = usable fraction of battery capacity (e.g. 0.80 for 80%)

**Example:** 10 kWh/day load, 2 days autonomy, 80% DoD → **25 kWh** battery.

---

## 7. Inverter Sizing

The inverter must handle peak load and a fraction of panel output:

```
InverterW = ⌈max(PeakLoadW, TotalPanelW × 0.8) × 1.25⌉
```

The **1.25× headroom** accounts for startup surges and future load growth.

---

## 8. System Type Classification

| Grid-tied | Battery | System type |
|-----------|---------|-------------|
| Yes | Yes | Hybrid Grid-Tied with Battery Backup |
| Yes | No | Grid-Tied (Net Metering) |
| No | Yes | Off-Grid with Battery Storage |
| No | No | Grid-Tied (No Storage) |

---

## 9. Monthly Generation Estimate

For each month *m*:

```
MonthSunHours = MonthlyIrradiance[m] / 3.6
DailyGenMonth = (TotalPanelW × MonthSunHours × SystemEfficiency) / 1000
MonthlyGenKWh[m] = DailyGenMonth × DaysInMonth[m]
```

Days per month: Jan 31, Feb 28, Mar 31, Apr 30, May 31, Jun 30, Jul 31, Aug 31, Sep 30, Oct 31, Nov 30, Dec 31.

Monthly generation is compared against flat monthly consumption (`DailyKWh × 30`) in the results chart.

---

## 10. Automated Recommendations

The system generates notes based on these rules:

| Condition | Recommendation |
|-----------|----------------|
| Coverage ≥ 100% | System meets or exceeds daily needs on average |
| Coverage 80–99% | Consider 1–2 additional panels |
| Coverage < 80% | Add panels or reduce load |
| Cloud cover > 60% | Battery storage strongly recommended |
| Avg temperature > 30°C | Note efficiency reduction; margin included in sizing |
| Battery + autonomy ≥ 2 days | State backup duration and daily kWh |
| Grid-tied, no battery | Most cost-effective but no outage backup |
| Peak load > 5 kW | Stagger appliance use to reduce requirements |

---

## 11. Worked Example

**Inputs:**
- Load: 12 kWh/day, peak 3,500 W (after diversity factor)
- Location peak sun hours: 4.8 hrs/day
- System efficiency: 75%
- Panel wattage: 400 W
- Battery: enabled, 2 days autonomy, 80% DoD

**Calculations:**

```
EffectiveSunHours = 4.8 × 0.75 = 3.6
RequiredPanelW = ⌈(12 × 1000 × 1.15) / 3.6⌉ = ⌈3833⌉ = 3833 W
PanelCount = ⌈3833 / 400⌉ = 10 panels
TotalPanelW = 4000 W
DailyGeneration = (4000 × 3.6) / 1000 = 14.4 kWh
Coverage = min(100, 14.4 / 12 × 100) = 100%
Battery = (12 × 2) / 0.8 = 30 kWh
Inverter = ⌈max(3500, 4000 × 0.8) × 1.25⌉ = ⌈5000⌉ = 5000 W
```

**Result:** 10 × 400 W panels, 30 kWh battery, 5 kW inverter.

---

## 12. Constants Reference

| Constant | Value | Used in |
|----------|-------|---------|
| Diversity factor | 0.7 | Peak load adjustment |
| Safety margin | 1.15 (15%) | Panel sizing |
| Irradiance conversion | 3.6 MJ/m² per peak sun hour | Weather → sun hours |
| Inverter panel factor | 0.8 | Inverter sizing |
| Inverter headroom | 1.25 (25%) | Inverter sizing |
| Monthly consumption factor | 30 days | Chart comparison |

---

## 13. Limitations & Assumptions

1. **Flat load profile** — Daily consumption is averaged; no hourly load curve is modeled.
2. **No shading analysis** — Assumes unshaded panels at optimal tilt/orientation unless reflected in system efficiency.
3. **Historical weather** — Past 12 months may not represent future conditions.
4. **No grid export limits** — Net metering rules vary by utility and region.
5. **Battery chemistry** — DoD applies generically; actual limits depend on battery type (LiFePO₄, lead-acid, etc.).
6. **No cost estimates** — Pricing is excluded; consult local installers for quotes.

---

## 14. Data Flow Diagram

```
Appliances → Load Calculator → Daily kWh, Peak W
                                    ↓
Location → Open-Meteo API → Peak Sun Hours, Monthly Irradiance
                                    ↓
User Preferences → System Parameters (efficiency, battery, panels)
                                    ↓
                         Solar Configuration Engine
                                    ↓
              Panels | Battery | Inverter | Charts | Notes
```

---

*Document generated for the Solarize project. Calculation logic implemented in `src/lib/solarCalculations.ts` and `src/lib/weatherApi.ts`.*
