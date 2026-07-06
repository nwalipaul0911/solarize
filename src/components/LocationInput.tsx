import { useState, useEffect, useRef } from "react";
import { MapPin, Navigation, Search, Loader2 } from "lucide-react";
import type { Location } from "../types";
import {
  searchLocations,
  getCurrentLocation,
  enrichLocation,
  type GeocodingResult,
} from "../lib/geocoding";

interface LocationInputProps {
  location: Location | null;
  onChange: (location: Location) => void;
}

export default function LocationInput({
  location,
  onChange,
}: LocationInputProps) {
  const [query, setQuery] = useState(location?.name ?? "");
  const [results, setResults] = useState<GeocodingResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [locating, setLocating] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>();
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setShowResults(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);

    if (query.length < 2) {
      setResults([]);
      return;
    }

    debounceRef.current = setTimeout(async () => {
      setSearching(true);
      setError(null);
      try {
        const found = await searchLocations(query);
        setResults(found);
        setShowResults(true);
      } catch {
        setError("Could not search locations. Please try again.");
      } finally {
        setSearching(false);
      }
    }, 400);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [query]);

  const selectLocation = async (result: GeocodingResult) => {
    const base: Location = {
      name: result.name,
      latitude: result.latitude,
      longitude: result.longitude,
      country: result.country,
      countryCode: result.countryCode,
    };
    const loc = await enrichLocation(base);
    onChange(loc);
    setQuery(loc.name);
    setShowResults(false);
  };

  const handleUseMyLocation = async () => {
    setLocating(true);
    setError(null);
    try {
      const loc = await getCurrentLocation();
      onChange(loc);
      setQuery(loc.name);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not detect your location"
      );
    } finally {
      setLocating(false);
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-semibold text-white">Your Location</h2>
        <p className="text-sm text-slate-400">
          We use your location to fetch local solar irradiance and weather data
        </p>
      </div>

      <div ref={containerRef} className="relative">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onFocus={() => results.length > 0 && setShowResults(true)}
              placeholder="Search city, address, or region..."
              className="w-full rounded-xl border border-white/10 bg-white/5 py-3 pl-10 pr-10 text-white placeholder-slate-500 focus:border-solar-500 focus:outline-none focus:ring-1 focus:ring-solar-500"
            />
            {searching && (
              <Loader2 className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-solar-500" />
            )}
          </div>
          <button
            onClick={handleUseMyLocation}
            disabled={locating}
            className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-medium text-white transition hover:bg-white/10 disabled:opacity-50"
          >
            {locating ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Navigation className="h-4 w-4" />
            )}
            <span className="hidden sm:inline">Use my location</span>
          </button>
        </div>

        {showResults && results.length > 0 && (
          <div className="absolute left-0 right-0 top-full z-20 mt-2 overflow-hidden rounded-xl border border-white/10 bg-slate-900 shadow-xl">
            {results.map((result, i) => (
              <button
                key={`${result.latitude}-${result.longitude}-${i}`}
                onClick={() => selectLocation(result)}
                className="flex w-full items-start gap-3 px-4 py-3 text-left transition hover:bg-white/5"
              >
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-solar-500" />
                <span className="text-sm text-white">{result.name}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {error && (
        <p className="text-sm text-red-400">{error}</p>
      )}

      {location && (
        <div className="glass flex items-center gap-3 rounded-xl p-4">
          <MapPin className="h-5 w-5 text-solar-500" />
          <div>
            <p className="text-sm font-medium text-white">{location.name}</p>
            <p className="text-xs text-slate-400">
              {location.latitude.toFixed(4)}°, {location.longitude.toFixed(4)}°
              {location.country && ` · ${location.country}`}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
