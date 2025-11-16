// Genius API service for song metadata and lyrics fetching
const GENIUS_CLIENT_TOKEN = "HxOluynT1mVq1c9Wwvm41sFL96JUHxjP2PMM4q1hfHaKZm8o9mxflOM2KSZ8Zsz3";
const GENIUS_API_BASE = "https://api.genius.com";

interface GeniusSong {
  id: number;
  title: string;
  artist: string;
  url?: string;
}

export async function searchSong(songTitle: string, artist: string): Promise<GeniusSong | null> {
  try {
    const query = `${songTitle} ${artist}`;
    const response = await fetch(`${GENIUS_API_BASE}/search?q=${encodeURIComponent(query)}`, {
      headers: {
        Authorization: `Bearer ${GENIUS_CLIENT_TOKEN}`,
      },
    });

    if (!response.ok) {
      console.error("Genius API error:", response.status);
      return null;
    }

    const data = await response.json();
    const hits = data.response?.hits || [];

    if (hits.length === 0) {
      console.log("No results found on Genius");
      return null;
    }

    const bestMatch = hits[0].result;
    return {
      id: bestMatch.id,
      title: bestMatch.title,
      artist: bestMatch.primary_artist?.name || artist,
      url: bestMatch.url,
    };
  } catch (error) {
    console.error("Genius search error:", error);
    return null;
  }
}

export async function getLyrics(songTitle: string, artist: string): Promise<string | null> {
  // Try multiple lyrics APIs in sequence
  const sources = [
    async () => fetchFromLyricsOvh(artist, songTitle),
    async () => fetchFromSomeRandomAPI(songTitle, artist),
    async () => fetchFromLyrist(artist, songTitle),
  ];

  for (const source of sources) {
    try {
      const lyrics = await source();
      if (lyrics) {
        console.log("Successfully fetched lyrics");
        return lyrics;
      }
    } catch (error) {
      console.log("Lyrics source failed, trying next...");
      continue;
    }
  }

  console.log("All lyrics sources failed");
  return null;
}

async function fetchFromLyricsOvh(artist: string, title: string): Promise<string | null> {
  try {
    const response = await fetch(
      `https://api.lyrics.ovh/v1/${encodeURIComponent(artist)}/${encodeURIComponent(title)}`
    );

    if (!response.ok) return null;

    const data = await response.json();
    return data.lyrics || null;
  } catch (error) {
    return null;
  }
}

async function fetchFromSomeRandomAPI(title: string, artist: string): Promise<string | null> {
  try {
    const response = await fetch(
      `https://some-random-api.com/lyrics?title=${encodeURIComponent(title)} ${encodeURIComponent(artist)}`
    );

    if (!response.ok) return null;

    const data = await response.json();
    return data.lyrics || null;
  } catch (error) {
    return null;
  }
}

async function fetchFromLyrist(artist: string, title: string): Promise<string | null> {
  try {
    const response = await fetch(
      `https://lyrist.vercel.app/api/${encodeURIComponent(title)}/${encodeURIComponent(artist)}`
    );

    if (!response.ok) return null;

    const data = await response.json();
    return data.lyrics || null;
  } catch (error) {
    return null;
  }
}
