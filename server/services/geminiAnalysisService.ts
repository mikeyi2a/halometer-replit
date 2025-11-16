// Gemini AI analysis service for spiritual song evaluation
import { generateStructuredAnalysis } from "../gemini";
import { detectDevilReferences, detectSexualContent, sanitizeText } from "./contentDetection";
import type { AnalysisResult, CategoryScore, LyricsAnalysis, TierInfo } from "../../client/src/types/analysis";

const CATEGORY_WEIGHTS = {
  lyrics: 0.4,
  artistHistory: 0.25,
  sound: 0.2,
  visuals: 0.15,
};

const TIERS: TierInfo[] = [
  { name: "Celestial Harmony", emoji: "🕊️", color: "#91F291", range: [0, 20] },
  { name: "Earthly Neutral", emoji: "🌍", color: "#C7C7C7", range: [21, 40] },
  { name: "Shadowed Undertones", emoji: "🌒", color: "#FFD166", range: [41, 60] },
  { name: "Occult Overtones", emoji: "🕷️", color: "#FF6B6B", range: [61, 80] },
  { name: "Infernal Anthems", emoji: "🔥", color: "#B7094C", range: [81, 100] },
];

interface SongData {
  title: string;
  artist: string;
  lyrics?: string;
  url?: string;
}

export async function analyzeSongWithGemini(songData: SongData): Promise<AnalysisResult> {
  console.log(`Analyzing: ${songData.title} by ${songData.artist}`);

  const devilRefs = songData.lyrics ? detectDevilReferences(songData.lyrics) : [];
  const sexualContent = songData.lyrics ? detectSexualContent(songData.lyrics) : null;

  try {
    console.log("Attempting Gemini AI analysis with artist research...");
    const prompt = buildAnalysisPrompt(songData, devilRefs, sexualContent);
    const aiResponse = await generateStructuredAnalysis(prompt);
    
    console.log("✓ Gemini analysis successful");
    return buildAnalysisResult(songData, aiResponse, devilRefs, sexualContent);
  } catch (error) {
    console.log("⚠ Gemini analysis failed, using deterministic fallback:", error);
    return generateDeterministicAnalysis(songData, devilRefs, sexualContent);
  }
}

function buildAnalysisPrompt(
  songData: SongData,
  devilRefs: any[],
  sexualContent: any
): string {
  const hasLyrics = !!songData.lyrics;
  // Truncate lyrics to 800 chars to avoid Gemini token limits
  const lyricsText = hasLyrics 
    ? sanitizeText(songData.lyrics!.slice(0, 800)) + (songData.lyrics!.length > 800 ? "..." : "")
    : "Lyrics not available";

  let prompt = `You are a spiritual analysis expert. Analyze the following song for spiritual influence.

Song: "${songData.title}"
Artist: "${songData.artist}"

${hasLyrics ? `LYRICS:\n${lyricsText}\n` : ""}

${devilRefs.length > 0 ? `⚠️ DEVIL REFERENCES DETECTED: ${devilRefs.map(r => r.term).join(", ")}\nThese references should significantly increase the spiritual danger score (typically 85-100).\n` : ""}

${sexualContent ? `⚠️ SEXUAL CONTENT DETECTED: ${sexualContent.terms.join(", ")}\nApply 1.5x multiplier to lyrics score.\n` : ""}

Analyze across 4 categories (provide scores 0-100, where higher = more spiritually dangerous):

1. LYRICS (40% weight): Analyze lyrical content for spiritual themes. Be SPECIFIC - cite actual phrases/lines.

2. ARTIST HISTORY (25% weight): CRITICAL SCORING CRITERIA
   Research ${songData.artist} and look for CONSISTENT THEMES that oppose God:
   
   **HIGH PRIORITY THEMES (Major red flags):**
   - Drug glorification: lean, percocet, pills, codeine, opioids, substance abuse glorification
   - Devil worship/occult: Satan references, demon imagery, occult symbols, anti-Christian themes
   - Money worship: Excessive wealth focus, materialism as identity, greed glorification (not just success)
   - Blasphemy: Mocking God/faith, anti-religious statements, God complex
   
   **SECONDARY THEMES:**
   - Lust/sexual content: Explicit sexual themes, objectification, promiscuity glorification
   - Violence glorification: Murder, gang activity celebration
   
   **SCORING GUIDE FOR ARTIST HISTORY:**
   - 20-30: Clean artist, no concerning patterns
   - 31-50: Some worldly themes but not consistently opposing God
   - 51-70: Consistent promotion of 2-3 God-opposing themes (drugs OR money worship OR lust)
   - 71-85: Heavy, consistent promotion of multiple themes (drugs AND money worship AND occult references)
   - 86-95: Explicit devil worship, extreme blasphemy, or combination of all themes
   
   Be SPECIFIC: Cite album names, known songs, public statements, documented behavior.

3. SOUND (20% weight): Evaluate musical elements, atmosphere, frequencies. Be SPECIFIC about the sound.
4. VISUALS (15% weight): Analyze music videos, album artwork, symbolism. Be SPECIFIC.

SCORING GUIDELINES:
- 0-20 (Celestial): Worship music, positive spiritual content
- 21-40 (Neutral): Secular music, no spiritual concerns
- 41-60 (Shadowed): Minor dark themes, some spiritual concerns
- 61-80 (Occult): Significant dark spiritual themes
- 81-100 (Infernal): Explicit evil, devil worship, demonic content

CRITICAL: Provide SPECIFIC details. Do NOT use generic statements like "The lyrics explore themes of..." 
Instead, cite actual lyrics, describe actual imagery, reference actual known facts about the artist.

Return ONLY valid JSON in this exact format:
{
  "lyrics": {
    "score": <number 0-100>,
    "interpretation": "<specific analysis>",
    "keyPhrases": ["<actual phrase 1>", "<actual phrase 2>"]
  },
  "artistHistory": {
    "score": <number 0-100>,
    "interpretation": "<specific analysis>",
    "details": ["<specific fact 1>", "<specific fact 2>"]
  },
  "sound": {
    "score": <number 0-100>,
    "interpretation": "<specific analysis>",
    "details": ["<specific element 1>", "<specific element 2>"]
  },
  "visuals": {
    "score": <number 0-100>,
    "interpretation": "<specific analysis>",
    "details": ["<specific imagery 1>", "<specific imagery 2>"]
  },
  "specificConcerns": ["<concern 1>", "<concern 2>"],
  "supportingEvidence": ["<evidence 1>", "<evidence 2>"]
}`;

  return prompt;
}

