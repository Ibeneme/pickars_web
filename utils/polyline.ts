/**
 * Decodes a Google encoded polyline (precision 5) into points. Returns [] for
 * anything malformed, so a bad server value can never break the map.
 * https://developers.google.com/maps/documentation/utilities/polylinealgorithm
 */
export type LatLngPoint = { lat: number; lng: number };

export function decodePolyline(encoded?: string | null, max = 5000): LatLngPoint[] {
  if (typeof encoded !== "string" || !encoded) return [];
  const out: LatLngPoint[] = [];
  let i = 0;
  let lat = 0;
  let lng = 0;
  const next = (): number | null => {
    let result = 0;
    let shift = 0;
    let b: number;
    do {
      if (i >= encoded.length || shift > 30) return null;
      b = encoded.charCodeAt(i++) - 63;
      if (b < 0 || b > 63) return null;
      result |= (b & 0x1f) << shift;
      shift += 5;
    } while (b >= 0x20);
    return result & 1 ? ~(result >> 1) : result >> 1;
  };
  while (i < encoded.length && out.length < max) {
    const dLat = next();
    const dLng = next();
    if (dLat === null || dLng === null) return out.length > 1 ? out : [];
    lat += dLat;
    lng += dLng;
    const p = { lat: lat / 1e5, lng: lng / 1e5 };
    if (Math.abs(p.lat) > 90 || Math.abs(p.lng) > 180) return [];
    out.push(p);
  }
  return out;
}
