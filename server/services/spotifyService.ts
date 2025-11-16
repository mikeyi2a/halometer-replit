// Spotify API service for fetching playlist data
// Note: Requires Spotify API authentication (via Replit connector or API key)

interface SpotifyTrack {
  name: string;
  artists: { name: string }[];
}

interface SpotifyPlaylist {
  name: string;
  tracks: {
    items: {
      track: SpotifyTrack;
    }[];
  };
}

export async function fetchSpotifyPlaylist(playlistId: string, accessToken?: string): Promise<{ name: string; tracks: { songTitle: string; artist: string }[] }> {
  // Check if we have a Spotify access token (from connector or env)
  const token = accessToken || process.env.SPOTIFY_ACCESS_TOKEN;

  if (!token) {
    throw new Error("Spotify authentication required. Please set up the Spotify integration.");
  }

  try {
    const response = await fetch(`https://api.spotify.com/v1/playlists/${playlistId}`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      if (response.status === 401) {
        throw new Error("Spotify authentication expired or invalid. Please reconnect Spotify integration.");
      }
      throw new Error(`Spotify API error: ${response.statusText}`);
    }

    const playlist: SpotifyPlaylist = await response.json();

    // Filter out null tracks (removed/local tracks) and map valid ones
    const tracks = playlist.tracks.items
      .filter(item => item.track && item.track.name && item.track.artists)
      .map(item => ({
        songTitle: item.track.name,
        artist: item.track.artists.map(a => a.name).join(', '),
      }));

    if (tracks.length === 0) {
      throw new Error("No valid tracks found in playlist");
    }

    console.log(`Fetched ${tracks.length} tracks from Spotify playlist "${playlist.name}"`);

    return {
      name: playlist.name,
      tracks,
    };
  } catch (error) {
    console.error("Spotify API error:", error);
    throw error;
  }
}
