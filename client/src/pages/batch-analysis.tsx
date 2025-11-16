import { useState, useRef } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { BatchSongInput, BatchAnalysisResult, TIERS, getTierFromScore } from "@/types/analysis";
import { Upload, Plus, Trash2, Download, Play, ArrowUpDown } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function BatchAnalysis() {
  const [songs, setSongs] = useState<BatchSongInput[]>([]);
  const [results, setResults] = useState<BatchAnalysisResult[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [progress, setProgress] = useState({ current: 0, total: 0 });
  const [sortBy, setSortBy] = useState<'score' | 'artist' | 'title'>('score');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [filterTier, setFilterTier] = useState<string>('all');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const text = e.target?.result as string;
        let lines = text.split('\n').filter(line => line.trim());
        
        // Detect and skip header row if present (contains "songTitle" or "artist")
        const firstLine = lines[0].toLowerCase();
        if (firstLine.includes('songtitle') || firstLine.includes('artist') || firstLine.includes('song') && firstLine.includes('title')) {
          lines = lines.slice(1);
        }
        
        // Parse CSV (expecting: songTitle,artist)
        const parsed: BatchSongInput[] = lines.map((line, index) => {
          const [songTitle, artist] = line.split(',').map(s => s.trim());
          if (!songTitle || !artist) {
            throw new Error(`Invalid format at line ${index + 1}`);
          }
          return { songTitle, artist };
        });

        setSongs(parsed);
        toast({
          title: "CSV Loaded",
          description: `Successfully loaded ${parsed.length} songs`,
        });
      } catch (error) {
        toast({
          title: "CSV Parse Error",
          description: error instanceof Error ? error.message : "Invalid CSV format. Expected: songTitle,artist",
          variant: "destructive",
        });
      }
    };
    reader.readAsText(file);
  };

  const addManualSong = () => {
    setSongs([...songs, { songTitle: '', artist: '' }]);
  };

  const updateSong = (index: number, field: keyof BatchSongInput, value: string) => {
    const updated = [...songs];
    updated[index] = { ...updated[index], [field]: value };
    setSongs(updated);
  };

  const removeSong = (index: number) => {
    setSongs(songs.filter((_, i) => i !== index));
  };

  const handleBatchAnalyze = async () => {
    const validSongs = songs.filter(s => s.songTitle.trim() && s.artist.trim());
    
    if (validSongs.length === 0) {
      toast({
        title: "No Valid Songs",
        description: "Please add at least one song with title and artist",
        variant: "destructive",
      });
      return;
    }

    setIsAnalyzing(true);
    setProgress({ current: 0, total: validSongs.length });

    try {
      const response = await fetch('/api/batch-analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ songs: validSongs }),
      });

      if (!response.ok) {
        throw new Error('Batch analysis failed');
      }

      const data = await response.json();
      setResults(data.results);
      
      const successCount = data.results.filter((r: BatchAnalysisResult) => r.status === 'complete').length;
      toast({
        title: "Batch Analysis Complete",
        description: `Analyzed ${successCount} of ${validSongs.length} songs successfully`,
      });
    } catch (error) {
      toast({
        title: "Batch Analysis Failed",
        description: error instanceof Error ? error.message : "Unknown error",
        variant: "destructive",
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const exportResults = (format: 'csv' | 'json') => {
    if (results.length === 0) return;

    const successResults = results.filter(r => r.status === 'complete' && r.result);

    if (format === 'csv') {
      const headers = 'Song Title,Artist,Overall Score,Tier,Lyrics Score,Artist History Score,Sound Score,Visuals Score\n';
      const rows = successResults.map(r => {
        const res = r.result!;
        return `"${res.songTitle}","${res.artist}",${res.overallScore},"${res.tier.name}",${res.categories.lyrics.score},${res.categories.artistHistory.score},${res.categories.sound.score},${res.categories.visuals.score}`;
      }).join('\n');
      
      const blob = new Blob([headers + rows], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `halometer-batch-${Date.now()}.csv`;
      a.click();
    } else {
      const blob = new Blob([JSON.stringify(successResults, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `halometer-batch-${Date.now()}.json`;
      a.click();
    }

    toast({
      title: "Export Complete",
      description: `Exported ${successResults.length} results as ${format.toUpperCase()}`,
    });
  };

  const getSortedAndFilteredResults = () => {
    let filtered = results;

    // Filter by tier (only for successful analyses)
    if (filterTier !== 'all') {
      filtered = filtered.filter(r => 
        r.status === 'failed' || r.result?.tier.name === filterTier
      );
    }

    return filtered.sort((a, b) => {
      // Failed analyses always go to the bottom
      if (a.status === 'failed' && b.status === 'complete') return 1;
      if (a.status === 'complete' && b.status === 'failed') return -1;
      
      // Both failed - sort by input song title
      if (a.status === 'failed' && b.status === 'failed') {
        return a.input.songTitle.localeCompare(b.input.songTitle);
      }

      // Both complete - sort by selected criteria
      if (!a.result || !b.result) return 0;

      let compareValue = 0;
      if (sortBy === 'score') {
        compareValue = a.result.overallScore - b.result.overallScore;
      } else if (sortBy === 'artist') {
        compareValue = a.result.artist.localeCompare(b.result.artist);
      } else {
        compareValue = a.result.songTitle.localeCompare(b.result.songTitle);
      }

      return sortOrder === 'asc' ? compareValue : -compareValue;
    });
  };

  const stats = results.length > 0 ? (() => {
    const successResults = results.filter(r => r.status === 'complete' && r.result);
    const totalScore = successResults.reduce((sum, r) => sum + r.result!.overallScore, 0);
    const averageScore = successResults.length > 0 ? totalScore / successResults.length : 0;

    return {
      total: results.length,
      complete: results.filter(r => r.status === 'complete').length,
      failed: results.filter(r => r.status === 'failed').length,
      averageScore,
      tierDistribution: results.reduce((acc, r) => {
        if (r.result) {
          acc[r.result.tier.name] = (acc[r.result.tier.name] || 0) + 1;
        }
        return acc;
      }, {} as { [key: string]: number }),
    };
  })() : null;

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="space-y-2">
          <h1 className="text-4xl font-bold">Batch Song Analysis</h1>
          <p className="text-muted-foreground">Analyze multiple songs at once with CSV upload or manual entry</p>
        </div>

        {/* Input Section */}
        <Card className="p-6 space-y-6">
          <div className="space-y-4">
            <h2 className="text-xl font-semibold">Add Songs</h2>
            
            <div className="flex gap-4">
              <div className="flex-1">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".csv"
                  onChange={handleFileUpload}
                  className="hidden"
                  data-testid="input-csv-file"
                />
                <Button
                  variant="outline"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full"
                  data-testid="button-upload-csv"
                >
                  <Upload className="w-4 h-4 mr-2" />
                  Upload CSV (songTitle,artist)
                </Button>
              </div>
              
              <Button
                variant="outline"
                onClick={addManualSong}
                data-testid="button-add-manual-song"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Manually
              </Button>
            </div>
          </div>

          {songs.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="text-sm font-medium">{songs.length} Song{songs.length !== 1 ? 's' : ''} Added</Label>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSongs([])}
                  data-testid="button-clear-all"
                >
                  Clear All
                </Button>
              </div>
              
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {songs.map((song, index) => (
                  <div key={index} className="flex gap-2">
                    <Input
                      placeholder="Song Title"
                      value={song.songTitle}
                      onChange={(e) => updateSong(index, 'songTitle', e.target.value)}
                      data-testid={`input-song-title-${index}`}
                    />
                    <Input
                      placeholder="Artist"
                      value={song.artist}
                      onChange={(e) => updateSong(index, 'artist', e.target.value)}
                      data-testid={`input-artist-${index}`}
                    />
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => removeSong(index)}
                      data-testid={`button-remove-song-${index}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <Button
            onClick={handleBatchAnalyze}
            disabled={isAnalyzing || songs.length === 0}
            className="w-full"
            data-testid="button-analyze-batch"
          >
            <Play className="w-4 h-4 mr-2" />
            {isAnalyzing ? `Analyzing... (${progress.current}/${progress.total})` : 'Analyze Batch'}
          </Button>
        </Card>

        {/* Statistics */}
        {stats && (
          <Card className="p-6">
            <h2 className="text-xl font-semibold mb-4">Statistics</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <div className="text-sm text-muted-foreground">Total</div>
                <div className="text-2xl font-bold" data-testid="stat-total">{stats.total}</div>
              </div>
              <div>
                <div className="text-sm text-muted-foreground">Complete</div>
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

            <div className="mt-6">
              <div className="text-sm font-medium mb-2">Tier Distribution</div>
              <div className="flex flex-wrap gap-2">
                {TIERS.map(tier => (
                  <Badge
                    key={tier.name}
                    variant="outline"
                    className="text-sm"
                    data-testid={`tier-badge-${tier.name}`}
                  >
                    {tier.emoji} {tier.name}: {stats.tierDistribution[tier.name] || 0}
                  </Badge>
                ))}
              </div>
            </div>
          </Card>
        )}

        {/* Results Table */}
        {results.length > 0 && (
          <Card className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold">Results</h2>
              <div className="flex gap-2">
                <Select value={filterTier} onValueChange={setFilterTier}>
                  <SelectTrigger className="w-48" data-testid="select-filter-tier">
                    <SelectValue placeholder="Filter by tier" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Tiers</SelectItem>
                    {TIERS.map(tier => (
                      <SelectItem key={tier.name} value={tier.name}>
                        {tier.emoji} {tier.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select value={sortBy} onValueChange={(v) => setSortBy(v as any)}>
                  <SelectTrigger className="w-40" data-testid="select-sort-by">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="score">Sort by Score</SelectItem>
                    <SelectItem value="artist">Sort by Artist</SelectItem>
                    <SelectItem value="title">Sort by Title</SelectItem>
                  </SelectContent>
                </Select>

                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
                  data-testid="button-toggle-sort"
                >
                  <ArrowUpDown className="w-4 h-4" />
                </Button>

                <Button
                  variant="outline"
                  onClick={() => exportResults('csv')}
                  data-testid="button-export-csv"
                >
                  <Download className="w-4 h-4 mr-2" />
                  CSV
                </Button>

                <Button
                  variant="outline"
                  onClick={() => exportResults('json')}
                  data-testid="button-export-json"
                >
                  <Download className="w-4 h-4 mr-2" />
                  JSON
                </Button>
              </div>
            </div>

            <div className="border rounded-lg overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Song</TableHead>
                    <TableHead>Artist</TableHead>
                    <TableHead className="text-center">Status</TableHead>
                    <TableHead className="text-center">Score</TableHead>
                    <TableHead className="text-center">Tier</TableHead>
                    <TableHead className="text-center">Lyrics</TableHead>
                    <TableHead className="text-center">Artist History</TableHead>
                    <TableHead className="text-center">Sound</TableHead>
                    <TableHead className="text-center">Visuals</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {getSortedAndFilteredResults().map((result) => {
                    if (result.status === 'failed') {
                      return (
                        <TableRow key={result.id} data-testid={`row-result-${result.id}`} className="bg-destructive/5">
                          <TableCell className="font-medium">{result.input.songTitle}</TableCell>
                          <TableCell>{result.input.artist}</TableCell>
                          <TableCell className="text-center">
                            <Badge variant="destructive" data-testid={`status-${result.id}`}>Failed</Badge>
                          </TableCell>
                          <TableCell colSpan={6} className="text-sm text-destructive" data-testid={`error-${result.id}`}>
                            {result.error || 'Unknown error'}
                          </TableCell>
                        </TableRow>
                      );
                    }

                    const res = result.result!;
                    return (
                      <TableRow key={result.id} data-testid={`row-result-${result.id}`}>
                        <TableCell className="font-medium">{res.songTitle}</TableCell>
                        <TableCell>{res.artist}</TableCell>
                        <TableCell className="text-center">
                          <Badge variant="outline" className="text-green-500 border-green-500" data-testid={`status-${result.id}`}>Complete</Badge>
                        </TableCell>
                        <TableCell className="text-center">
                          <Badge
                            variant="outline"
                            style={{ borderColor: res.tier.color, color: res.tier.color }}
                            className="font-mono"
                            data-testid={`score-${result.id}`}
                          >
                            {res.overallScore}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-center">
                          <span className="text-2xl" data-testid={`tier-${result.id}`}>{res.tier.emoji}</span>
                        </TableCell>
                        <TableCell className="text-center text-sm">{res.categories.lyrics.score}</TableCell>
                        <TableCell className="text-center text-sm">{res.categories.artistHistory.score}</TableCell>
                        <TableCell className="text-center text-sm">{res.categories.sound.score}</TableCell>
                        <TableCell className="text-center text-sm">{res.categories.visuals.score}</TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
