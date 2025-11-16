// Gemini AI integration using Replit AI Integrations
// This internally uses Replit AI Integrations, which provides Gemini-compatible API access
// without requiring your own API key. Charges are billed to your credits.

import { GoogleGenAI } from "@google/genai";

// Check if Gemini integration is properly configured
const isGeminiConfigured = !!(
  process.env.AI_INTEGRATIONS_GEMINI_API_KEY &&
  process.env.AI_INTEGRATIONS_GEMINI_BASE_URL
);

let ai: GoogleGenAI | null = null;

if (isGeminiConfigured) {
  ai = new GoogleGenAI({
    apiKey: process.env.AI_INTEGRATIONS_GEMINI_API_KEY!,
    httpOptions: {
      apiVersion: "",
      baseUrl: process.env.AI_INTEGRATIONS_GEMINI_BASE_URL!,
    },
  });
  console.log("✓ Gemini AI integration configured");
} else {
  console.log("⚠ Gemini AI integration not configured - using deterministic fallback");
}

export async function generateAnalysis(prompt: string): Promise<string> {
  if (!ai) {
    throw new Error("Gemini not configured");
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        temperature: 0.2,
        maxOutputTokens: 2048,
      },
    });

    return response.text || "";
  } catch (error) {
    console.error("Gemini API error:", error);
    throw new Error("Failed to generate analysis");
  }
}

export async function generateStructuredAnalysis(prompt: string): Promise<any> {
  if (!ai) {
    throw new Error("Gemini not configured");
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        temperature: 0.2,
        maxOutputTokens: 2048,
        responseMimeType: "application/json",
      },
    });

    const text = response.text || "{}";
    return JSON.parse(text);
  } catch (error) {
    console.error("Gemini structured analysis error:", error);
    throw error;
  }
}

export function isGeminiAvailable(): boolean {
  return isGeminiConfigured;
}
