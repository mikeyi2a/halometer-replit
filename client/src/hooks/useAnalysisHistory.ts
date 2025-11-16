import { useState, useEffect } from "react";
import { HistoryItem, AnalysisResult } from "@/types/analysis";

const HISTORY_KEY = "halometer-history";
const MAX_HISTORY = 10;

export function useAnalysisHistory() {
  const [history, setHistory] = useState<HistoryItem[]>([]);

  useEffect(() => {
    const stored = localStorage.getItem(HISTORY_KEY);
    if (stored) {
      try {
        setHistory(JSON.parse(stored));
      } catch (error) {
        console.error("Failed to parse history:", error);
        localStorage.removeItem(HISTORY_KEY);
      }
    }
  }, []);

  const addToHistory = (result: AnalysisResult) => {
    const historyItem: HistoryItem = {
      id: `${result.songTitle}-${result.artist}-${result.timestamp}`,
      songTitle: result.songTitle,
      artist: result.artist,
      overallScore: result.overallScore,
      tier: result.tier,
      timestamp: result.timestamp,
    };

    setHistory((prev) => {
      const newHistory = [historyItem, ...prev.filter(item => item.id !== historyItem.id)].slice(0, MAX_HISTORY);
      localStorage.setItem(HISTORY_KEY, JSON.stringify(newHistory));
      return newHistory;
    });
  };

  const clearHistory = () => {
    setHistory([]);
    localStorage.removeItem(HISTORY_KEY);
  };

  return { history, addToHistory, clearHistory };
}
