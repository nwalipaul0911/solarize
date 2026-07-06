#!/usr/bin/env python3
"""Generate Solarize configuration methodology PDF."""
from fpdf import FPDF

OUT = "docs/solar-configuration-methodology.pdf"


class PDF(FPDF):
    def header(self):
        self.set_font("Helvetica", "B", 10)
        self.set_text_color(180, 83, 9)
        self.cell(0, 8, "Solarize - Configuration Methodology", align="R")
        self.ln(12)

    def footer(self):
        self.set_y(-15)
        self.set_font("Helvetica", "I", 8)
        self.set_text_color(128, 128, 128)
        self.cell(0, 10, f"Page {self.page_no()}", align="C")

    def section_title(self, num, title):
        self.set_font("Helvetica", "B", 13)
        self.set_text_color(146, 64, 14)
        self.cell(0, 10, f"{num}. {title}", new_x="LMARGIN", new_y="NEXT")
        self.ln(2)

    def sub_title(self, title):
        self.set_font("Helvetica", "B", 11)
        self.set_text_color(120, 53, 15)
        self.cell(0, 8, title, new_x="LMARGIN", new_y="NEXT")
        self.ln(1)

    def body_text(self, text):
        self.set_font("Helvetica", "", 10)
        self.set_text_color(26, 26, 26)
        self.multi_cell(0, 5.5, text)
        self.ln(2)

    def formula(self, text):
        self.set_font("Courier", "", 9.5)
        self.set_fill_color(249, 250, 251)
        self.set_text_color(30, 30, 30)
        self.multi_cell(0, 5, text, fill=True)
        self.ln(3)

    def bullet(self, text):
        self.set_font("Helvetica", "", 10)
        self.set_text_color(26, 26, 26)
        self.multi_cell(0, 5.5, f"  -  {text}")
        self.ln(1)


