# Solarize

A web application that helps you design the optimal solar power system for your home. Enter your electrical load, set your location, and get a tailored configuration based on real local weather and solar irradiance data.

## Features

- **Load calculator** — Add appliances manually or from presets (lighting, kitchen, climate, office, etc.)
- **Location-aware sizing** — Uses your coordinates to fetch 12 months of solar irradiance, temperature, and cloud cover
- **Smart recommendations** — Panel count, battery capacity, inverter sizing, and system type (grid-tied, off-grid, hybrid)
- **Visual insights** — Monthly generation vs. consumption charts and load breakdown by category

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

## How It Works

1. **Load Profile** — List your appliances with wattage, daily usage hours, and quantity
2. **Location** — Search for your city or use browser geolocation
3. **Preferences** — Choose panel wattage, battery backup, grid-tied vs. off-grid, autonomy days
4. **Results** — Get a full solar system configuration with notes and recommendations

### Data Sources

- **Solar irradiance & weather**: [Open-Meteo Archive API](https://open-meteo.com/en/docs/historical-weather-api) (free, no API key)
- **Geocoding**: [OpenStreetMap Nominatim](https://nominatim.org/) (free, no API key)

### Sizing Methodology

- Daily energy need = Σ (watts × hours/day × quantity) for all appliances
- Peak sun hours derived from average daily solar irradiance at your location
- Panel count = daily kWh × safety margin ÷ (panel wattage × peak sun hours × system efficiency)
- Battery capacity = daily kWh × autonomy days ÷ depth of discharge
- Inverter sized to 125% of peak simultaneous load

## Tech Stack

- React 18 + TypeScript
- Vite
- Tailwind CSS
- Lucide icons

## Monetization (Google AdSense)

Solarize includes built-in ad slots powered by [Google AdSense](https://www.google.com/adsense/).

### Setup

1. **Apply for AdSense** at [google.com/adsense](https://www.google.com/adsense/) and get your site approved.
2. **Create 3 ad units** in the AdSense dashboard (Display ads):
   - **Banner** — horizontal, for below the header
   - **Content** — rectangle, for the results page
   - **Footer** — horizontal, above the footer
3. **Copy `env.example` to `.env`** and fill in your IDs:

```bash
cp env.example .env
```

```env
VITE_ADS_ENABLED=true
VITE_ADSENSE_PUBLISHER_ID=ca-pub-XXXXXXXXXXXXXXXX
VITE_ADSENSE_SLOT_BANNER=1234567890
VITE_ADSENSE_SLOT_CONTENT=1234567890
VITE_ADSENSE_SLOT_FOOTER=1234567890
```

4. **Update `public/ads.txt`** with your publisher line from AdSense (Account → ads.txt).
5. **Deploy to a custom domain** — AdSense requires a live, publicly accessible site with real content and traffic.
6. **Add a privacy policy** — required by AdSense and GDPR; disclose use of cookies and third-party ads.

In development, set `VITE_ADS_SHOW_PLACEHOLDERS=true` to preview ad slot locations. With no credentials, ads are hidden by default.

## Build

```bash
npm run build
npm run preview
```

## Documentation

Configuration methodology (formulas, constants, worked example):

- **PDF:** [docs/solar-configuration-methodology.pdf](docs/solar-configuration-methodology.pdf)
- **Markdown:** [docs/solar-configuration-methodology.md](docs/solar-configuration-methodology.md)

Regenerate the PDF:

```bash
python3 -m venv .venv-pdf && .venv-pdf/bin/pip install fpdf2
.venv-pdf/bin/python scripts/generate-methodology-pdf.py
```

## Disclaimer

Cost estimates and sizing recommendations are approximations for planning purposes. Consult a licensed solar installer for final system design, permits, installation, and pricing.
