import type { SystemPreferences } from "../types";

interface SystemPreferencesFormProps {
  preferences: SystemPreferences;
  onChange: (preferences: SystemPreferences) => void;
}

export default function SystemPreferencesForm({
  preferences,
  onChange,
}: SystemPreferencesFormProps) {
  const update = (partial: Partial<SystemPreferences>) => {
    onChange({ ...preferences, ...partial });
  };

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-semibold text-white">System Preferences</h2>
        <p className="text-sm text-slate-400">
          Fine-tune how your solar system should be configured
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label className="glass rounded-xl p-4">
          <span className="text-sm font-medium text-white">Panel Wattage</span>
          <select
            value={preferences.panelWattage}
            onChange={(e) =>
              update({ panelWattage: Number(e.target.value) })
            }
            className="mt-2 w-full rounded-lg border border-white/10 bg-slate-900 px-3 py-2 text-sm text-white focus:border-solar-500 focus:outline-none"
          >
            <option value={300}>300W (Standard)</option>
            <option value={400}>400W (High Efficiency)</option>
            <option value={500}>500W (Premium)</option>
            <option value={550}>550W (Latest Gen)</option>
          </select>
        </label>

        <label className="glass rounded-xl p-4">
          <span className="text-sm font-medium text-white">
            System Efficiency
          </span>
          <select
            value={preferences.systemEfficiency}
            onChange={(e) =>
              update({ systemEfficiency: Number(e.target.value) })
            }
            className="mt-2 w-full rounded-lg border border-white/10 bg-slate-900 px-3 py-2 text-sm text-white focus:border-solar-500 focus:outline-none"
          >
            <option value={0.65}>65% (Basic install)</option>
            <option value={0.75}>75% (Standard)</option>
            <option value={0.85}>85% (Optimized)</option>
          </select>
        </label>

        <label className="glass flex items-center gap-3 rounded-xl p-4">
          <input
            type="checkbox"
            checked={preferences.includeBattery}
            onChange={(e) => update({ includeBattery: e.target.checked })}
            className="h-4 w-4 rounded border-white/20 bg-slate-900 text-solar-500 focus:ring-solar-500"
          />
          <div>
            <span className="text-sm font-medium text-white">
              Include Battery Storage
            </span>
            <p className="text-xs text-slate-400">
              Store excess energy for night or outages
            </p>
          </div>
        </label>

        <label className="glass flex items-center gap-3 rounded-xl p-4">
          <input
            type="checkbox"
            checked={preferences.gridTied}
            onChange={(e) => update({ gridTied: e.target.checked })}
            className="h-4 w-4 rounded border-white/20 bg-slate-900 text-solar-500 focus:ring-solar-500"
          />
          <div>
            <span className="text-sm font-medium text-white">Grid-Tied</span>
            <p className="text-xs text-slate-400">
              Connect to utility grid (net metering)
            </p>
          </div>
        </label>

        {preferences.includeBattery && (
          <>
            <label className="glass rounded-xl p-4">
              <span className="text-sm font-medium text-white">
                Backup Autonomy (days)
              </span>
              <input
                type="range"
                min={1}
                max={5}
                step={1}
                value={preferences.autonomyDays}
                onChange={(e) =>
                  update({ autonomyDays: Number(e.target.value) })
                }
                className="mt-3 w-full accent-solar-500"
              />
              <span className="mt-1 block text-center text-sm text-solar-400">
                {preferences.autonomyDays} day
                {preferences.autonomyDays > 1 ? "s" : ""}
              </span>
            </label>

            <label className="glass rounded-xl p-4">
              <span className="text-sm font-medium text-white">
                Battery Depth of Discharge
              </span>
              <input
                type="range"
                min={50}
                max={90}
                step={5}
                value={preferences.batteryDepthOfDischarge * 100}
                onChange={(e) =>
                  update({
                    batteryDepthOfDischarge: Number(e.target.value) / 100,
                  })
                }
                className="mt-3 w-full accent-solar-500"
              />
              <span className="mt-1 block text-center text-sm text-solar-400">
                {preferences.batteryDepthOfDischarge * 100}%
              </span>
            </label>
          </>
        )}
      </div>
    </div>
  );
}
