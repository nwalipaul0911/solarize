import { useState } from "react";
import {
  Sun,
  ArrowRight,
  Loader2,
  AlertCircle,
  RotateCcw,
} from "lucide-react";
import type {
  Appliance,
  Location,
  SystemPreferences,
  AnalysisResult,
} from "./types";
import LoadCalculator from "./components/LoadCalculator";
import LocationInput from "./components/LocationInput";
import SystemPreferencesForm from "./components/SystemPreferencesForm";
import ResultsPanel from "./components/ResultsPanel";
import AdBanner from "./components/AdBanner";
import { fetchWeatherData } from "./lib/weatherApi";
import { enrichLocation } from "./lib/geocoding";
import {
  calculateLoad,
  calculateSolarConfiguration,
  DEFAULT_PREFERENCES,
} from "./lib/solarCalculations";

type Step = "load" | "location" | "preferences" | "results";

const STEPS: { id: Step; label: string }[] = [
  { id: "load", label: "Load" },
  { id: "location", label: "Location" },
  { id: "preferences", label: "Preferences" },
  { id: "results", label: "Results" },
];

const SAMPLE_APPLIANCES: Appliance[] = [
  {
    id: "sample-1",
    name: "LED Bulbs (x6)",
    watts: 10,
    hoursPerDay: 6,
    quantity: 6,
    category: "lighting",
  },
  {
    id: "sample-2",
    name: "Refrigerator",
    watts: 150,
    hoursPerDay: 24,
    quantity: 1,
    category: "kitchen",
  },
  {
    id: "sample-3",
    name: "TV",
    watts: 100,
    hoursPerDay: 4,
    quantity: 1,
    category: "entertainment",
  },
  {
    id: "sample-4",
    name: "Laptop",
    watts: 65,
    hoursPerDay: 6,
    quantity: 1,
    category: "office",
  },
  {
    id: "sample-5",
    name: "Ceiling Fan",
    watts: 75,
    hoursPerDay: 8,
    quantity: 2,
    category: "climate",
  },
];

