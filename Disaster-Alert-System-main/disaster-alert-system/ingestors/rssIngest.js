// backend/ingestors/rssIngest.js
import Parser from "rss-parser";
import dotenv from "dotenv";
dotenv.config();

import { classifyArticle } from "./classifier.js";
import { CITY_COORDS } from "../utils/cityCoordinates.js";

const parser = new Parser();
const ALERTS_API = "http://localhost:5000/api/alerts";
const INTERNAL_KEY = process.env.INTERNAL_SECRET;

const FEEDS = [
  "https://feeds.feedburner.com/ndtvnews-india-news",
  "https://www.indiatoday.in/rss/home",
  "https://timesofindia.indiatimes.com/rssfeedstopstories.cms",
];

export async function runRSSIngest() {
  try {
    for (const url of FEEDS) {
      const feed = await parser.parseURL(url);
      for (const item of feed.items || []) {
        const article = {
          title: item.title,
          description: item.contentSnippet,
        };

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
    }
  } catch (err) {
    console.error("[rssIngest] error:", err);
  }
}
