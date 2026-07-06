import type { Location } from "../types";
import { parseCountryFromDisplayName } from "./locationUtils";
import { getCountryCodeFromCoordinates } from "./countryFromCoords";

export interface GeocodingResult {
  name: string;
  latitude: number;
  longitude: number;
  country?: string;
  countryCode?: string;
}

export async function searchLocations(query: string): Promise<GeocodingResult[]> {
  if (!query.trim() || query.length < 2) return [];

  const params = new URLSearchParams({
    q: query,
    format: "json",
    limit: "6",
    addressdetails: "1",
  });

  const response = await fetch(
    `https://nominatim.openstreetmap.org/search?${params}`,
    {
      headers: {
        "Accept-Language": "en",
      },
    }
  );

  if (!response.ok) {
    throw new Error("Failed to search locations");
  }

  const data = await response.json();

  return data.map(
    (item: {
      display_name: string;
      lat: string;
      lon: string;
      address?: { country?: string; country_code?: string };
    }) => {
      const fromAddress = {
        country: item.address?.country,
        countryCode: item.address?.country_code,
      };
      const fromName = parseCountryFromDisplayName(item.display_name);

      return {
        name: item.display_name,
        latitude: parseFloat(item.lat),
        longitude: parseFloat(item.lon),
        country: fromAddress.country ?? fromName.country,
        countryCode: fromAddress.countryCode ?? fromName.countryCode,
      };
    }
  );
}

export async function reverseGeocode(
  latitude: number,
  longitude: number
): Promise<Location> {
  const params = new URLSearchParams({
    lat: String(latitude),
    lon: String(longitude),
    format: "json",
    addressdetails: "1",
  });

  const response = await fetch(
    `https://nominatim.openstreetmap.org/reverse?${params}`,
    {
      headers: {
        "Accept-Language": "en",
      },
    }
  );

  if (!response.ok) {
    throw new Error("Failed to reverse geocode");
  }

  const data = await response.json();
  const fromName = parseCountryFromDisplayName(
    data.display_name ?? `${latitude}, ${longitude}`
  );

  return {
    name: data.display_name ?? `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`,
    latitude,
    longitude,
    country: data.address?.country ?? fromName.country,
    countryCode: data.address?.country_code ?? fromName.countryCode,
  };
}

async function resolveCountryFromCoordinates(
  latitude: number,
  longitude: number
): Promise<{ country?: string; countryCode?: string }> {
  try {
    const response = await fetch(
      `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=en`
    );
    if (response.ok) {
      const data = await response.json();
      return {
        country: data.countryName,
        countryCode: data.countryCode?.toLowerCase(),
      };
    }
  } catch {
    // Fall through to Nominatim
  }

  try {
    const fromNominatim = await reverseGeocode(latitude, longitude);
    if (fromNominatim.country || fromNominatim.countryCode) {
      return {
        country: fromNominatim.country,
        countryCode: fromNominatim.countryCode,
      };
    }
  } catch {
    // No country data available
  }

  return {};
}

/** Ensures country and country code are set using coordinates and display name. */
export async function enrichLocation(location: Location): Promise<Location> {
  const fromName = parseCountryFromDisplayName(location.name);
  const fromCoords = await resolveCountryFromCoordinates(
    location.latitude,
    location.longitude
  );

  return {
    ...location,
    country:
      location.country ?? fromCoords.country ?? fromName.country,
    countryCode:
      location.countryCode ??
      fromCoords.countryCode ??
      fromName.countryCode ??
      getCountryCodeFromCoordinates(
        location.latitude,
        location.longitude
      )?.toLowerCase(),
  };
}

export async function getCurrentLocation(): Promise<Location> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error("Geolocation is not supported by your browser"));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const location = await enrichLocation({
            name: `${position.coords.latitude.toFixed(4)}, ${position.coords.longitude.toFixed(4)}`,
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          });
          const detailed = await reverseGeocode(
            position.coords.latitude,
            position.coords.longitude
          );
          resolve({
            ...location,
            name: detailed.name,
            country: location.country ?? detailed.country,
            countryCode: location.countryCode ?? detailed.countryCode,
          });
        } catch {
          const fallback = await enrichLocation({
            name: `${position.coords.latitude.toFixed(4)}, ${position.coords.longitude.toFixed(4)}`,
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          });
          resolve(fallback);
        }
      },
      (error) => {
        reject(new Error(error.message || "Unable to get your location"));
      },
      { enableHighAccuracy: false, timeout: 10000 }
    );
  });
}
