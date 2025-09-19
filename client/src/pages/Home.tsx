import { useState } from "react";
import Header from "@/components/Header";
import UploadInterface from "@/components/UploadInterface";
import Dashboard from "@/components/Dashboard";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useMutation } from "@tanstack/react-query";

interface AnalysisResult {
  reviewId: string;
  text: string;
  sentiment: "positive" | "negative" | "neutral";
  topics: string[];
  entities: {name: string, type: string, location?: string}[];
  confidence: number;
  sarcasm: number;
  createdAt: string;
}

export default function Home() {
  const [analysisResults, setAnalysisResults] = useState<AnalysisResult[]>([]);
  const [showDashboard, setShowDashboard] = useState(false);
  const { toast } = useToast();

  // Use React Query mutation for analysis
  const analysisMutation = useMutation({
    mutationFn: async (reviews: string[]) => {
      const response = await apiRequest("POST", "/api/analyze", { reviews });
      return await response.json();
    },
    onSuccess: (data) => {
      if (data.results && data.results.length > 0) {
        setAnalysisResults(data.results);
        setShowDashboard(true);
        
        // Invalidate dashboard queries to refresh data
        queryClient.invalidateQueries({ queryKey: ['/api/dashboard/stats'] });
        queryClient.invalidateQueries({ queryKey: ['/api/dashboard/issues'] });
        queryClient.invalidateQueries({ queryKey: ['/api/dashboard/recent'] });
        
        toast({
          title: "Анализ завершен",
          description: `Проанализировано ${data.results.length} отзывов`,
        });
      } else {
        toast({
          title: "Ошибка анализа",
          description: "Не удалось проанализировать отзывы",
          variant: "destructive",
        });
      }
    },
    onError: (error) => {
      console.error('Analysis failed:', error);
      toast({
        title: "Ошибка анализа",
        description: error instanceof Error ? error.message : "Произошла неизвестная ошибка",
        variant: "destructive",
      });
    }
  });

  const handleAnalyze = (reviews: string[]) => {
    analysisMutation.mutate(reviews);
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container mx-auto px-6 py-8">
        {!showDashboard ? (
          <div className="max-w-2xl mx-auto">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-semibold mb-2" data-testid="text-welcome-title">
                Добро пожаловать в анализатор отзывов CDEK
              </h2>
              <p className="text-muted-foreground">
                Загрузите отзывы клиентов для автоматического анализа тональности, 
                выявления проблем и трендов
              </p>
            </div>

            <UploadInterface onAnalyze={handleAnalyze} isAnalyzing={analysisMutation.isPending} />
          </div>
        ) : (
          <div>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-semibold">Результаты анализа</h2>
                <p className="text-muted-foreground">
                  Проанализировано отзывов: {analysisResults.length}
                </p>
              </div>
              <button
                onClick={() => setShowDashboard(false)}
                className="text-primary hover:underline"
                data-testid="button-back-to-upload"
              >
                ← Загрузить новые отзывы
              </button>
            </div>

            <Dashboard analysisResults={analysisResults} isLoading={analysisMutation.isPending} showDashboard={showDashboard} />
          </div>
        )}
      </main>
    </div>
  );
}