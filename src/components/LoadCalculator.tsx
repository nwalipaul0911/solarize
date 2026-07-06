import { useState } from "react";
import {
  Plus,
  Trash2,
  Zap,
  ChevronDown,
} from "lucide-react";
import type { Appliance, ApplianceCategory } from "../types";
import { APPLIANCE_PRESETS, CATEGORY_LABELS } from "../lib/appliances";

interface LoadCalculatorProps {
  appliances: Appliance[];
  onChange: (appliances: Appliance[]) => void;
}

let nextId = 1;
function generateId() {
  return `appliance-${nextId++}`;
}

export default function LoadCalculator({
  appliances,
  onChange,
}: LoadCalculatorProps) {
  const [showPresets, setShowPresets] = useState(false);

  const addAppliance = (preset?: (typeof APPLIANCE_PRESETS)[0]) => {
    const newAppliance: Appliance = preset
      ? {
          id: generateId(),
          name: preset.name,
          watts: preset.watts,
          hoursPerDay: preset.hoursPerDay,
          quantity: 1,
          category: preset.category,
        }
      : {
          id: generateId(),
          name: "Custom Appliance",
          watts: 100,
          hoursPerDay: 4,
          quantity: 1,
          category: "other",
        };
    onChange([...appliances, newAppliance]);
  };

  const updateAppliance = (id: string, updates: Partial<Appliance>) => {
    onChange(
      appliances.map((a) => (a.id === id ? { ...a, ...updates } : a))
    );
  };

  const removeAppliance = (id: string) => {
    onChange(appliances.filter((a) => a.id !== id));
  };

  const dailyKwh = appliances.reduce(
    (sum, a) => sum + (a.watts * a.hoursPerDay * a.quantity) / 1000,
    0
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-white">Your Load Profile</h2>
          <p className="text-sm text-slate-400">
            Add appliances to calculate your daily energy consumption
          </p>
        </div>
        <div className="flex items-center gap-2 rounded-lg bg-solar-500/10 px-3 py-2 text-solar-400">
          <Zap className="h-4 w-4" />
          <span className="text-sm font-medium">
            {dailyKwh.toFixed(2)} kWh/day
          </span>
        </div>
      </div>

      {appliances.length === 0 ? (
        <div className="glass rounded-xl p-8 text-center">
          <Zap className="mx-auto h-10 w-10 text-slate-600" />
          <p className="mt-3 text-slate-400">No appliances added yet</p>
          <p className="text-sm text-slate-500">
            Add from presets or create a custom entry
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {appliances.map((appliance) => (
            <div
              key={appliance.id}
              className="glass grid grid-cols-1 gap-3 rounded-xl p-4 sm:grid-cols-12 sm:items-center"
            >
              <div className="sm:col-span-3">
                <input
                  type="text"
                  value={appliance.name}
                  onChange={(e) =>
                    updateAppliance(appliance.id, { name: e.target.value })
                  }
                  className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-solar-500 focus:outline-none focus:ring-1 focus:ring-solar-500"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs text-slate-500 sm:hidden">
                  Watts
                </label>
                <input
                  type="number"
                  min={1}
                  value={appliance.watts}
                  onChange={(e) =>
                    updateAppliance(appliance.id, {
                      watts: Number(e.target.value),
                    })
                  }
                  className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white focus:border-solar-500 focus:outline-none focus:ring-1 focus:ring-solar-500"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs text-slate-500 sm:hidden">
                  Hrs/day
                </label>
                <input
                  type="number"
                  min={0}
                  max={24}
                  step={0.25}
                  value={appliance.hoursPerDay}
                  onChange={(e) =>
                    updateAppliance(appliance.id, {
                      hoursPerDay: Number(e.target.value),
                    })
                  }
                  className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white focus:border-solar-500 focus:outline-none focus:ring-1 focus:ring-solar-500"
                />
              </div>
              <div className="sm:col-span-1">
                <label className="mb-1 block text-xs text-slate-500 sm:hidden">
                  Qty
                </label>
                <input
                  type="number"
                  min={1}
                  value={appliance.quantity}
                  onChange={(e) =>
                    updateAppliance(appliance.id, {
                      quantity: Number(e.target.value),
                    })
                  }
                  className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white focus:border-solar-500 focus:outline-none focus:ring-1 focus:ring-solar-500"
                />
              </div>
              <div className="sm:col-span-2">
                <select
                  value={appliance.category}
                  onChange={(e) =>
                    updateAppliance(appliance.id, {
                      category: e.target.value as ApplianceCategory,
                    })
                  }
                  className="w-full rounded-lg border border-white/10 bg-slate-900 px-3 py-2 text-sm text-white focus:border-solar-500 focus:outline-none focus:ring-1 focus:ring-solar-500"
                >
                  {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
                    <option key={key} value={key}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex items-center justify-between sm:col-span-2">
                <span className="text-sm text-solar-400">
                  {(
                    (appliance.watts *
                      appliance.hoursPerDay *
                      appliance.quantity) /
                    1000
                  ).toFixed(2)}{" "}
                  kWh
                </span>
                <button
                  onClick={() => removeAppliance(appliance.id)}
                  className="rounded-lg p-2 text-slate-500 transition hover:bg-red-500/10 hover:text-red-400"
                  aria-label="Remove appliance"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => addAppliance()}
          className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-white transition hover:bg-white/10"
        >
          <Plus className="h-4 w-4" />
          Custom Appliance
        </button>
        <div className="relative">
          <button
            onClick={() => setShowPresets(!showPresets)}
            className="inline-flex items-center gap-2 rounded-lg bg-solar-500 px-4 py-2 text-sm font-medium text-slate-900 transition hover:bg-solar-400"
          >
            <Plus className="h-4 w-4" />
            Add from Presets
            <ChevronDown
              className={`h-4 w-4 transition ${showPresets ? "rotate-180" : ""}`}
            />
          </button>
          {showPresets && (
            <div className="absolute left-0 top-full z-20 mt-2 max-h-64 w-72 overflow-y-auto rounded-xl border border-white/10 bg-slate-900 shadow-xl">
              {APPLIANCE_PRESETS.map((preset) => (
                <button
                  key={preset.name}
                  onClick={() => {
                    addAppliance(preset);
                    setShowPresets(false);
                  }}
                  className="flex w-full items-center justify-between px-4 py-3 text-left text-sm transition hover:bg-white/5"
                >
                  <span className="text-white">{preset.name}</span>
                  <span className="text-slate-400">{preset.watts}W</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
