export type MapProvider = {
  id: string;
  styleUrl: (apiKey: string) => string;
};

export const mapTilerProvider: MapProvider = {
  id: "maptiler",
  styleUrl: (apiKey: string) =>
    `https://api.maptiler.com/maps/streets-v2/style.json?key=${encodeURIComponent(apiKey)}`,
};

export function getMapProvider(): MapProvider {
  return mapTilerProvider;
}

export function mapsConfigured() {
  return Boolean(process.env.NEXT_PUBLIC_MAPTILER_API_KEY);
}