export default function App() {
  const [step, setStep] = useState<Step>("load");
  const [appliances, setAppliances] = useState<Appliance[]>([]);
  const [location, setLocation] = useState<Location | null>(null);
  const [preferences, setPreferences] =
    useState<SystemPreferences>(DEFAULT_PREFERENCES);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const stepIndex = STEPS.findIndex((s) => s.id === step);

  const canProceed = () => {
    switch (step) {
      case "load":
        return appliances.length > 0;
      case "location":
        return location !== null;
      case "preferences":
        return true;
      default:
        return false;
    }
  };

  const runAnalysis = async () => {
    if (!location) return;

    setLoading(true);
    setError(null);

    try {
      const resolvedLocation = await enrichLocation(location);
      const weather = await fetchWeatherData(resolvedLocation);
      const load = calculateLoad(appliances);
      const configuration = calculateSolarConfiguration(
        load,
        weather,
        preferences
      );

      setResult({
        location: resolvedLocation,
        weather,
        load,
        configuration,
        preferences,
      });
      setStep("results");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Analysis failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleNext = () => {
    if (step === "preferences") {
      runAnalysis();
    } else {
      const next = STEPS[stepIndex + 1];
      if (next) setStep(next.id);
    }
  };

  const handleBack = () => {
    const prev = STEPS[stepIndex - 1];
    if (prev) setStep(prev.id);
  };

  const handleReset = () => {
    setStep("load");
    setAppliances([]);
    setLocation(null);
    setPreferences(DEFAULT_PREFERENCES);
    setResult(null);
    setError(null);
  };

  const loadSample = () => {
    setAppliances(SAMPLE_APPLIANCES);
  };

  return (
    <div className="min-h-screen">
      <header className="border-b border-white/5 bg-slate-950/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-solar-500">
              <Sun className="h-6 w-6 text-slate-900" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">Solarize</h1>
              <p className="text-xs text-slate-400">
                Solar system configurator
              </p>
            </div>
          </div>
          {step === "results" && (
            <button
              onClick={handleReset}
              className="inline-flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-sm text-slate-400 transition hover:bg-white/5 hover:text-white"
            >
              <RotateCcw className="h-4 w-4" />
              Start over
            </button>
          )}
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-4 pt-3">
        <AdBanner placement="banner" format="horizontal" />
      </div>

      {step !== "results" && (
        <div className="mx-auto max-w-5xl px-4 py-6">
          <div className="flex items-center gap-2">
            {STEPS.slice(0, -1).map((s, i) => (
              <div key={s.id} className="flex items-center gap-2">
                <div
                  className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-semibold ${
                    i < stepIndex
                      ? "bg-solar-500 text-slate-900"
                      : i === stepIndex
                        ? "bg-solar-500/20 text-solar-400 ring-2 ring-solar-500"
                        : "bg-white/5 text-slate-500"
                  }`}
                >
                  {i + 1}
                </div>
                <span
                  className={`hidden text-sm sm:inline ${
                    i === stepIndex ? "text-white" : "text-slate-500"
                  }`}
                >
                  {s.label}
                </span>
                {i < STEPS.length - 2 && (
                  <div className="mx-1 h-px w-8 bg-white/10 sm:w-16" />
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      <main className="mx-auto max-w-5xl px-4 pb-16 pt-2">
        {step === "load" && (
          <div className="space-y-4">
            <LoadCalculator
              appliances={appliances}
              onChange={setAppliances}
            />
            {appliances.length === 0 && (
              <button
                onClick={loadSample}
                className="text-sm text-solar-400 underline-offset-2 hover:underline"
              >
                Load a sample household profile
              </button>
            )}
          </div>
        )}

        {step === "location" && (
          <LocationInput location={location} onChange={setLocation} />
        )}

        {step === "preferences" && (
          <SystemPreferencesForm
            preferences={preferences}
            onChange={setPreferences}
          />
        )}

        {step === "results" && result && <ResultsPanel result={result} />}

        {error && (
          <div className="mt-4 flex items-center gap-2 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">
            <AlertCircle className="h-4 w-4 shrink-0" />
            {error}
          </div>
        )}

        {step !== "results" && (
          <div className="mt-8 flex justify-between">
            <button
              onClick={handleBack}
              disabled={stepIndex === 0}
              className="rounded-xl border border-white/10 px-6 py-3 text-sm font-medium text-slate-400 transition hover:bg-white/5 disabled:invisible"
            >
              Back
            </button>
            <button
              onClick={handleNext}
              disabled={!canProceed() || loading}
              className="inline-flex items-center gap-2 rounded-xl bg-solar-500 px-6 py-3 text-sm font-semibold text-slate-900 transition hover:bg-solar-400 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Analyzing...
                </>
              ) : step === "preferences" ? (
                <>
                  Generate Configuration
                  <Sun className="h-4 w-4" />
                </>
              ) : (
                <>
                  Continue
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </div>
        )}
      </main>

      <footer className="border-t border-white/5 py-6">
        <div className="mx-auto max-w-5xl px-4">
          <AdBanner placement="footer" format="horizontal" className="mb-6" />
        </div>
        <p className="text-center text-xs text-slate-600">
        Weather data from{" "}
        <a
          href="https://open-meteo.com"
          target="_blank"
          rel="noopener noreferrer"
          className="text-slate-500 hover:text-solar-400"
        >
          Open-Meteo
        </a>
        {" · "}
        Location search via{" "}
        <a
          href="https://www.openstreetmap.org"
          target="_blank"
          rel="noopener noreferrer"
          className="text-slate-500 hover:text-solar-400"
        >
          OpenStreetMap
        </a>
        </p>
      </footer>
    </div>
  );
}
