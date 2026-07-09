export interface LatLng {
  lat: number;
  lng: number;
}

export async function geocode(query: string): Promise<LatLng | null> {
  const res = await fetch(`/api/geocode?query=${encodeURIComponent(query)}`);
  if (!res.ok) return null;
  return res.json();
}
