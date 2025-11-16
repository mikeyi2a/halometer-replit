import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { HistoryItem } from "@/types/analysis";
import { RotateCcw, Trash2 } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

interface AnalysisHistoryProps {
  history: HistoryItem[];
  onReanalyze: (item: HistoryItem) => void;
  onClear: () => void;
}

export function AnalysisHistory({ history, onReanalyze, onClear }: AnalysisHistoryProps) {
  if (history.length === 0) {
    return (
      <Card className="p-6 border-card-border" data-testid="card-history-empty">
        <p className="text-sm text-muted-foreground text-center">
          No analysis history yet. Start by searching for a song!
        </p>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between px-2">
        <h3 className="text-sm font-semibold text-muted-foreground">
          Recent Analyses
        </h3>
        <Button
          variant="ghost"
          size="sm"
          onClick={onClear}
          className="h-8 text-xs"
          data-testid="button-clear-history"
        >
          <Trash2 className="h-3 w-3 mr-1" />
          Clear
        </Button>
      </div>

      <div className="space-y-3">
        {history.map((item) => (
          <Card
            key={item.id}
            className="p-4 border-card-border hover-elevate transition-all cursor-pointer group"
            onClick={() => onReanalyze(item)}
            data-testid={`card-history-${item.id}`}
          >
            <div className="flex items-start gap-3">
              <div className="text-2xl flex-shrink-0" data-testid={`emoji-history-${item.id}`}>
                {item.tier.emoji}
              </div>
              <div className="flex-1 min-w-0 space-y-1">
                <p className="text-sm font-semibold truncate" data-testid={`text-history-title-${item.id}`}>
                  {item.songTitle}
                </p>
                <p className="text-xs text-muted-foreground truncate" data-testid={`text-history-artist-${item.id}`}>
                  {item.artist}
                </p>
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="text-xs font-mono font-semibold"
                    style={{ color: item.tier.color }}
                    data-testid={`text-history-score-${item.id}`}
                  >
                    {Math.round(item.overallScore)}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {formatDistanceToNow(item.timestamp, { addSuffix: true })}
                  </span>
                </div>
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
                onClick={(e) => {
                  e.stopPropagation();
                  onReanalyze(item);
                }}
                data-testid={`button-reanalyze-${item.id}`}
              >
                <RotateCcw className="h-4 w-4" />
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
