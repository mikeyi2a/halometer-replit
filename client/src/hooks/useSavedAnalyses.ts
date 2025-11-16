import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { SavedAnalysis } from "@shared/schema";
import type { AnalysisResult } from "@/types/analysis";

export function useSavedAnalyses(isAuthenticated: boolean) {
  const { data: savedAnalyses = [], isLoading } = useQuery<SavedAnalysis[]>({
    queryKey: ["/api/saved-analyses"],
    enabled: isAuthenticated,
  });

  const saveAnalysisMutation = useMutation({
    mutationFn: async (analysis: AnalysisResult) => {
      return await apiRequest("POST", "/api/saved-analyses", {
        songTitle: analysis.songTitle,
        artist: analysis.artist,
        overallScore: analysis.overallScore,
        tierName: analysis.tier.name,
        tierEmoji: analysis.tier.emoji,
        analysisData: analysis,
        isPublic: false,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/saved-analyses"] });
    },
  });

  const deleteAnalysisMutation = useMutation({
    mutationFn: async (id: string) => {
      return await apiRequest("DELETE", `/api/saved-analyses/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/saved-analyses"] });
    },
  });

  const toggleVisibilityMutation = useMutation({
    mutationFn: async ({ id, isPublic }: { id: string; isPublic: boolean }) => {
      return await apiRequest("PATCH", `/api/saved-analyses/${id}/visibility`, { isPublic });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/saved-analyses"] });
    },
  });

  return {
    savedAnalyses,
    isLoading,
    saveAnalysis: saveAnalysisMutation.mutate,
    isSaving: saveAnalysisMutation.isPending,
    deleteAnalysis: deleteAnalysisMutation.mutate,
    isDeleting: deleteAnalysisMutation.isPending,
    toggleVisibility: toggleVisibilityMutation.mutate,
    isTogglingVisibility: toggleVisibilityMutation.isPending,
  };
}
