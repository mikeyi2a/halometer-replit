import { Card } from "@/components/ui/card";
import { AnalysisResult } from "@/types/analysis";
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Cell } from "recharts";

interface AnalysisResultSidebarProps {
  result: AnalysisResult;
}

export function AnalysisResultSidebar({ result }: AnalysisResultSidebarProps) {
  const chartData = [
    {
      name: "Lyrics",
      score: result.categories.lyrics.score,
      weight: "40%",
    },
    {
      name: "Artist",
      score: result.categories.artistHistory.score,
      weight: "25%",
    },
    {
      name: "Sound",
      score: result.categories.sound.score,
      weight: "20%",
    },
    {
      name: "Visuals",
      score: result.categories.visuals.score,
      weight: "15%",
    },
  ];

  const getBarColor = (score: number) => {
    if (score <= 20) return "#91F291";
    if (score <= 40) return "#C7C7C7";
    if (score <= 60) return "#FFD166";
    if (score <= 80) return "#FF6B6B";
    return "#B7094C";
  };

  return (
    <Card className="p-6 space-y-6 border-card-border h-fit sticky top-6" data-testid="card-analysis-sidebar">
      <div className="text-center space-y-4">
        <div className="text-6xl" data-testid="text-tier-emoji">
          {result.tier.emoji}
        </div>
        <div>
          <h3 className="text-lg font-semibold text-muted-foreground">
            {result.tier.name}
          </h3>
          <div
            className="text-4xl font-bold font-mono mt-2"
            style={{ color: result.tier.color }}
            data-testid="text-overall-score"
          >
            {Math.round(result.overallScore)}
          </div>
          <p className="text-sm text-muted-foreground">Overall Score</p>
        </div>
      </div>

      <div className="space-y-4">
        <h4 className="text-sm font-semibold text-muted-foreground">
          Category Breakdown
        </h4>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={chartData} layout="vertical" margin={{ left: -20 }}>
            <XAxis type="number" domain={[0, 100]} hide />
            <YAxis type="category" dataKey="name" width={60} tick={{ fontSize: 12 }} />
            <Bar dataKey="score" radius={[0, 10, 10, 0]} data-testid="chart-category-scores">
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={getBarColor(entry.score)} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>

        <div className="space-y-2">
          {chartData.map((cat) => (
            <div
              key={cat.name}
              className="flex justify-between items-center text-xs"
              data-testid={`text-category-${cat.name.toLowerCase()}`}
            >
              <span className="text-muted-foreground">
                {cat.name} ({cat.weight})
              </span>
              <span className="font-mono font-semibold">{cat.score}</span>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
}
