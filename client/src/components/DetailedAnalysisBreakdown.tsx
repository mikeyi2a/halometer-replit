import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AnalysisResult } from "@/types/analysis";
import { AlertTriangle, Heart } from "lucide-react";

interface DetailedAnalysisBreakdownProps {
  result: AnalysisResult;
}

export function DetailedAnalysisBreakdown({ result }: DetailedAnalysisBreakdownProps) {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold" data-testid="text-song-title">
          {result.songTitle}
        </h1>
        <p className="text-xl text-muted-foreground" data-testid="text-artist-name">
          by {result.artist}
        </p>
      </div>

      <div className="grid gap-6">
        {/* Lyrics Analysis */}
        <Card className="p-6 space-y-4 border-card-border" data-testid="card-category-lyrics">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-semibold">Lyrics Analysis</h3>
            <Badge variant="secondary" data-testid="badge-lyrics-weight">
              40% Weight
            </Badge>
          </div>

          {result.categories.lyrics.devilReferences && result.categories.lyrics.devilReferences.length > 0 && (
            <Alert className="border-red-500 bg-red-500/10" data-testid="alert-devil-references">
              <AlertTriangle className="h-4 w-4 text-red-500" />
              <AlertDescription className="space-y-2">
                <p className="font-semibold text-red-500">Devil References Detected</p>
                {result.categories.lyrics.devilReferences.map((ref, idx) => (
                  <div key={idx} className="space-y-1">
                    <p className="text-sm font-medium text-red-400">
                      Term: "{ref.term}"
                    </p>
                    <div className="space-y-1">
                      {ref.lines.map((line, lineIdx) => (
                        <p key={lineIdx} className="text-xs font-mono text-red-300">
                          "{line}"
                        </p>
                      ))}
                    </div>
                  </div>
                ))}
              </AlertDescription>
            </Alert>
          )}

          {result.categories.lyrics.sexualContent && result.categories.lyrics.sexualContent.terms.length > 0 && (
            <Alert className="border-pink-500 bg-pink-500/10" data-testid="alert-sexual-content">
              <Heart className="h-4 w-4 text-pink-500" />
              <AlertDescription className="space-y-2">
                <div className="flex items-center justify-between">
                  <p className="font-semibold text-pink-500">Sexual Content Detected</p>
                  <Badge variant="destructive" className="bg-pink-600" data-testid="badge-multiplier">
                    {result.categories.lyrics.sexualContent.multiplier}x Multiplier
                  </Badge>
                </div>
                <p className="text-sm text-pink-400">
                  Terms: {result.categories.lyrics.sexualContent.terms.join(", ")}
                </p>
                <div className="space-y-1">
                  {result.categories.lyrics.sexualContent.lines.slice(0, 3).map((line, idx) => (
                    <p key={idx} className="text-xs font-mono text-pink-300">
                      "{line}"
                    </p>
                  ))}
                </div>
              </AlertDescription>
            </Alert>
          )}

          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">
              Score: <span className="font-mono font-semibold text-foreground" data-testid="text-category-lyrics-score">{result.categories.lyrics.score}</span>
            </p>
            <p className="text-sm leading-relaxed" data-testid="text-lyrics-interpretation">
              {result.categories.lyrics.interpretation}
            </p>
            {result.categories.lyrics.keyPhrases && result.categories.lyrics.keyPhrases.length > 0 && (
              <div className="space-y-2 mt-4">
                <p className="text-sm font-semibold">Key Phrases:</p>
                <div className="flex flex-wrap gap-2">
                  {result.categories.lyrics.keyPhrases.map((phrase, idx) => (
                    <Badge key={idx} variant="outline" data-testid={`badge-phrase-${idx}`}>
                      {phrase}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </div>
        </Card>

        {/* Artist History */}
        <Card className="p-6 space-y-4 border-card-border" data-testid="card-category-artist">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-semibold">Artist History</h3>
            <Badge variant="secondary" data-testid="badge-artist-weight">
              25% Weight
            </Badge>
          </div>
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">
              Score: <span className="font-mono font-semibold text-foreground" data-testid="text-category-artist-score">{result.categories.artistHistory.score}</span>
            </p>
            <p className="text-sm leading-relaxed" data-testid="text-artist-interpretation">
              {result.categories.artistHistory.interpretation}
            </p>
            {result.categories.artistHistory.details && result.categories.artistHistory.details.length > 0 && (
              <ul className="space-y-1 mt-4 ml-4 list-disc">
                {result.categories.artistHistory.details.map((detail, idx) => (
                  <li key={idx} className="text-sm" data-testid={`text-artist-detail-${idx}`}>
                    {detail}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </Card>

        {/* Sound Analysis */}
        <Card className="p-6 space-y-4 border-card-border" data-testid="card-category-sound">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-semibold">Sound Analysis</h3>
            <Badge variant="secondary" data-testid="badge-sound-weight">
              20% Weight
            </Badge>
          </div>
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">
              Score: <span className="font-mono font-semibold text-foreground" data-testid="text-category-sound-score">{result.categories.sound.score}</span>
            </p>
            <p className="text-sm leading-relaxed" data-testid="text-sound-interpretation">
              {result.categories.sound.interpretation}
            </p>
            {result.categories.sound.details && result.categories.sound.details.length > 0 && (
              <ul className="space-y-1 mt-4 ml-4 list-disc">
                {result.categories.sound.details.map((detail, idx) => (
                  <li key={idx} className="text-sm" data-testid={`text-sound-detail-${idx}`}>
                    {detail}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </Card>

        {/* Visuals Analysis */}
        <Card className="p-6 space-y-4 border-card-border" data-testid="card-category-visuals">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-semibold">Visuals Analysis</h3>
            <Badge variant="secondary" data-testid="badge-visuals-weight">
              15% Weight
            </Badge>
          </div>
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">
              Score: <span className="font-mono font-semibold text-foreground" data-testid="text-category-visuals-score">{result.categories.visuals.score}</span>
            </p>
            <p className="text-sm leading-relaxed" data-testid="text-visuals-interpretation">
              {result.categories.visuals.interpretation}
            </p>
            {result.categories.visuals.details && result.categories.visuals.details.length > 0 && (
              <ul className="space-y-1 mt-4 ml-4 list-disc">
                {result.categories.visuals.details.map((detail, idx) => (
                  <li key={idx} className="text-sm" data-testid={`text-visuals-detail-${idx}`}>
                    {detail}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </Card>

        {/* Specific Concerns */}
        {result.specificConcerns && result.specificConcerns.length > 0 && (
          <Card className="p-6 space-y-4 border-card-border border-yellow-500/30" data-testid="card-specific-concerns">
            <h3 className="text-xl font-semibold text-yellow-500">Specific Concerns</h3>
            <ul className="space-y-2 ml-4 list-disc">
              {result.specificConcerns.map((concern, idx) => (
                <li key={idx} className="text-sm" data-testid={`text-concern-${idx}`}>
                  {concern}
                </li>
              ))}
            </ul>
          </Card>
        )}

        {/* Supporting Evidence */}
        {result.supportingEvidence && result.supportingEvidence.length > 0 && (
          <Card className="p-6 space-y-4 border-card-border" data-testid="card-supporting-evidence">
            <h3 className="text-xl font-semibold">Supporting Evidence</h3>
            <ul className="space-y-2 ml-4 list-disc">
              {result.supportingEvidence.map((evidence, idx) => (
                <li key={idx} className="text-sm" data-testid={`text-evidence-${idx}`}>
                  {evidence}
                </li>
              ))}
            </ul>
          </Card>
        )}
      </div>
    </div>
  );
}
