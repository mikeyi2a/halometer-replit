import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Card } from "@/components/ui/card";
import { ChevronDown, ChevronUp, Search } from "lucide-react";

interface SearchInterfaceProps {
  onAnalyze: (songTitle: string, artist: string, manualLyrics?: string) => void;
  isLoading: boolean;
}

export function SearchInterface({ onAnalyze, isLoading }: SearchInterfaceProps) {
  const [songTitle, setSongTitle] = useState("");
  const [artist, setArtist] = useState("");
  const [manualLyrics, setManualLyrics] = useState("");
  const [showManualLyrics, setShowManualLyrics] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (songTitle.trim() && artist.trim()) {
      onAnalyze(songTitle.trim(), artist.trim(), manualLyrics.trim() || undefined);
    }
  };

  return (
    <Card className="p-8 border-card-border" data-testid="card-search-interface">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="songTitle" className="text-base font-medium">
            Song Title
          </Label>
          <Input
            id="songTitle"
            type="text"
            placeholder="Enter song title..."
            value={songTitle}
            onChange={(e) => setSongTitle(e.target.value)}
            disabled={isLoading}
            required
            className="text-base"
            data-testid="input-song-title"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="artist" className="text-base font-medium">
            Artist
          </Label>
          <Input
            id="artist"
            type="text"
            placeholder="Enter artist name..."
            value={artist}
            onChange={(e) => setArtist(e.target.value)}
            disabled={isLoading}
            required
            className="text-base"
            data-testid="input-artist"
          />
        </div>

        <Collapsible open={showManualLyrics} onOpenChange={setShowManualLyrics}>
          <CollapsibleTrigger asChild>
            <Button
              type="button"
              variant="outline"
              className="w-full justify-between"
              disabled={isLoading}
              data-testid="button-toggle-manual-lyrics"
            >
              <span>Manual Lyrics Input (Optional)</span>
              {showManualLyrics ? (
                <ChevronUp className="h-4 w-4" />
              ) : (
                <ChevronDown className="h-4 w-4" />
              )}
            </Button>
          </CollapsibleTrigger>
          <CollapsibleContent className="mt-4 space-y-2">
            <Label htmlFor="manualLyrics" className="text-sm text-muted-foreground">
              Paste lyrics here to bypass API fetching
            </Label>
            <Textarea
              id="manualLyrics"
              placeholder="Paste song lyrics here..."
              value={manualLyrics}
              onChange={(e) => setManualLyrics(e.target.value)}
              disabled={isLoading}
              rows={8}
              className="text-sm font-mono resize-none"
              data-testid="textarea-manual-lyrics"
            />
          </CollapsibleContent>
        </Collapsible>

        <Button
          type="submit"
          size="lg"
          className="w-full text-base font-semibold"
          disabled={isLoading || !songTitle.trim() || !artist.trim()}
          data-testid="button-analyze-song"
        >
          <Search className="mr-2 h-5 w-5" />
          {isLoading ? "Analyzing..." : "Analyze Song"}
        </Button>
      </form>
    </Card>
  );
}
