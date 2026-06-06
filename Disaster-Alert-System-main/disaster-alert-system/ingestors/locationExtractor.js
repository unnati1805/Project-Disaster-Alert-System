import { CITY_COORDS } from "../utils/cityCoordinates.js";

// Pick the nearest known Indian region
export function extractLocation(article) {
  const text = ((article.title || "") + " " + (article.description || "")).toLowerCase();

  for (const cityKey of Object.keys(CITY_COORDS)) {
    if (text.includes(cityKey.toLowerCase())) {
      return { name: cityKey, coords: CITY_COORDS[cityKey] };
    }
  }

  return {
    name: "Unknown Region",
    coords: { lat: 20.5937, lng: 78.9629 }
  };
}
