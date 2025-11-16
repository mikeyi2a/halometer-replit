import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { BatchAnalysisResult, TIERS } from "@/types/analysis";
import { Music2, Play, AlertCircle } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
  PieChart,
  Pie,
  Legend,
} from "recharts";

export default function PlaylistAnalysis() {
  const [playlistUrl, setPlaylistUrl] = useState("");
  const [manualTracks, setManualTracks] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [results, setResults] = useState<BatchAnalysisResult[]>([]);
  const [playlistInfo, setPlaylistInfo] = useState<{ name: string; source: string } | null>(null);
  const { toast } = useToast();

  const parsePlaylistUrl = (url: string): { type: 'spotify' | 'apple' | null; id: string | null } => {
    // Strip query parameters and hash fragments from the entire URL first
    const cleanUrl = url.split('?')[0].split('#')[0];

    // Spotify: https://open.spotify.com/playlist/[ID]
    // Spotify IDs are base62 strings that can contain alphanumeric, hyphens, underscores
    const spotifyMatch = cleanUrl.match(/spotify\.com\/playlist\/([a-zA-Z0-9\-_]+)/);
    if (spotifyMatch) {
      return { type: 'spotify', id: spotifyMatch[1] };
    }

    // Apple Music: https://music.apple.com/[country]/playlist/[name]/pl.[ID]
    // Apple Music IDs can contain alphanumeric, hyphens, underscores, and dots (e.g., pl.u-xxx)
    const appleMatch = cleanUrl.match(/music\.apple\.com\/[^/]+\/playlist\/[^/]+\/(pl\.[a-zA-Z0-9\-_.]+)/);
    if (appleMatch) {
      return { type: 'apple', id: appleMatch[1] };
    }

    return { type: null, id: null };
  };

  const fetchPlaylistFromAPI = async (type: 'spotify' | 'apple', playlistId: string) => {
    const response = await fetch('/api/playlist/import', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type, playlistId }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || `Failed to import ${type} playlist`);
    }

    return await response.json();
  };

  const parseManualTracks = (text: string): { songTitle: string; artist: string }[] => {
    const lines = text.split('\n').filter(line => line.trim());
    return lines.map(line => {
      // Support formats: "Song - Artist", "Song by Artist", "Artist - Song"
      let songTitle = '';
      let artist = '';

      if (line.includes(' - ')) {
        const parts = line.split(' - ').map(s => s.trim());
        songTitle = parts[0];
        artist = parts[1] || 'Unknown Artist';
      } else if (line.includes(' by ')) {
        const parts = line.split(' by ').map(s => s.trim());
        songTitle = parts[0];
        artist = parts[1] || 'Unknown Artist';
      } else {
        songTitle = line.trim();
        artist = 'Unknown Artist';
      }

      return { songTitle, artist };
    });
  };

  const handleAnalyzePlaylist = async () => {
    try {
      let tracks: { songTitle: string; artist: string }[] = [];
      let source = 'Manual Entry';

      if (playlistUrl.trim()) {
        const { type, id } = parsePlaylistUrl(playlistUrl);
        
        if (!type || !id) {
          toast({
            title: "Invalid URL",
            description: "Please enter a valid Spotify or Apple Music playlist URL, or use manual entry.",
            variant: "destructive",
          });
          return;
        }

        try {
          const playlistData = await fetchPlaylistFromAPI(type, id);
          tracks = playlistData.tracks;
          source = `${type.charAt(0).toUpperCase() + type.slice(1)} - ${playlistData.name}`;
        } catch (error) {
          toast({
            title: "Playlist Import Failed",
            description: error instanceof Error ? error.message : "Failed to import playlist. Please check the URL or try manual entry.",
            variant: "destructive",
          });
          return;
        }
      } else if (manualTracks.trim()) {
        tracks = parseManualTracks(manualTracks);
        source = 'Manual Entry';
      } else {
        toast({
          title: "No Tracks Provided",
          description: "Please enter a playlist URL or manually enter track list.",
          variant: "destructive",
        });
        return;
      }

      if (tracks.length === 0) {
        toast({
          title: "No Tracks Found",
          description: "Could not extract any tracks. Please check your input.",
          variant: "destructive",
        });
        return;
      }

      if (tracks.length > 50) {
        toast({
          title: "Too Many Tracks",
          description: `Playlist has ${tracks.length} tracks. Maximum is 50. Please use a smaller playlist.`,
          variant: "destructive",
        });
        return;
      }

      setIsAnalyzing(true);
      setPlaylistInfo({ name: 'Playlist Analysis', source });

      const response = await fetch('/api/batch-analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ songs: tracks }),
      });

      if (!response.ok) {
        throw new Error('Playlist analysis failed');
      }

      const data = await response.json();
      setResults(data.results);

      const successCount = data.results.filter((r: BatchAnalysisResult) => r.status === 'complete').length;
      toast({
        title: "Playlist Analysis Complete",
        description: `Analyzed ${successCount} of ${tracks.length} tracks successfully`,
      });
    } catch (error) {
      toast({
        title: "Analysis Failed",
        description: error instanceof Error ? error.message : "Unknown error",
        variant: "destructive",
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const stats = results.length > 0 ? (() => {
    const successResults = results.filter(r => r.status === 'complete' && r.result);
    const totalScore = successResults.reduce((sum, r) => sum + r.result!.overallScore, 0);
    const averageScore = successResults.length > 0 ? totalScore / successResults.length : 0;

    // Count devil references and sexual content
    let totalDevilRefs = 0;
    let totalSexualContent = 0;
    let tracksWithDevilRefs = 0;
    let tracksWithSexualContent = 0;

    successResults.forEach(r => {
      const lyrics = r.result!.categories.lyrics;
      if (lyrics.devilReferences && lyrics.devilReferences.length > 0) {
        tracksWithDevilRefs++;
        totalDevilRefs += lyrics.devilReferences.reduce((sum, ref) => sum + ref.lines.length, 0);
      }
      if (lyrics.sexualContent) {
        tracksWithSexualContent++;
        totalSexualContent += lyrics.sexualContent.terms.length;
      }
    });

    return {
      total: results.length,
      complete: successResults.length,
      failed: results.filter(r => r.status === 'failed').length,
      averageScore,
      tierDistribution: successResults.reduce((acc, r) => {
        const tierName = r.result!.tier.name;
        acc[tierName] = (acc[tierName] || 0) + 1;
        return acc;
      }, {} as { [key: string]: number }),
      flaggedContent: {
        tracksWithDevilRefs,
        totalDevilRefs,
        tracksWithSexualContent,
        totalSexualContent,
      },
    };
  })() : null;

  const getTierData = () => {
    if (!stats) return [];
    return TIERS.map(tier => ({
      name: `${tier.emoji} ${tier.name}`,
      value: stats.tierDistribution[tier.name] || 0,
      color: tier.color,
    })).filter(d => d.value > 0);
  };

  const getCategoryAverages = () => {
    if (!stats || stats.complete === 0) return [];
    const successResults = results.filter(r => r.status === 'complete' && r.result);
    
    const categories = ['lyrics', 'artistHistory', 'sound', 'visuals'] as const;
    return categories.map(cat => {
      const avg = successResults.reduce((sum, r) => sum + r.result!.categories[cat].score, 0) / successResults.length;
      return {
        category: cat.charAt(0).toUpperCase() + cat.slice(1).replace(/([A-Z])/g, ' $1'),
        score: Math.round(avg),
      };
    });
  };

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="space-y-2">
          <h1 className="text-4xl font-bold">Playlist Analysis</h1>
          <p className="text-muted-foreground">Analyze entire playlists from Spotify or Apple Music</p>
        </div>

        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Playlist Import</AlertTitle>
          <AlertDescription>
            Import playlists from Spotify or Apple Music by pasting the playlist URL, or manually enter track lists.
            <br />
            <strong>Note:</strong> Playlist import requires API authentication. If import fails, use manual entry with format: "Song Title - Artist" or "Song Title by Artist" (one per line).
          </AlertDescription>
        </Alert>

        {/* Input Section */}
        <Card className="p-6 space-y-6">
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Playlist URL (Spotify or Apple Music)</Label>
              <Input
                placeholder="https://open.spotify.com/playlist/... or https://music.apple.com/..."
                value={playlistUrl}
                onChange={(e) => setPlaylistUrl(e.target.value)}
                disabled={manualTracks.length > 0}
                data-testid="input-playlist-url"
              />
            </div>

            <div className="text-center text-sm text-muted-foreground">OR</div>

            <div className="space-y-2">
              <Label>Manual Track List (one per line)</Label>
              <Textarea
                placeholder="Song Title - Artist&#10;Another Song by Another Artist&#10;..."
                value={manualTracks}
                onChange={(e) => setManualTracks(e.target.value)}
                disabled={playlistUrl.length > 0}
                rows={8}
                data-testid="textarea-manual-tracks"
              />
            </div>
          </div>

          <Button
            onClick={handleAnalyzePlaylist}
            disabled={isAnalyzing || (!playlistUrl.trim() && !manualTracks.trim())}
            className="w-full"
            data-testid="button-analyze-playlist"
          >
            <Play className="w-4 h-4 mr-2" />
            {isAnalyzing ? 'Analyzing Playlist...' : 'Analyze Playlist'}
          </Button>
        </Card>

        {/* Statistics */}
        {stats && (
          <>
            <Card className="p-6">
              <h2 className="text-xl font-semibold mb-4">Playlist Statistics</h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <div>
                  <div className="text-sm text-muted-foreground">Total Tracks</div>
                  <div className="text-2xl font-bold" data-testid="stat-total">{stats.total}</div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">Analyzed</div>
                  <div className="text-2xl font-bold text-green-500" data-testid="stat-complete">{stats.complete}</div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">Failed</div>
                  <div className="text-2xl font-bold text-red-500" data-testid="stat-failed">{stats.failed}</div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">Avg Score</div>
                  <div className="text-2xl font-bold font-mono" data-testid="stat-average">{stats.averageScore.toFixed(1)}</div>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                {/* Tier Distribution Pie Chart */}
                <div>
                  <h3 className="text-sm font-medium mb-3">Tier Distribution</h3>
                  <ResponsiveContainer width="100%" height={250}>
                    <PieChart>
                      <Pie
                        data={getTierData()}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        outerRadius={80}
                        label
                      >
                        {getTierData().map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                {/* Category Averages Bar Chart */}
                <div>
                  <h3 className="text-sm font-medium mb-3">Average Category Scores</h3>
                  <ResponsiveContainer width="100%" height={250}>
                    <BarChart data={getCategoryAverages()}>
                      <XAxis dataKey="category" />
                      <YAxis domain={[0, 100]} />
                      <Tooltip />
                      <Bar dataKey="score" fill="#8b5cf6" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </Card>

            {/* Flagged Content Summary */}
            {(stats.flaggedContent.tracksWithDevilRefs > 0 || stats.flaggedContent.tracksWithSexualContent > 0) && (
              <Card className="p-6 border-destructive">
                <h2 className="text-xl font-semibold mb-4 text-destructive">Flagged Content Summary</h2>
                <div className="grid md:grid-cols-2 gap-6">
                  {stats.flaggedContent.tracksWithDevilRefs > 0 && (
                    <div>
                      <div className="text-sm font-medium mb-2">Devil References</div>
                      <div className="space-y-1">
                        <div className="text-2xl font-bold text-red-500" data-testid="flagged-devil-tracks">
                          {stats.flaggedContent.tracksWithDevilRefs} tracks
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {stats.flaggedContent.totalDevilRefs} total references found
                        </div>
                      </div>
                    </div>
                  )}
                  {stats.flaggedContent.tracksWithSexualContent > 0 && (
                    <div>
                      <div className="text-sm font-medium mb-2">Sexual Content</div>
                      <div className="space-y-1">
                        <div className="text-2xl font-bold text-pink-500" data-testid="flagged-sexual-tracks">
                          {stats.flaggedContent.tracksWithSexualContent} tracks
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {stats.flaggedContent.totalSexualContent} flagged terms
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </Card>
            )}

            {/* Playlist Recommendations */}
            <Card className="p-6">
              <h2 className="text-xl font-semibold mb-4">Playlist Recommendations</h2>
              <div className="space-y-3">
                {stats.averageScore <= 20 && (
                  <Alert className="border-green-500 bg-green-500/10">
                    <Music2 className="h-4 w-4" />
                    <AlertTitle>Celestial Playlist</AlertTitle>
                    <AlertDescription>
                      This playlist has an excellent spiritual profile with an average score of {stats.averageScore.toFixed(1)}. 
                      The majority of tracks promote positive themes and uplifting content.
                    </AlertDescription>
                  </Alert>
                )}
                {stats.averageScore > 20 && stats.averageScore <= 40 && (
                  <Alert>
                    <Music2 className="h-4 w-4" />
                    <AlertTitle>Balanced Playlist</AlertTitle>
                    <AlertDescription>
                      This playlist has a neutral spiritual profile with an average score of {stats.averageScore.toFixed(1)}. 
                      Most tracks are spiritually neutral without strong positive or negative influences.
                    </AlertDescription>
                  </Alert>
                )}
                {stats.averageScore > 40 && stats.averageScore <= 60 && (
                  <Alert className="border-yellow-500 bg-yellow-500/10">
                    <AlertCircle className="h-4 w-4" />
                    <AlertTitle>Mixed Content</AlertTitle>
                    <AlertDescription>
                      This playlist contains some concerning content with an average score of {stats.averageScore.toFixed(1)}. 
                      Consider reviewing tracks with high scores and flagged content.
                    </AlertDescription>
                  </Alert>
                )}
                {stats.averageScore > 60 && (
                  <Alert className="border-red-500 bg-red-500/10">
                    <AlertCircle className="h-4 w-4" />
                    <AlertTitle>High-Risk Playlist</AlertTitle>
                    <AlertDescription>
                      This playlist has significant spiritual concerns with an average score of {stats.averageScore.toFixed(1)}. 
                      {stats.flaggedContent.tracksWithDevilRefs > 0 && ` ${stats.flaggedContent.tracksWithDevilRefs} tracks contain devil references.`}
                      {stats.flaggedContent.tracksWithSexualContent > 0 && ` ${stats.flaggedContent.tracksWithSexualContent} tracks contain sexual content.`}
                    </AlertDescription>
                  </Alert>
                )}
              </div>
            </Card>
          </>
        )}
      </div>
    </div>
  );
}
