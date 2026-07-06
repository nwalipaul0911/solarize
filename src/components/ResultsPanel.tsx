import {
  Sun,
  Battery,
  Zap,
  Info,
  TrendingUp,
  Thermometer,
  Cloud,
} from "lucide-react";
import type { ElementType } from "react";
import type { AnalysisResult } from "../types";
import { MONTH_LABELS } from "../lib/weatherApi";
import { CATEGORY_LABELS } from "../lib/appliances";
import AdBanner from "./AdBanner";

interface ResultsPanelProps {
  result: AnalysisResult;
}

function StatCard({
  icon: Icon,
  label,
  value,
  sub,
}: {
  icon: ElementType;
  label: string;
  value: string;
  sub?: string;
}) {
  return (
    <div className="glass rounded-xl p-4">
      <div className="flex items-center gap-2 text-slate-400">
        <Icon className="h-4 w-4 text-solar-500" />
        <span className="text-xs font-medium uppercase tracking-wide">
          {label}
        </span>
      </div>
      <p className="mt-2 text-2xl font-bold text-white">{value}</p>
      {sub && <p className="mt-1 text-xs text-slate-400">{sub}</p>}
    </div>
  );
}

export default function ResultsPanel({ result }: ResultsPanelProps) {
  const { configuration, load, weather, location } = result;
  const monthlyConsumption = load.dailyEnergyKwh * 30;
  const chartMax = Math.max(
    ...configuration.monthlyGenerationKwh,
    monthlyConsumption,
    1
  );

  const categoryEntries = Object.entries(load.byCategory).filter(
    ([, kwh]) => kwh > 0
  );

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-white">
          Recommended Solar Configuration
        </h2>
        <p className="text-sm text-slate-400">
          Optimized for {location.name.split(",")[0]}
        </p>
      </div>

      <div className="inline-flex items-center gap-2 rounded-full bg-solar-500/10 px-4 py-1.5 text-sm font-medium text-solar-400">
        <Sun className="h-4 w-4" />
        {configuration.systemType}
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard
          icon={Sun}
          label="Solar Panels"
          value={`${configuration.recommendedPanelCount}`}
          sub={`${configuration.totalPanelWattage.toLocaleString()}W total`}
        />
        <StatCard
          icon={Zap}
          label="Daily Generation"
          value={`${configuration.estimatedDailyGenerationKwh} kWh`}
          sub={`${configuration.coveragePercent}% of your load`}
        />
        {configuration.batteryCapacityKwh > 0 && (
          <StatCard
            icon={Battery}
            label="Battery Storage"
            value={`${configuration.batteryCapacityKwh} kWh`}
            sub="Usable capacity"
          />
        )}
        <StatCard
          icon={Zap}
          label="Inverter"
          value={`${(configuration.inverterSizeW / 1000).toFixed(1)} kW`}
          sub={`Peak load: ${(load.peakLoadW / 1000).toFixed(1)} kW`}
        />
      </div>

      <AdBanner placement="content" format="rectangle" className="my-2" />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="glass rounded-xl p-5">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-white">
            <TrendingUp className="h-4 w-4 text-solar-500" />
            Monthly Generation vs. Consumption
          </h3>
          <div className="mt-4 flex items-end gap-1">
            {MONTH_LABELS.map((month, i) => {
              const gen = configuration.monthlyGenerationKwh[i];
              const genPct = Math.min(100, (gen / chartMax) * 100);
              const loadPct = Math.min(100, (monthlyConsumption / chartMax) * 100);
              return (
                <div
                  key={month}
                  className="flex min-w-0 flex-1 flex-col items-center gap-1"
                >
                  <div className="flex h-32 w-full items-end justify-center gap-0.5 overflow-hidden">
                    <div
                      className="w-2 max-h-full rounded-t bg-solar-500 transition-all"
                      style={{ height: `${genPct}%` }}
                      title={`Generation: ${gen} kWh`}
                    />
                    <div
                      className="w-2 max-h-full rounded-t bg-slate-600 transition-all"
                      style={{ height: `${loadPct}%` }}
                      title={`Consumption: ${monthlyConsumption.toFixed(0)} kWh`}
                    />
                  </div>
                  <span className="text-[10px] text-slate-500">{month}</span>
                </div>
              );
            })}
          </div>
          <div className="mt-3 flex gap-4 text-xs text-slate-400">
            <span className="flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-solar-500" />
              Generation
            </span>
            <span className="flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-slate-600" />
              Consumption
            </span>
          </div>
        </div>

        <div className="glass rounded-xl p-5">
          <h3 className="text-sm font-semibold text-white">
            Load Breakdown by Category
          </h3>
          <div className="mt-4 space-y-3">
            {categoryEntries.map(([category, kwh]) => {
              const pct = (kwh / load.dailyEnergyKwh) * 100;
              return (
                <div key={category}>
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-300">
                      {CATEGORY_LABELS[category] ?? category}
                    </span>
                    <span className="text-solar-400">
                      {kwh.toFixed(2)} kWh ({pct.toFixed(0)}%)
                    </span>
                  </div>
                  <div className="mt-1 h-2 overflow-hidden rounded-full bg-white/5">
                    <div
                      className="h-full rounded-full bg-solar-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="glass flex items-center gap-3 rounded-xl p-4">
          <Sun className="h-8 w-8 text-solar-500" />
          <div>
            <p className="text-xs text-slate-400">Peak Sun Hours</p>
            <p className="text-lg font-semibold text-white">
              {weather.peakSunHours} hrs/day
            </p>
          </div>
        </div>
        <div className="glass flex items-center gap-3 rounded-xl p-4">
          <Thermometer className="h-8 w-8 text-orange-400" />
          <div>
            <p className="text-xs text-slate-400">Avg Temperature</p>
            <p className="text-lg font-semibold text-white">
              {weather.avgTemperature}°C
            </p>
          </div>
        </div>
        <div className="glass flex items-center gap-3 rounded-xl p-4">
          <Cloud className="h-8 w-8 text-slate-400" />
          <div>
            <p className="text-xs text-slate-400">Avg Cloud Cover</p>
            <p className="text-lg font-semibold text-white">
              {weather.avgCloudCover}%
            </p>
          </div>
        </div>
      </div>

      {configuration.notes.length > 0 && (
        <div className="glass rounded-xl p-5">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-white">
            <Info className="h-4 w-4 text-solar-500" />
            Recommendations
          </h3>
          <ul className="mt-3 space-y-2">
            {configuration.notes.map((note, i) => (
              <li
                key={i}
                className="flex gap-2 text-sm text-slate-300 before:mt-1.5 before:h-1.5 before:w-1.5 before:shrink-0 before:rounded-full before:bg-solar-500 before:content-['']"
              >
                {note}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
