// Main analysis orchestration service
import { searchSong, getLyrics } from "./geniusService";
import { analyzeSongWithGemini } from "./geminiAnalysisService";
import type { AnalysisResult } from "../../client/src/types/analysis";

export async function analyzeSong(
  songTitle: string,
  artist: string,
  manualLyrics?: string
): Promise<AnalysisResult> {
  console.log(`=== Starting analysis for: ${songTitle} by ${artist} ===`);

  let lyrics: string | null = manualLyrics || null;
  let songUrl: string | undefined;

  // Step 1: Attempt to search Genius for song metadata (graceful failure)
  if (!manualLyrics) {
    try {
      console.log("Searching Genius API for song metadata...");
      const geniusSong = await searchSong(songTitle, artist);

      if (geniusSong) {
        console.log(`Found on Genius: ${geniusSong.title} by ${geniusSong.artist}`);
        songUrl = geniusSong.url;

        // Step 2: Attempt to fetch lyrics from alternative APIs (graceful failure)
        try {
          console.log("Fetching lyrics from alternative sources...");
          lyrics = await getLyrics(songTitle, artist);

          if (lyrics) {
            console.log(`Successfully fetched lyrics (${lyrics.length} characters)`);
          } else {
            console.log("Could not fetch lyrics from any source - continuing without lyrics");
          }
        } catch (lyricsError) {
          console.log("Lyrics fetching failed - continuing without lyrics:", lyricsError);
        }
      } else {
        console.log("Song not found on Genius - continuing with metadata-only analysis");
      }
    } catch (geniusError) {
      console.log("Genius API failed - continuing with user-provided info:", geniusError);
    }
  } else {
    console.log("Using manual lyrics provided by user");
  }

  // Step 3: Perform analysis (always succeeds with deterministic fallback)
  console.log("Starting analysis...");
  try {
    const result = await analyzeSongWithGemini({
      title: songTitle,
      artist,
      lyrics: lyrics || undefined,
      url: songUrl,
    });

    console.log(`=== Analysis complete. Overall score: ${result.overallScore} (${result.tier.name}) ===`);
    return result;
  } catch (analysisError) {
    console.error("Analysis failed catastrophically:", analysisError);
    throw new Error("Analysis service failed");
  }
}
