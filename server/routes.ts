import type { Express } from "express";
import { createServer, type Server } from "http";
import { analyzeSong } from "./services/analysisService";

export async function registerRoutes(app: Express): Promise<Server> {
  // Song analysis endpoint
  app.post("/api/analyze", async (req, res) => {
    try {
      const { songTitle, artist, manualLyrics } = req.body;

      if (!songTitle || !artist) {
        return res.status(400).json({
          error: "Missing required fields: songTitle and artist are required",
        });
      }

      console.log(`\n📊 Analysis request: ${songTitle} by ${artist}`);

      const result = await analyzeSong(
        songTitle.trim(),
        artist.trim(),
        manualLyrics?.trim() || undefined
      );

      res.json(result);
    } catch (error) {
      console.error("Analysis error:", error);
      res.status(500).json({
        error: "Failed to analyze song",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
