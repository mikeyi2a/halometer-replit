import type { Express } from "express";
import { createServer, type Server } from "http";
import { analyzeSong } from "./services/analysisService";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { storage } from "./storage";
import { insertSavedAnalysisSchema } from "@shared/schema";
import { fetchSpotifyPlaylist } from "./services/spotifyService";
import { fetchAppleMusicPlaylist } from "./services/appleMusicService";

export async function registerRoutes(app: Express): Promise<Server> {
  // Setup authentication first
  await setupAuth(app);

  // Auth routes - allow anonymous access, return null if not authenticated
  app.get("/api/auth/user", async (req: any, res) => {
    if (!req.isAuthenticated() || !req.user?.claims?.sub) {
      return res.json(null);
    }

    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Song analysis endpoint (public - no auth required)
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

  // Batch analysis endpoint (public - no auth required)
  app.post("/api/batch-analyze", async (req, res) => {
    try {
      const { songs } = req.body;

      if (!Array.isArray(songs) || songs.length === 0) {
        return res.status(400).json({
          error: "Invalid request: songs array is required",
        });
      }

      if (songs.length > 50) {
        return res.status(400).json({
          error: "Batch size limit exceeded: maximum 50 songs per batch",
        });
      }

      console.log(`\n📊 Batch analysis request: ${songs.length} songs`);

      // Process songs in parallel with throttling (5 at a time)
      const batchSize = 5;
      const results: any[] = [];

      for (let i = 0; i < songs.length; i += batchSize) {
        const batch = songs.slice(i, i + batchSize);
        const batchPromises = batch.map(async (song: any, index: number) => {
          const songIndex = i + index;
          try {
            if (!song.songTitle || !song.artist) {
              return {
                id: `song-${songIndex}`,
                input: song,
                result: null,
                error: "Missing songTitle or artist",
                status: 'failed' as const,
              };
            }

            const result = await analyzeSong(
              song.songTitle.trim(),
              song.artist.trim(),
              song.lyrics?.trim() || undefined
            );

            return {
              id: `song-${songIndex}`,
              input: song,
              result,
              status: 'complete' as const,
            };
          } catch (error) {
            return {
              id: `song-${songIndex}`,
              input: song,
              result: null,
              error: error instanceof Error ? error.message : "Analysis failed",
              status: 'failed' as const,
            };
          }
        });

        const batchResults = await Promise.all(batchPromises);
        results.push(...batchResults);

        console.log(`Processed batch ${Math.floor(i / batchSize) + 1}/${Math.ceil(songs.length / batchSize)}`);
      }

      res.json({ results });
    } catch (error) {
      console.error("Batch analysis error:", error);
      res.status(500).json({
        error: "Failed to process batch analysis",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    }
  });

  // Playlist import endpoint (public - no auth required)
  app.post("/api/playlist/import", async (req, res) => {
    try {
      const { type, playlistId, accessToken } = req.body;

      if (!type || !playlistId) {
        return res.status(400).json({
          error: "Missing required fields: type and playlistId are required",
        });
      }

      if (type !== 'spotify' && type !== 'apple') {
        return res.status(400).json({
          error: "Invalid playlist type. Must be 'spotify' or 'apple'",
        });
      }

      console.log(`\n🎵 Playlist import request: ${type} playlist ${playlistId}`);

      let playlistData;
      
      if (type === 'spotify') {
        playlistData = await fetchSpotifyPlaylist(playlistId, accessToken);
      } else {
        playlistData = await fetchAppleMusicPlaylist(playlistId, accessToken);
      }

      res.json(playlistData);
    } catch (error) {
      console.error("Playlist import error:", error);
      res.status(500).json({
        error: "Failed to import playlist",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    }
  });

  // Saved analyses routes (protected)
  app.get("/api/saved-analyses", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const analyses = await storage.getSavedAnalyses(userId);
      res.json(analyses);
    } catch (error) {
      console.error("Error fetching saved analyses:", error);
      res.status(500).json({ message: "Failed to fetch saved analyses" });
    }
  });

  app.post("/api/saved-analyses", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const parsed = insertSavedAnalysisSchema.parse({
        ...req.body,
        userId,
      });
      const savedAnalysis = await storage.createSavedAnalysis(parsed);
      res.json(savedAnalysis);
    } catch (error) {
      console.error("Error saving analysis:", error);
      // Return 400 for validation errors, 500 for server errors
      if (error instanceof Error && error.name === "ZodError") {
        return res.status(400).json({ message: "Invalid request data", error: error.message });
      }
      res.status(500).json({ message: "Failed to save analysis" });
    }
  });

  app.delete("/api/saved-analyses/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { id } = req.params;
      
      // Verify ownership
      const analysis = await storage.getSavedAnalysis(id);
      if (!analysis || analysis.userId !== userId) {
        return res.status(404).json({ message: "Analysis not found" });
      }

      await storage.deleteSavedAnalysis(id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting analysis:", error);
      res.status(500).json({ message: "Failed to delete analysis" });
    }
  });

  app.patch("/api/saved-analyses/:id/visibility", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { id } = req.params;
      const { isPublic } = req.body;
      
      // Verify ownership
      const analysis = await storage.getSavedAnalysis(id);
      if (!analysis || analysis.userId !== userId) {
        return res.status(404).json({ message: "Analysis not found" });
      }

      const updated = await storage.updateAnalysisVisibility(id, isPublic);
      res.json(updated);
    } catch (error) {
      console.error("Error updating analysis visibility:", error);
      res.status(500).json({ message: "Failed to update visibility" });
    }
  });

  // Public shared analysis route (no auth required)
  app.get("/api/shared/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const analysis = await storage.getSavedAnalysis(id);
      
      if (!analysis || !analysis.isPublic) {
        return res.status(404).json({ message: "Analysis not found or not public" });
      }

      res.json(analysis);
    } catch (error) {
      console.error("Error fetching shared analysis:", error);
      res.status(500).json({ message: "Failed to fetch analysis" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
