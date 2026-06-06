// backend/ingestors/classifier.js
// Gemini-powered article classifier (replaces old keyword-based classifier)

import dotenv from "dotenv";
dotenv.config();

import { GoogleGenerativeAI } from "@google/generative-ai";

const client = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

/**
 * classifyArticle(article)
 * This function is called by newsIngest.js and rssIngest.js
 * We upgrade this to use Gemini AI instead of keyword-based detection.
 */
export async function classifyArticle(article) {
  const title = article.title || "";
  const description = article.description || article.contentSnippet || "";

  const prompt = `
You are an AI disaster detection assistant. Analyze the headline and description and return a JSON object ONLY.

Return EXACTLY this JSON structure:
{
  "type": "Flood | Earthquake | Fire | Landslide | Cyclone | Heavy Rain | Accident | Building Collapse | None",
  "severity": "Low | Moderate | High",
  "location": "City or state name if found, else 'Unknown'",
  "summary": "One-line human-readable summary"
}

Headline: ${title}
Description: ${description}
`;

  try {
    const model = client.getGenerativeModel({ model: "gemini-1.5-flash" });
    const result = await model.generateContent(prompt);
    const text = result.response.text();

    // Extract JSON safely
    const jsonStart = text.indexOf("{");
    const cleanJson = jsonStart >= 0 ? text.slice(jsonStart) : text;

    return JSON.parse(cleanJson);

  } catch (err) {
    console.error("[classifier.js] AI classification error:", err.message || err);
    
    // fallback to prevent breaking flow
    return {
      type: "None",
      severity: "Low",
      location: "Unknown",
      summary: ""
    };
  }
}
