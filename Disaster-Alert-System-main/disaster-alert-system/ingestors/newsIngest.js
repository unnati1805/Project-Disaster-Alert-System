// backend/ingestors/newsIngest.js
import dotenv from "dotenv";
dotenv.config();

import { classifyArticle } from "./classifier.js";
import { CITY_COORDS } from "../utils/cityCoordinates.js";

const ALERTS_API = "http://localhost:5000/api/alerts";
const INTERNAL_KEY = process.env.INTERNAL_SECRET;
const NEWS_API_KEY = process.env.NEWS_API_KEY;

export async function runNewsIngest() {
  if (!NEWS_API_KEY) return;

  try {
    const res = await fetch(
      `https://newsapi.org/v2/top-headlines?country=in&pageSize=50&apiKey=${NEWS_API_KEY}`
    );
    if (!res.ok) return;

    const data = await res.json();
    if (!data.articles) return;

    for (const article of data.articles) {
      const ai = await classifyArticle(article);

      if (!ai || ai.type === "None") continue;

      const coords =
        CITY_COORDS[ai.location?.toLowerCase()] || {
          lat: 20.5937,
          lng: 78.9629,
        };

      const payload = {
        type: ai.type,
        severity: ai.severity,
        location: ai.location,
        coords,
        description: ai.summary,
      };

      await fetch(ALERTS_API, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-internal-key": INTERNAL_KEY,
        },
        body: JSON.stringify(payload),
      });

      await new Promise((r) => setTimeout(r, 500));
    }
  } catch (err) {
    console.error("[newsIngest] error:", err);
  }
}
