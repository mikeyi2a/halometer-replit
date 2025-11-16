import { useState, useEffect } from "react";
import { SidebarProvider } from "@/components/ui/sidebar";
import { HaloMeterLogo } from "@/components/HaloMeterLogo";
import { SearchInterface } from "@/components/SearchInterface";
import { AnalysisResultSidebar } from "@/components/AnalysisResultSidebar";
import { DetailedAnalysisBreakdown } from "@/components/DetailedAnalysisBreakdown";
import { AnalysisHistory } from "@/components/AnalysisHistory";
import { PixelCanvas } from "@/components/PixelCanvas";
import { useAnalysisHistory } from "@/hooks/useAnalysisHistory";
import { useAuth } from "@/hooks/useAuth";
import { useSavedAnalyses } from "@/hooks/useSavedAnalyses";
import { AnalysisResult, TIERS, HistoryItem } from "@/types/analysis";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Brain, Menu, LogIn, LogOut, Save, User, ListMusic, Music, List } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Link, useLocation } from "wouter";

export default function Index() {
  const [isLoading, setIsLoading] = useState(false);
  const [currentAnalysis, setCurrentAnalysis] = useState<AnalysisResult | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const { history, addToHistory, clearHistory } = useAnalysisHistory();
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const { savedAnalyses, saveAnalysis, isSaving } = useSavedAnalyses(isAuthenticated);
  const { toast } = useToast();
  const [location] = useLocation();

  const handleAnalyze = async (songTitle: string, artist: string, manualLyrics?: string) => {
    setIsLoading(true);
    setCurrentAnalysis(null);

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ songTitle, artist, manualLyrics }),
      });

      if (!response.ok) {
        throw new Error("Analysis failed");
      }

      const result: AnalysisResult = await response.json();
      setCurrentAnalysis(result);
      addToHistory(result); // Add to localStorage for all users
      
      // Auto-save to database for authenticated users
      if (isAuthenticated) {
        saveAnalysis(result);
      }

      toast({
        title: "Analysis Complete",
        description: `${songTitle} by ${artist} has been analyzed.`,
      });
    } catch (error) {
      console.error("Analysis error:", error);
      toast({
        title: "Analysis Failed",
        description: "There was an error analyzing the song. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleReanalyze = (item: HistoryItem) => {
    handleAnalyze(item.songTitle, item.artist);
  };

  return (
    <SidebarProvider>
      <div className="min-h-screen bg-background text-foreground">
        <div
          className={`grid h-screen transition-all duration-300 ${
            sidebarOpen ? "grid-cols-app-expanded" : "grid-cols-app-collapsed"
          }`}
        >
          {/* Left Sidebar */}
          <aside className="border-r border-border bg-sidebar p-6 overflow-y-auto">
            <div className="space-y-8">
              <div className="flex items-center justify-between">
                <HaloMeterLogo size={sidebarOpen ? "md" : "lg"} />
                {sidebarOpen && (
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setSidebarOpen(false)}
                    data-testid="button-collapse-sidebar"
                  >
                    <Menu className="h-5 w-5" />
                  </Button>
                )}
              </div>

              {sidebarOpen && (
                <>
                  <div className="space-y-2">
                    <h2 className="text-2xl font-bold">HaloMeter</h2>
                    <p className="text-sm text-muted-foreground">
                      AI-Powered Spiritual Song Analysis
                    </p>
                  </div>

                  {/* User Profile Section */}
                  <Card className="p-4 border-card-border">
                    {authLoading ? (
                      <div className="flex items-center gap-2">
                        <div className="h-8 w-8 rounded-full bg-muted animate-pulse" />
                        <div className="flex-1 space-y-2">
                          <div className="h-3 bg-muted rounded animate-pulse" />
                          <div className="h-2 bg-muted rounded w-2/3 animate-pulse" />
                        </div>
                      </div>
                    ) : isAuthenticated && user ? (
                      <div className="space-y-3">
                        <div className="flex items-center gap-3">
                          <Avatar data-testid="avatar-user">
                            <AvatarImage src={user.profileImageUrl || undefined} />
                            <AvatarFallback>
                              <User className="h-4 w-4" />
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold truncate" data-testid="text-user-name">
                              {user.firstName || user.email || "User"}
                            </p>
                            <p className="text-xs text-muted-foreground truncate">
                              {savedAnalyses.length} saved
                            </p>
                          </div>
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          className="w-full"
                          onClick={() => window.location.href = "/api/logout"}
                          data-testid="button-logout"
                        >
                          <LogOut className="h-4 w-4 mr-2" />
                          Logout
                        </Button>
                      </div>
                    ) : (
                      <Button
                        className="w-full"
                        onClick={() => window.location.href = "/api/login"}
                        data-testid="button-login"
                      >
                        <LogIn className="h-4 w-4 mr-2" />
                        Login to Save Analyses
                      </Button>
                    )}
                  </Card>

                  {/* Navigation */}
                  <div className="space-y-2">
                    <Label className="text-xs text-muted-foreground uppercase tracking-wider">Navigation</Label>
                    <div className="flex flex-col gap-1">
                      <Link href="/">
                        <Button
                          variant={location === "/" ? "default" : "ghost"}
                          className="w-full justify-start"
                          data-testid="nav-single-analysis"
                        >
                          <Music className="h-4 w-4 mr-2" />
                          Single Analysis
                        </Button>
                      </Link>
                      <Link href="/batch">
                        <Button
                          variant={location === "/batch" ? "default" : "ghost"}
                          className="w-full justify-start"
                          data-testid="nav-batch-analysis"
                        >
                          <ListMusic className="h-4 w-4 mr-2" />
                          Batch Analysis
                        </Button>
                      </Link>
                      <Link href="/playlist">
                        <Button
                          variant={location === "/playlist" ? "default" : "ghost"}
                          className="w-full justify-start"
                          data-testid="nav-playlist-analysis"
                        >
                          <List className="h-4 w-4 mr-2" />
                          Playlist Analysis
                        </Button>
                      </Link>
                    </div>
                  </div>

                  <AnalysisHistory
                    history={isAuthenticated ? savedAnalyses.map(s => ({
                      songTitle: s.songTitle,
                      artist: s.artist,
                      score: s.overallScore,
                      tier: s.tierName,
                      emoji: s.tierEmoji,
                      timestamp: new Date(s.createdAt!).getTime(),
                    })) : history}
                    onReanalyze={handleReanalyze}
                    onClear={clearHistory}
                  />
                </>
              )}

              {!sidebarOpen && (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setSidebarOpen(true)}
                  className="w-full"
                  data-testid="button-expand-sidebar"
                >
                  <Menu className="h-5 w-5" />
                </Button>
              )}
            </div>
          </aside>

          {/* Main Content */}
          <main className="overflow-y-auto">
            <div className="max-w-4xl mx-auto p-8 space-y-8">
              <SearchInterface onAnalyze={handleAnalyze} isLoading={isLoading} />

              {isLoading && (
                <Card className="relative p-12 border-card-border overflow-hidden">
                  <PixelCanvas />
                  <div className="relative z-10 text-center space-y-4">
                    <Brain className="h-16 w-16 mx-auto text-primary animate-pulse" />
                    <div className="space-y-2">
                      <h3 className="text-xl font-semibold">AI Analysis in Progress...</h3>
                      <p className="text-sm text-muted-foreground">
                        Analyzing spiritual influence across multiple dimensions
                      </p>
                    </div>
                  </div>
                </Card>
              )}

              {!isLoading && !currentAnalysis && (
                <Card className="relative p-12 border-card-border overflow-hidden" data-testid="card-welcome">
                  <PixelCanvas className="opacity-30" />
                  <div className="relative z-10 space-y-8">
                    <div className="text-center space-y-4">
                      <h2 className="text-3xl font-bold">Welcome to HaloMeter</h2>
                      <p className="text-muted-foreground max-w-2xl mx-auto">
                        Analyze songs for spiritual influence using advanced AI. Our system
                        evaluates lyrics, artist history, sound, and visuals to provide
                        comprehensive spiritual analysis.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                      {TIERS.map((tier) => (
                        <div
                          key={tier.name}
                          className="text-center p-4 rounded-lg bg-card/50 border border-card-border"
                        >
                          <div className="text-3xl mb-2">{tier.emoji}</div>
                          <p className="text-xs font-semibold">{tier.name}</p>
                          <p className="text-xs text-muted-foreground font-mono">
                            {tier.range[0]}-{tier.range[1]}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </Card>
              )}

              {!isLoading && currentAnalysis && (
                <DetailedAnalysisBreakdown result={currentAnalysis} />
              )}
            </div>
          </main>

          {/* Right Sidebar */}
          <aside className="border-l border-border bg-sidebar p-6 overflow-y-auto">
            {currentAnalysis && <AnalysisResultSidebar result={currentAnalysis} />}
            {!currentAnalysis && (
              <Card className="p-6 border-card-border h-full flex items-center justify-center">
                <p className="text-sm text-muted-foreground text-center">
                  Analysis results will appear here
                </p>
              </Card>
            )}
          </aside>
        </div>
      </div>
    </SidebarProvider>
  );
}
