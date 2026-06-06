import dotenv from "dotenv";
import { runNewsIngest } from "./newsIngest.js";
import { runRSSIngest } from "./rssIngest.js";
dotenv.config();

const NEWS_INTERVAL = Number(process.env.INGEST_INTERVAL || 60000);
const RSS_INTERVAL = Number(process.env.RSS_INTERVAL || 90000);

console.log("📡 News/RSS Ingestor Running...");

setInterval(runNewsIngest, NEWS_INTERVAL);
setInterval(runRSSIngest, RSS_INTERVAL);