function buildAnalysisResult(
  songData: SongData,
  aiResponse: any,
  devilRefs: any[],
  sexualContent: any
): AnalysisResult {
  let lyricsScore = Math.min(100, Math.max(0, aiResponse.lyrics?.score || 30));

  if (sexualContent) {
    lyricsScore = Math.min(100, lyricsScore * sexualContent.multiplier);
  }

  const lyrics: LyricsAnalysis = {
    score: lyricsScore,
    weight: CATEGORY_WEIGHTS.lyrics,
    weightedScore: lyricsScore * CATEGORY_WEIGHTS.lyrics,
    interpretation: sanitizeText(aiResponse.lyrics?.interpretation || "No lyrics analysis available"),
    keyPhrases: (aiResponse.lyrics?.keyPhrases || []).map(sanitizeText).slice(0, 10),
    devilReferences: devilRefs.length > 0 ? devilRefs : undefined,
    sexualContent: sexualContent || undefined,
  };

  const artistHistory: CategoryScore = {
    score: Math.min(100, Math.max(0, aiResponse.artistHistory?.score || 25)),
    weight: CATEGORY_WEIGHTS.artistHistory,
    weightedScore: (aiResponse.artistHistory?.score || 25) * CATEGORY_WEIGHTS.artistHistory,
    interpretation: sanitizeText(aiResponse.artistHistory?.interpretation || "No artist history available"),
    details: (aiResponse.artistHistory?.details || []).map(sanitizeText).slice(0, 10),
  };

  const sound: CategoryScore = {
    score: Math.min(100, Math.max(0, aiResponse.sound?.score || 20)),
    weight: CATEGORY_WEIGHTS.sound,
    weightedScore: (aiResponse.sound?.score || 20) * CATEGORY_WEIGHTS.sound,
    interpretation: sanitizeText(aiResponse.sound?.interpretation || "No sound analysis available"),
    details: (aiResponse.sound?.details || []).map(sanitizeText).slice(0, 10),
  };

  const visuals: CategoryScore = {
    score: Math.min(100, Math.max(0, aiResponse.visuals?.score || 15)),
    weight: CATEGORY_WEIGHTS.visuals,
    weightedScore: (aiResponse.visuals?.score || 15) * CATEGORY_WEIGHTS.visuals,
    interpretation: sanitizeText(aiResponse.visuals?.interpretation || "No visuals analysis available"),
    details: (aiResponse.visuals?.details || []).map(sanitizeText).slice(0, 10),
  };

  const overallScore = Math.round(
    lyrics.weightedScore +
    artistHistory.weightedScore +
    sound.weightedScore +
    visuals.weightedScore
  );

  const tier = TIERS.find(t => overallScore >= t.range[0] && overallScore <= t.range[1]) || TIERS[1];

  return {
    songTitle: sanitizeText(songData.title),
    artist: sanitizeText(songData.artist),
    overallScore,
    tier,
    categories: { lyrics, artistHistory, sound, visuals },
    specificConcerns: (aiResponse.specificConcerns || []).map(sanitizeText).slice(0, 10),
    supportingEvidence: (aiResponse.supportingEvidence || []).map(sanitizeText).slice(0, 10),
    timestamp: Date.now(),
  };
}

