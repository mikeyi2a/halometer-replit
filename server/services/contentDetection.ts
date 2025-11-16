// Content detection utilities for devil references and sexual content

export interface DevilReference {
  term: string;
  lines: string[];
}

export interface SexualContent {
  terms: string[];
  lines: string[];
  multiplier: number;
}

const DEVIL_PATTERN = /devil|satan|666|six-six|demon|lucifer|hell|infernal|occult|satanic/gi;
const SEXUAL_PATTERN = /\b(sex|sexual|lust|lustful|seduce|seductive|bedroom|naked|nude|body|touch|kiss|love making|making love|intimate|passion|desire|arousal|pleasure|orgasm|penetration|fuck|fucking|dick|pussy|cock|porn|pornographic|explicit|adult content)\b/gi;

export function detectDevilReferences(lyrics: string): DevilReference[] {
  if (!lyrics) return [];

  const lines = lyrics.split("\n");
  const references: Map<string, string[]> = new Map();

  lines.forEach((line) => {
    const matches = line.match(DEVIL_PATTERN);
    if (matches) {
      matches.forEach((match) => {
        const term = match.toLowerCase();
        if (!references.has(term)) {
          references.set(term, []);
        }
        references.get(term)!.push(line.trim());
      });
    }
  });

  return Array.from(references.entries()).map(([term, foundLines]) => ({
    term,
    lines: foundLines.slice(0, 5), // Limit to 5 lines per term
  }));
}

export function detectSexualContent(lyrics: string): SexualContent | null {
  if (!lyrics) return null;

  const lines = lyrics.split("\n");
  const terms = new Set<string>();
  const matchedLines: string[] = [];

  lines.forEach((line) => {
    const matches = line.match(SEXUAL_PATTERN);
    if (matches) {
      matches.forEach((match) => terms.add(match.toLowerCase()));
      matchedLines.push(line.trim());
    }
  });

  if (terms.size === 0) return null;

  return {
    terms: Array.from(terms).slice(0, 10),
    lines: matchedLines.slice(0, 5),
    multiplier: 1.5,
  };
}

export function sanitizeText(text: string): string {
  if (!text) return "";
  return text
    .replace(/<[^>]*>/g, "")
    .replace(/[<>]/g, "")
    .substring(0, 10000);
}
