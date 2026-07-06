/** Parse country hints from a geocoder display name (e.g. "London, …, United Kingdom"). */
const COUNTRY_NAME_TO_ISO: Record<string, string> = {
  nigeria: "NG",
  germany: "DE",
  france: "FR",
  "united kingdom": "GB",
  uk: "GB",
  england: "GB",
  scotland: "GB",
  wales: "GB",
  "united states": "US",
  "united states of america": "US",
  usa: "US",
  canada: "CA",
  mexico: "MX",
  brazil: "BR",
  india: "IN",
  china: "CN",
  japan: "JP",
  "south korea": "KR",
  australia: "AU",
  "new zealand": "NZ",
  singapore: "SG",
  philippines: "PH",
  indonesia: "ID",
  malaysia: "MY",
  thailand: "TH",
  pakistan: "PK",
  bangladesh: "BD",
  "south africa": "ZA",
  kenya: "KE",
  egypt: "EG",
  ghana: "GH",
  "united arab emirates": "AE",
  "saudi arabia": "SA",
  israel: "IL",
  turkey: "TR",
  türkiye: "TR",
  spain: "ES",
  italy: "IT",
  netherlands: "NL",
  ireland: "IE",
  portugal: "PT",
  poland: "PL",
  sweden: "SE",
  norway: "NO",
  switzerland: "CH",
};

function normalizeKey(value: string): string {
  return value.trim().toLowerCase();
}

function resolveIsoFromCountryName(country: string): string | undefined {
  const key = normalizeKey(country);
  if (COUNTRY_NAME_TO_ISO[key]) return COUNTRY_NAME_TO_ISO[key];

  if (key.includes("united kingdom") || key.includes("great britain")) return "GB";
  if (key.includes("united states")) return "US";
  if (key.includes("united arab emirates")) return "AE";
  if (key.includes("south korea")) return "KR";
  if (key.includes("south africa")) return "ZA";
  if (key.includes("new zealand")) return "NZ";
  if (key.includes("saudi arabia")) return "SA";

  return undefined;
}

export function parseCountryFromDisplayName(displayName: string): {
  country?: string;
  countryCode?: string;
} {
  const parts = displayName
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  if (parts.length === 0) return {};

  for (let i = parts.length - 1; i >= Math.max(0, parts.length - 3); i--) {
    const iso = resolveIsoFromCountryName(parts[i]);
    if (iso) {
      return { country: parts[i], countryCode: iso.toLowerCase() };
    }
  }

  return { country: parts[parts.length - 1] };
}