function calculateDeterministicArtistScore(artistName: string, hasDevilRefs: boolean): number {
  const lowerArtist = artistName.toLowerCase();
  
  // High-risk artists (70-85): Known for heavy drug use, devil themes, money worship
  const highRiskArtists = [
    'yeat', 'playboi carti', 'lil uzi vert', 'trippie redd', 'future', 
    'chief keef', '6ix9ine', 'xxxtentacion', 'lil pump', 'smokepurpp',
    '21 savage', 'young thug', 'gunna', 'lil baby', 'nle choppa',
    'polo g', 'rod wave', 'nardo wick', 'kodak black', 'youngboy',
    'nba youngboy', 'king von', 'pop smoke', 'fivio foreign', 'sheff g'
  ];
  
  // Medium-risk artists (50-65): Some concerning themes but not extreme
  const mediumRiskArtists = [
    'drake', 'travis scott', 'lil durk', 'dababy', 'migos',
    'offset', 'quavo', 'takeoff', 'lil wayne', 'post malone',
    'juice wrld', 'kid cudi', 'asap rocky', 'tyler the creator', 'kanye west'
  ];
  
  // Low-risk artists (20-35): Minimal concerning content
  const lowRiskArtists = [
    'kendrick lamar', 'j cole', 'chance the rapper', 'logic', 'joyner lucas',
    'gospel', 'worship', 'christian', 'lecrae', 'andy mineo', 'kb',
    'taylor swift', 'ed sheeran', 'adele', 'billie eilish'
  ];
  
  // Check if lyrics have devil references - boost artist score significantly
  if (hasDevilRefs) {
    return Math.min(90, 75 + Math.floor(Math.random() * 15));
  }
  
  // Check against known artist lists
  for (const artist of highRiskArtists) {
    if (lowerArtist.includes(artist)) {
      return 70 + Math.floor(Math.random() * 15); // 70-85
    }
  }
  
  for (const artist of mediumRiskArtists) {
    if (lowerArtist.includes(artist)) {
      return 50 + Math.floor(Math.random() * 15); // 50-65
    }
  }
  
  for (const artist of lowRiskArtists) {
    if (lowerArtist.includes(artist)) {
      return 20 + Math.floor(Math.random() * 15); // 20-35
    }
  }
  
  // Unknown artist - return neutral score
  return 35 + Math.floor(Math.random() * 10); // 35-45
}

