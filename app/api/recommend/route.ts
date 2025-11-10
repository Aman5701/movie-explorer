// app/api/recommend/route.ts
import { GoogleGenAI } from "@google/genai";

export async function POST(req: Request) {
  try {
    const { titles } = await req.json();
    if (!Array.isArray(titles) || !titles.length) return Response.json([]);

    const filteredTitles = titles.filter((t) => t && typeof t === "string");
    if (!filteredTitles.length) return Response.json([]);

    // Initialize Google Gemini client
    const ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
    });

    const prompt = `
User likes these movies: ${filteredTitles.join(", ")}.
Suggest 5 real existing movies they might like.
Format your answer as a JSON array like:
[
  { "title": "Movie Name", "reason": "Why it's recommended" }
]
Return only the JSON, no extra text.
    `;

    // Generate content using Gemini
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
    });

    // Extract text from Gemini response
    let text = response.text || "[]";

    // Clean any markdown formatting
    text = text.trim().replace(/```json/g, "").replace(/```/g, "");

    // Parse JSON safely
    let data: any[] = [];
    try {
      data = JSON.parse(text);
      if (!Array.isArray(data)) data = [];
    } catch (err) {
      console.warn("JSON parse failed, fallback to regex", err);
      const match = text.match(/\[.*\]/s);
      if (match) {
        try {
          data = JSON.parse(match[0]);
        } catch {
          data = [];
        }
      }
    }

    // Normalize output
    data = data.map((m: any) => ({
      title: m.title || "Unknown",
      reason: m.reason || "Recommended based on your watchlist",
    }));

    console.log("Final AI data:", data);
    return Response.json(data);
  } catch (err) {
    console.error("/api/recommend Error:", err);
    return Response.json([]);
  }
}