def main():
    pdf = PDF()
    pdf.set_auto_page_break(auto=True, margin=20)
    pdf.add_page()

    pdf.set_font("Helvetica", "B", 22)
    pdf.set_text_color(180, 83, 9)
    pdf.cell(0, 12, "Solarize", new_x="LMARGIN", new_y="NEXT")
    pdf.set_font("Helvetica", "B", 16)
    pdf.set_text_color(30, 30, 30)
    pdf.cell(0, 10, "Solar Configuration Calculation Methodology", new_x="LMARGIN", new_y="NEXT")
    pdf.ln(4)
    pdf.set_font("Helvetica", "", 10)
    pdf.set_text_color(100, 100, 100)
    pdf.cell(0, 6, "Version 1.0  |  Planning-grade residential solar sizing", new_x="LMARGIN", new_y="NEXT")
    pdf.ln(8)

    pdf.body_text(
        "Solarize recommends a solar power system through a four-stage pipeline: (1) load profiling "
        "from appliances, (2) weather analysis from 12 months of local solar data, (3) system sizing "
        "for panels, battery, and inverter, and (4) contextual recommendations. All results are "
        "approximations for planning - final design should be validated by a licensed installer."
    )

    pdf.section_title("1", "Overview and Data Flow")
    pdf.body_text(
        "Appliances -> Load Calculator -> Daily kWh and Peak W\n"
        "Location -> Open-Meteo API -> Peak Sun Hours and Monthly Irradiance\n"
        "User Preferences -> Efficiency, Battery, Panel settings\n"
        "-> Solar Configuration Engine -> Panels, Battery, Inverter, Charts, Notes"
    )

    pdf.section_title("2", "Inputs")
    pdf.sub_title("2.1 Appliance load profile")
    pdf.body_text("Each appliance: rated power P (watts), daily usage h (hours/day), quantity n.")
    pdf.sub_title("2.2 Location and weather")
    pdf.body_text(
        "Open-Meteo Archive API provides daily shortwave radiation (MJ/m2), mean temperature (C), "
        "and cloud cover (%). Location search uses OpenStreetMap Nominatim."
    )
    pdf.sub_title("2.3 User preferences (defaults)")
    for b in [
        "Panel wattage: 400 W (options: 300, 400, 500, 550 W)",
        "System efficiency: 75% (options: 65%, 75%, 85%)",
        "Include battery: Yes | Grid-tied: Yes",
        "Backup autonomy: 2 days (range 1-5)",
        "Battery depth of discharge: 80% (range 50%-90%)",
    ]:
        pdf.bullet(b)
    pdf.ln(2)

    pdf.section_title("3", "Load Calculation")
    pdf.sub_title("3.1 Daily energy consumption")
    pdf.formula("DailyWh(i) = P(i) x h(i) x n(i)\nDailyKWh = Sum(DailyWh) / 1000")
    pdf.sub_title("3.2 Peak load")
    pdf.formula("PeakLoadRaw = Sum(P(i) x n(i))\nPeakLoadW = ceil(PeakLoadRaw x 0.7)")
    pdf.body_text(
        "A diversity factor of 0.7 reflects that not all appliances run simultaneously. "
        "Monthly consumption for charts: MonthlyKWh = DailyKWh x 30."
    )

    pdf.section_title("4", "Weather and Solar Resource")
    pdf.sub_title("4.1 Peak sun hours")
    pdf.formula("PeakSunHours = AvgDailyIrradiance / 3.6")
    pdf.body_text("Conversion basis: 1 peak sun hour = 1 kWh/m2 of solar energy = 3.6 MJ/m2.")
    pdf.sub_title("4.2 Effective sun hours")
    pdf.formula("EffectiveSunHours = PeakSunHours x SystemEfficiency")
    pdf.body_text("Example: 5.0 peak sun hours x 75% efficiency = 3.75 effective sun hours/day.")

    pdf.section_title("5", "Solar Panel Sizing")
    pdf.formula(
        "RequiredPanelW = ceil((DailyKWh x 1000 x 1.15) / EffectiveSunHours)\n"
        "PanelCount = max(1, ceil(RequiredPanelW / PanelWattage))\n"
        "TotalPanelW = PanelCount x PanelWattage\n"
        "DailyGenerationKWh = (TotalPanelW x EffectiveSunHours) / 1000\n"
        "Coverage% = min(100, round(DailyGenerationKWh / DailyKWh x 100))"
    )
    pdf.body_text("A 15% safety margin (1.15) is applied to daily load when sizing panels.")

    pdf.section_title("6", "Battery Sizing")
    pdf.formula("BatteryKWh = (DailyKWh x AutonomyDays) / DoD")
    pdf.body_text(
        "Example: 10 kWh/day load, 2 days autonomy, 80% DoD yields 25 kWh battery. "
        "Only calculated when battery storage is enabled."
    )

    pdf.section_title("7", "Inverter Sizing")
    pdf.formula("InverterW = ceil(max(PeakLoadW, TotalPanelW x 0.8) x 1.25)")
    pdf.body_text("The 25% headroom accounts for startup surges and future load growth.")

    pdf.section_title("8", "System Type Classification")
    for t in [
        "Grid-tied + Battery: Hybrid Grid-Tied with Battery Backup",
        "Grid-tied, no battery: Grid-Tied (Net Metering)",
        "Off-grid + Battery: Off-Grid with Battery Storage",
        "Off-grid, no battery: Grid-Tied (No Storage)",
    ]:
        pdf.bullet(t)
    pdf.ln(2)

    pdf.section_title("9", "Monthly Generation Estimate")
    pdf.formula(
        "MonthSunHours = MonthlyIrradiance[m] / 3.6\n"
        "DailyGenMonth = (TotalPanelW x MonthSunHours x SystemEfficiency) / 1000\n"
        "MonthlyGenKWh[m] = DailyGenMonth x DaysInMonth[m]"
    )
    pdf.body_text("Compared against flat monthly consumption (DailyKWh x 30) in the results chart.")

    pdf.section_title("10", "Automated Recommendations")
    for r in [
        "Coverage >= 100%: System meets daily needs on average",
        "Coverage 80-99%: Consider 1-2 additional panels",
        "Coverage < 80%: Add panels or reduce load",
        "Cloud cover > 60%: Battery storage strongly recommended",
        "Avg temperature > 30C: Note efficiency reduction",
        "Grid-tied without battery: No outage backup",
        "Peak load > 5 kW: Stagger appliance use",
    ]:
        pdf.bullet(r)
    pdf.ln(2)

    pdf.section_title("11", "Worked Example")
    pdf.body_text(
        "Inputs: 12 kWh/day load, peak 3,500 W (after diversity), 4.8 peak sun hours, "
        "75% efficiency, 400 W panels, 2-day battery autonomy at 80% DoD."
    )
    pdf.formula(
        "EffectiveSunHours = 4.8 x 0.75 = 3.6\n"
        "RequiredPanelW = ceil((12 x 1000 x 1.15) / 3.6) = 3833 W\n"
        "PanelCount = ceil(3833 / 400) = 10 panels (4000 W total)\n"
        "DailyGeneration = (4000 x 3.6) / 1000 = 14.4 kWh -> 100% coverage\n"
        "Battery = (12 x 2) / 0.8 = 30 kWh\n"
        "Inverter = ceil(max(3500, 3200) x 1.25) = 5000 W"
    )
    pdf.body_text("Result: 10 x 400 W panels, 30 kWh battery, 5 kW inverter.")

    pdf.section_title("12", "Constants Reference")
    pdf.set_font("Helvetica", "B", 9)
    pdf.set_fill_color(254, 243, 199)
    rows = [
        ("Diversity factor", "0.7", "Peak load adjustment"),
        ("Safety margin", "1.15 (15%)", "Panel sizing"),
        ("Irradiance conversion", "3.6 MJ/m2", "Peak sun hour equivalent"),
        ("Inverter panel factor", "0.8", "Inverter sizing"),
        ("Inverter headroom", "1.25 (25%)", "Inverter sizing"),
    ]
    for name, val, use in rows:
        pdf.cell(55, 7, name, border=1, fill=True)
        pdf.cell(35, 7, val, border=1, fill=True)
        pdf.cell(90, 7, use, border=1, fill=True, new_x="LMARGIN", new_y="NEXT")
    pdf.ln(4)

    pdf.section_title("13", "Limitations and Assumptions")
    for item in [
        "Daily load is averaged - no hourly load curve is modeled",
        "No shading or roof orientation analysis (partially in efficiency setting)",
        "Weather based on past 12 months, not future projections",
        "No grid export limits or net metering rules",
        "Battery DoD is generic - actual limits vary by chemistry",
        "No cost estimates - consult local installers for pricing",
    ]:
        pdf.bullet(item)

    pdf.ln(6)
    pdf.set_font("Helvetica", "I", 9)
    pdf.set_text_color(128, 128, 128)
    pdf.cell(
        0, 5,
        "Source code: src/lib/solarCalculations.ts, src/lib/weatherApi.ts",
        new_x="LMARGIN", new_y="NEXT",
    )

    pdf.output(OUT)
    print(f"Generated: {OUT}")


if __name__ == "__main__":
    main()