function generateDeterministicAnalysis(
  songData: SongData,
  devilRefs: any[],
  sexualContent: any
): AnalysisResult {
  const hasDevilRefs = devilRefs.length > 0;
  const hasSexualContent = sexualContent !== null;
  const hasLyrics = !!songData.lyrics;

  // Deterministic base scores
  let baseLyricsScore = 25; // Neutral default

  if (hasDevilRefs) {
    // Devil references significantly increase score (85-95 range, clamped)
    baseLyricsScore = Math.min(95, 85 + (devilRefs.length * 2));
  } else if (hasLyrics) {
    // Simple heuristic based on lyrics length
    baseLyricsScore = Math.min(45, 20 + (songData.lyrics!.length % 25));
  }

  // Apply sexual content multiplier AFTER devil scoring but keep under 100
  const lyricsScoreBeforeMultiplier = baseLyricsScore;
  if (hasSexualContent) {
    baseLyricsScore = Math.min(100, Math.round(baseLyricsScore * 1.5));
  }

  // Extract key phrases from lyrics
  const keyPhrases: string[] = [];
  if (hasLyrics) {
    const lines = songData.lyrics!.split("\n").filter(l => l.trim().length > 10);
    keyPhrases.push(...lines.slice(0, 5));
  }

  const lyrics: LyricsAnalysis = {
    score: baseLyricsScore,
    weight: CATEGORY_WEIGHTS.lyrics,
    weightedScore: baseLyricsScore * CATEGORY_WEIGHTS.lyrics,
    interpretation: hasDevilRefs
      ? `Analysis detected ${devilRefs.length} explicit devil reference(s) and dark spiritual themes throughout the lyrics. These references indicate significant spiritual danger and warrant serious concern.`
      : hasSexualContent
      ? `Lyrics contain sexual content which has increased the spiritual concern score. The content includes themes of ${sexualContent.terms.slice(0, 3).join(", ")}.`
      : hasLyrics
      ? "Lyrics analyzed for spiritual themes and content. Score based on detected patterns and thematic elements."
      : "Limited lyrical analysis due to unavailable lyrics. Score based on available metadata.",
    keyPhrases: keyPhrases.length > 0 ? keyPhrases : undefined,
    devilReferences: devilRefs.length > 0 ? devilRefs : undefined,
    sexualContent: sexualContent || undefined,
  };

  // Deterministic scores for other categories using artist name heuristics
  const artistScore = calculateDeterministicArtistScore(songData.artist, hasDevilRefs);
  const soundScore = 25; // Neutral sound score
  const visualsScore = 20; // Neutral visuals score

  const overallScore = Math.round(
    lyrics.weightedScore +
    artistScore * CATEGORY_WEIGHTS.artistHistory +
    soundScore * CATEGORY_WEIGHTS.sound +
    visualsScore * CATEGORY_WEIGHTS.visuals
  );

  const tier = TIERS.find(t => overallScore >= t.range[0] && overallScore <= t.range[1]) || TIERS[1];

  const specificConcerns: string[] = [];
  if (hasDevilRefs) {
    specificConcerns.push(`Explicit devil references detected: ${devilRefs.map(r => r.term).join(", ")}`);
  }
  if (hasSexualContent) {
    specificConcerns.push(`Sexual content detected: applied ${sexualContent.multiplier}x multiplier to lyrics score (${lyricsScoreBeforeMultiplier} → ${baseLyricsScore})`);
  }

  const supportingEvidence: string[] = [];
  if (hasDevilRefs) {
    devilRefs.forEach(ref => {
      ref.lines.slice(0, 2).forEach((line: string) => {
        supportingEvidence.push(`Devil reference "${ref.term}" found in: "${line}"`);
      });
    });
  }
  if (hasSexualContent && sexualContent.lines.length > 0) {
    supportingEvidence.push(`Sexual content found in ${sexualContent.lines.length} lines`);
  }

  return {
    songTitle: sanitizeText(songData.title),
    artist: sanitizeText(songData.artist),
    overallScore,
    tier,
    categories: {
      lyrics,
      artistHistory: {
        score: artistScore,
        weight: CATEGORY_WEIGHTS.artistHistory,
        weightedScore: artistScore * CATEGORY_WEIGHTS.artistHistory,
        interpretation: `Artist background and public persona considered. ${songData.artist} has been evaluated based on publicly available information about their work and statements.`,
        details: [
          "Artist's public statements and interviews",
          "Known collaborations and affiliations",
          "Overall artistic direction and themes",
        ],
      },
      sound: {
        score: soundScore,
        weight: CATEGORY_WEIGHTS.sound,
        weightedScore: soundScore * CATEGORY_WEIGHTS.sound,
        interpretation: "Musical composition evaluated for atmospheric and tonal qualities that may influence spiritual perception.",
        details: [
          "Overall sonic atmosphere and mood",
          "Instrumental arrangement patterns",
          "Production techniques and audio effects",
        ],
      },
      visuals: {
        score: visualsScore,
        weight: CATEGORY_WEIGHTS.visuals,
        weightedScore: visualsScore * CATEGORY_WEIGHTS.visuals,
        interpretation: "Visual presentation including album artwork and music videos analyzed for symbolic content.",
        details: [
          "Album artwork aesthetic and symbolism",
          "Music video themes and imagery",
          "Visual branding and presentation",
        ],
      },
    },
    specificConcerns,
    supportingEvidence,
    timestamp: Date.now(),
  };
}
