/** Offline fallback: map coordinates to ISO country when geocoding APIs fail. */
interface CountryBBox {
  iso: string;
  minLat: number;
  maxLat: number;
  minLon: number;
  maxLon: number;
}

/** Smaller / more specific regions first to reduce overlap issues. */
const COUNTRY_BBOXES: CountryBBox[] = [
  { iso: "GB", minLat: 49.8, maxLat: 60.9, minLon: -8.65, maxLon: 1.77 },
  { iso: "IE", minLat: 51.4, maxLat: 55.5, minLon: -10.8, maxLon: -5.4 },
  { iso: "NL", minLat: 50.7, maxLat: 53.6, minLon: 3.3, maxLon: 7.2 },
  { iso: "BE", minLat: 49.5, maxLat: 51.6, minLon: 2.5, maxLon: 6.4 },
  { iso: "PT", minLat: 36.9, maxLat: 42.2, minLon: -9.5, maxLon: -6.2 },
  { iso: "CH", minLat: 45.8, maxLat: 47.8, minLon: 5.9, maxLon: 10.5 },
  { iso: "AT", minLat: 46.4, maxLat: 49.0, minLon: 9.5, maxLon: 17.2 },
  { iso: "DK", minLat: 54.5, maxLat: 57.8, minLon: 8.0, maxLon: 15.2 },
  { iso: "NG", minLat: 4.2, maxLat: 13.9, minLon: 2.7, maxLon: 14.7 },
  { iso: "GH", minLat: 4.7, maxLat: 11.2, minLon: -3.3, maxLon: 1.2 },
  { iso: "KE", minLat: -4.7, maxLat: 5.0, minLon: 33.9, maxLon: 41.9 },
  { iso: "ZA", minLat: -34.9, maxLat: -22.1, minLon: 16.4, maxLon: 32.9 },
  { iso: "EG", minLat: 22.0, maxLat: 31.7, minLon: 24.7, maxLon: 36.9 },
  { iso: "IN", minLat: 8.0, maxLat: 35.5, minLon: 68.1, maxLon: 97.4 },
  { iso: "PK", minLat: 23.6, maxLat: 37.1, minLon: 60.9, maxLon: 77.8 },
  { iso: "BD", minLat: 20.7, maxLat: 26.6, minLon: 88.0, maxLon: 92.7 },
  { iso: "JP", minLat: 30.0, maxLat: 45.6, minLon: 129.0, maxLon: 146.0 },
  { iso: "KR", minLat: 33.1, maxLat: 38.6, minLon: 124.6, maxLon: 131.9 },
  { iso: "CN", minLat: 18.2, maxLat: 53.6, minLon: 73.5, maxLon: 134.8 },
  { iso: "AU", minLat: -43.7, maxLat: -10.0, minLon: 113.0, maxLon: 153.6 },
  { iso: "NZ", minLat: -47.3, maxLat: -34.4, minLon: 166.0, maxLon: 178.6 },
  { iso: "SG", minLat: 1.15, maxLat: 1.48, minLon: 103.6, maxLon: 104.1 },
  { iso: "MY", minLat: 0.9, maxLat: 7.4, minLon: 99.6, maxLon: 119.3 },
  { iso: "TH", minLat: 5.6, maxLat: 20.5, minLon: 97.3, maxLon: 105.6 },
  { iso: "PH", minLat: 4.6, maxLat: 19.6, minLon: 116.9, maxLon: 126.6 },
  { iso: "ID", minLat: -11.0, maxLat: 6.1, minLon: 95.0, maxLon: 141.0 },
  { iso: "AE", minLat: 22.6, maxLat: 26.1, minLon: 51.5, maxLon: 56.4 },
  { iso: "SA", minLat: 16.3, maxLat: 32.2, minLon: 34.5, maxLon: 55.7 },
  { iso: "IL", minLat: 29.5, maxLat: 33.3, minLon: 34.2, maxLon: 35.9 },
  { iso: "TR", minLat: 36.0, maxLat: 42.1, minLon: 26.0, maxLon: 44.8 },
  { iso: "PL", minLat: 49.0, maxLat: 54.9, minLon: 14.1, maxLon: 24.2 },
  { iso: "SE", minLat: 55.3, maxLat: 69.1, minLon: 11.1, maxLon: 24.2 },
  { iso: "NO", minLat: 57.9, maxLat: 71.2, minLon: 4.6, maxLon: 31.1 },
  { iso: "FI", minLat: 59.8, maxLat: 70.1, minLon: 20.6, maxLon: 31.6 },
  { iso: "ES", minLat: 36.0, maxLat: 43.8, minLon: -9.3, maxLon: 4.3 },
  { iso: "IT", minLat: 36.6, maxLat: 47.1, minLon: 6.6, maxLon: 18.5 },
  { iso: "FR", minLat: 41.3, maxLat: 51.1, minLon: -5.1, maxLon: 9.6 },
  { iso: "DE", minLat: 47.3, maxLat: 55.1, minLon: 5.9, maxLon: 15.0 },
  { iso: "BR", minLat: -33.8, maxLat: 5.3, minLon: -73.9, maxLon: -34.8 },
  { iso: "MX", minLat: 14.5, maxLat: 32.7, minLon: -118.4, maxLon: -86.7 },
  { iso: "CA", minLat: 41.7, maxLat: 83.1, minLon: -141.0, maxLon: -52.6 },
  { iso: "US", minLat: 24.5, maxLat: 49.4, minLon: -125.0, maxLon: -66.9 },
  { iso: "AR", minLat: -55.1, maxLat: -21.8, minLon: -73.6, maxLon: -53.6 },
  { iso: "CL", minLat: -55.9, maxLat: -17.5, minLon: -75.6, maxLon: -66.4 },
  { iso: "CO", minLat: -4.2, maxLat: 12.5, minLon: -79.0, maxLon: -66.9 },
];

export function getCountryCodeFromCoordinates(
  latitude: number,
  longitude: number
): string | undefined {
  for (const box of COUNTRY_BBOXES) {
    if (
      latitude >= box.minLat &&
      latitude <= box.maxLat &&
      longitude >= box.minLon &&
      longitude <= box.maxLon
    ) {
      return box.iso;
    }
  }
  return undefined;
}
