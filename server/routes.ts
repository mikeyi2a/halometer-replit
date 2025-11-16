import type { Express } from "express";
import { createServer, type Server } from "http";
import { analyzeSong } from "./services/analysisService";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { storage } from "./storage";
import { insertSavedAnalysisSchema } from "@shared/schema";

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
