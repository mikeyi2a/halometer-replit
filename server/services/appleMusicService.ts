// Apple Music API service for fetching playlist data
// Note: Requires Apple Music API developer token

interface AppleMusicSong {
  id: string;
  type: 'songs';
  attributes: {
    name: string;
    artistName: string;
  };
}

interface AppleMusicPlaylist {
  attributes: {
    name: string;
  };
}

interface AppleMusicResponse {
  data: AppleMusicPlaylist[];
  included?: AppleMusicSong[];
}

export async function fetchAppleMusicPlaylist(playlistId: string, developerToken?: string): Promise<{ name: string; tracks: { songTitle: string; artist: string }[] }> {
  // Check if we have an Apple Music developer token
  const token = developerToken || process.env.APPLE_MUSIC_DEVELOPER_TOKEN;

  if (!token) {
    throw new Error("Apple Music authentication required. Please set up an Apple Music developer token.");
  }

  try {
    // Include tracks in the response and specify fields to fetch
    const url = `https://api.music.apple.com/v1/catalog/us/playlists/${playlistId}?include=tracks&fields[songs]=name,artistName`;
    
    const response = await fetch(url, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      if (response.status === 401) {
        throw new Error("Apple Music authentication expired or invalid.");
      }
      throw new Error(`Apple Music API error: ${response.statusText}`);
    }

    const data: AppleMusicResponse = await response.json();
    
    if (!data.data || data.data.length === 0) {
      throw new Error("Playlist not found");
    }

    const playlist = data.data[0];
    
    // Tracks are in the 'included' array when using ?include=tracks
    const tracks = (data.included || [])
      .filter((item): item is AppleMusicSong => item.type === 'songs' && !!item.attributes)
      .map(song => ({
        songTitle: song.attributes.name,
        artist: song.attributes.artistName,
      }));

    if (tracks.length === 0) {
      throw new Error("No tracks found in playlist");
    }

    return {
      name: playlist.attributes.name,
      tracks,
    };
  } catch (error) {
    console.error("Apple Music API error:", error);
    throw error;
  }
}
