// TypeScript interfaces for HaloMeter analysis system

export interface SongData {
  id?: number;
  title: string;
  artist: string;
  url?: string;
  lyrics?: string;
}

export interface DevilReference {
  term: string;
  lines: string[];
}

export interface SexualContent {
  terms: string[];
  lines: string[];
  multiplier: number;
}

export interface CategoryScore {
  score: number;
  weight: number;
  weightedScore: number;
  interpretation: string;
  keyPhrases?: string[];
  details?: string[];
}

export interface LyricsAnalysis extends CategoryScore {
  devilReferences?: DevilReference[];
  sexualContent?: SexualContent;
}

export interface AnalysisResult {
  songTitle: string;
  artist: string;
  overallScore: number;
  tier: TierInfo;
  categories: {
    lyrics: LyricsAnalysis;
    artistHistory: CategoryScore;
    sound: CategoryScore;
    visuals: CategoryScore;
  };
  specificConcerns?: string[];
  supportingEvidence?: string[];
  timestamp: number;
}

export interface TierInfo {
  name: string;
  emoji: string;
  color: string;
  range: [number, number];
}

export interface HistoryItem {
  id: string;
  songTitle: string;
  artist: string;
  overallScore: number;
  tier: TierInfo;
  timestamp: number;
}

export const TIERS: TierInfo[] = [
  {
    name: "Celestial Harmony",
    emoji: "🕊️",
    color: "#91F291",
    range: [0, 20],
  },
  {
    name: "Earthly Neutral",
    emoji: "🌍",
    color: "#C7C7C7",
    range: [21, 40],
  },
  {
    name: "Shadowed Undertones",
    emoji: "🌒",
    color: "#FFD166",
    range: [41, 60],
  },
  {
    name: "Occult Overtones",
    emoji: "🕷️",
    color: "#FF6B6B",
    range: [61, 80],
  },
  {
    name: "Infernal Anthems",
    emoji: "🔥",
    color: "#B7094C",
    range: [81, 100],
  },
];

export const CATEGORY_WEIGHTS = {
  lyrics: 0.4,
  artistHistory: 0.25,
  sound: 0.2,
  visuals: 0.15,
};

export function getTierFromScore(score: number): TierInfo {
  return TIERS.find(tier => score >= tier.range[0] && score <= tier.range[1]) || TIERS[1];
}

// Batch analysis types
export interface BatchSongInput {
  songTitle: string;
  artist: string;
  lyrics?: string;
}

export interface BatchAnalysisResult {
  id: string;
  input: BatchSongInput;
  result: AnalysisResult | null;
  error?: string;
  status: 'pending' | 'analyzing' | 'complete' | 'failed';
}

export interface BatchAnalysisStats {
  total: number;
  complete: number;
  failed: number;
  averageScore: number;
  tierDistribution: { [key: string]: number };
}
