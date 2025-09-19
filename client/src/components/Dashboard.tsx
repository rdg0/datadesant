import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import StatCard from "./StatCard";
import TopIssuesCard from "./TopIssuesCard";
import FilterSidebar, { FilterOptions } from "./FilterSidebar";
import { MessageSquare, TrendingUp, ThumbsDown, AlertTriangle, BarChart3, MapPin } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useQuery } from "@tanstack/react-query";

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

interface DashboardStats {
  total: number;
  positive: number;
  negative: number;
  neutral: number;
  attention: number;
}

interface Issue {
  id: string;
  category: string;
  description: string;
  count: number;
  severity: "high" | "medium" | "low";
  trend: "up" | "down" | "stable";
}

interface DashboardProps {
  analysisResults: AnalysisResult[];
  isLoading: boolean;
  showDashboard: boolean;
}

export default function Dashboard({ analysisResults, isLoading, showDashboard }: DashboardProps) {
  const [filters, setFilters] = useState<FilterOptions>({
    dateRange: 'week',
    sentiment: [],
    categories: [],
    pvzLocation: '',
    severity: []
  });

  // Fetch dashboard stats from backend
  const { data: stats, error: statsError } = useQuery<DashboardStats>({
    queryKey: ['/api/dashboard/stats'],
    enabled: showDashboard && !isLoading,
    staleTime: 60000 // Cache for 1 minute
  });

  // Fetch top issues from backend
  const { data: issuesData, error: issuesError } = useQuery<{issues: Issue[]}>({
    queryKey: ['/api/dashboard/issues'],
    enabled: showDashboard && !isLoading,
    staleTime: 60000
  });

  // Fetch recent analyses from backend
  const { data: recentData, error: recentError } = useQuery<{analyses: AnalysisResult[]}>({
    queryKey: ['/api/dashboard/recent'],
    enabled: showDashboard && !isLoading,
    staleTime: 60000
  });

  // Fetch enhanced trends data
  const { data: trendsData } = useQuery<{trends: any[]}>({
    queryKey: ['/api/dashboard/trends'],
    enabled: showDashboard && !isLoading,
    staleTime: 120000 // Cache for 2 minutes
  });

  // Fetch issue clusters
  const { data: clustersData } = useQuery<{clusters: any[]}>({
    queryKey: ['/api/dashboard/clusters'],
    enabled: showDashboard && !isLoading,
    staleTime: 120000
  });

  // Fetch enhanced bottlenecks
  const { data: bottlenecksData } = useQuery<{bottlenecks: any[]}>({
    queryKey: ['/api/dashboard/bottlenecks'],
    enabled: showDashboard && !isLoading,
    staleTime: 120000
  });

  // Use either prop data or API data, with fallback to defaults
  const displayStats = stats || {
    total: analysisResults.length,
    positive: analysisResults.filter(r => r.sentiment === 'positive').length,
    negative: analysisResults.filter(r => r.sentiment === 'negative').length,
    neutral: analysisResults.filter(r => r.sentiment === 'neutral').length,
    attention: analysisResults.filter(r => r.confidence < 0.7).length
  };

  const displayIssues = issuesData?.issues || [];

  // Extract entities from analysis results for bottlenecks
  const extractBottlenecks = () => {
    const entityCounts = new Map<string, number>();
    
    const allAnalyses = recentData?.analyses || analysisResults;
    
    allAnalyses
      .filter(analysis => analysis.sentiment === 'negative')
      .forEach(analysis => {
        analysis.entities.forEach(entity => {
          const key = `${entity.name} (${entity.location || entity.type})`;
          entityCounts.set(key, (entityCounts.get(key) || 0) + 1);
        });
      });

    return Array.from(entityCounts.entries())
      .sort(([,a], [,b]) => b - a)
      .slice(0, 5)
      .map(([location, issues], index) => ({
        id: `bottleneck-${index}`,
        location,
        issues,
        type: location.includes('ПВЗ') ? 'pvz' : 'staff'
      }));
  };

  // Use either API data or extracted bottlenecks
  const bottlenecks = bottlenecksData?.bottlenecks || extractBottlenecks();

  const handleViewDetails = (id: string) => {
    console.log('Viewing details for:', id);
  };

  const handleFiltersChange = (newFilters: FilterOptions) => {
    setFilters(newFilters);
    console.log('Dashboard filters updated:', newFilters);
  };

  const handleResetFilters = () => {
    setFilters({
      dateRange: '',
      sentiment: [],
      categories: [],
      pvzLocation: '',
      severity: []
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Анализируем отзывы...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex gap-6">
      {/* Sidebar */}
      <div className="w-80 flex-shrink-0">
        <FilterSidebar
          filters={filters}
          onFiltersChange={handleFiltersChange}
          onReset={handleResetFilters}
        />
      </div>

      {/* Main Content */}
      <div className="flex-1 space-y-6">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Всего отзывов"
            value={displayStats.total.toLocaleString()}
            icon={MessageSquare}
            trend={{ value: 12, isPositive: true }}
          />
          <StatCard
            title="Положительные"
            value={displayStats.positive.toLocaleString()}
            icon={TrendingUp}
            variant="positive"
            trend={{ value: 8, isPositive: true }}
          />
          <StatCard
            title="Жалобы"
            value={displayStats.negative.toLocaleString()}
            icon={ThumbsDown}
            variant="negative"
            trend={{ value: 5, isPositive: false }}
          />
          <StatCard
            title="Требуют внимания"
            value={displayStats.attention.toLocaleString()}
            icon={AlertTriangle}
            variant="warning"
            trend={{ value: 3, isPositive: false }}
          />
        </div>

        {/* Tabs */}
        <Tabs defaultValue="issues" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="issues" data-testid="tab-issues">Проблемы</TabsTrigger>
            <TabsTrigger value="trends" data-testid="tab-trends">Тренды</TabsTrigger>
            <TabsTrigger value="bottlenecks" data-testid="tab-bottlenecks">Узкие места</TabsTrigger>
          </TabsList>

          <TabsContent value="issues" className="space-y-4">
            <TopIssuesCard issues={displayIssues} onViewDetails={handleViewDetails} />
          </TabsContent>

          <TabsContent value="trends" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5 text-primary" />
                  Анализ трендов
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {trendsData?.trends?.length ? (
                    trendsData.trends.slice(0, 8).map((trend, index) => (
                      <div key={`trend-${index}`} className="flex items-center justify-between p-3 border rounded">
                        <div>
                          <p className="font-medium">{trend.topic}</p>
                          <p className="text-sm text-muted-foreground flex items-center gap-2">
                            {trend.trend === 'up' && '↗'}
                            {trend.trend === 'down' && '↘'}
                            {trend.trend === 'emerging' && '📈'}
                            {trend.trend === 'declining' && '📉'}
                            {trend.trend === 'stable' && '➡'}
                            Интенсивность: {Math.round(trend.trendIntensity * 100)}%
                            | Прогноз: {Math.round(trend.prediction)} случаев
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-destructive">
                            {trend.dataPoints[trend.dataPoints.length - 1]?.count || 0} случаев
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Уверенность: {Math.round(trend.confidence * 100)}%
                          </p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8 text-muted-foreground">
                      <p>Недостаточно данных для анализа трендов</p>
                      <p className="text-sm">Добавьте больше отзывов для детального анализа</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Issue Clusters */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5 text-chart-2" />
                  Кластеры проблем
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {clustersData?.clusters?.length ? (
                    clustersData.clusters.slice(0, 5).map((cluster, index) => (
                      <div key={`cluster-${index}`} className="p-3 border rounded">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-medium">{cluster.mainTopic}</p>
                            <p className="text-sm text-muted-foreground">
                              Связанные темы: {cluster.relatedTopics.slice(0, 3).join(', ')}
                              {cluster.relatedTopics.length > 3 && `... +${cluster.relatedTopics.length - 3}`}
                            </p>
                          </div>
                          <div className="text-right">
                            <span className={`px-2 py-1 rounded text-xs font-medium ${
                              cluster.severity === 'high' ? 'bg-destructive/10 text-destructive' :
                              cluster.severity === 'medium' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200' :
                              'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                            }`}>
                              {cluster.frequency} случаев
                            </span>
                          </div>
                        </div>
                        {cluster.locations?.length > 0 && (
                          <div className="mt-2 text-xs text-muted-foreground">
                            Локации: {cluster.locations.slice(0, 3).join(', ')}
                          </div>
                        )}
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8 text-muted-foreground">
                      <p>Кластеры проблем не обнаружены</p>
                      <p className="text-sm">Требуется больше данных для кластеризации</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="bottlenecks" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="h-5 w-5 text-destructive" />
                  Узкие места
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {bottlenecks.length > 0 ? (
                    bottlenecks.map((bottleneck, index) => (
                      <div key={bottleneck.id || `bottleneck-${index}`} className="flex items-center justify-between p-3 border rounded">
                        <div className="flex items-center gap-3">
                          <div className={`w-2 h-2 rounded-full ${
                            bottleneck.type === 'location' || bottleneck.type === 'pvz' ? 'bg-primary' : 
                            bottleneck.type === 'staff' ? 'bg-chart-3' : 'bg-chart-4'
                          }`} />
                          <div>
                            <p className="font-medium">{bottleneck.entity || bottleneck.location}</p>
                            <p className="text-sm text-muted-foreground">
                              {bottleneck.type === 'location' || bottleneck.type === 'pvz' ? 'Пункт выдачи' : 
                               bottleneck.type === 'staff' ? 'Сотрудник' : 'Процесс'}
                              {bottleneck.trend && (
                                <span className={`ml-2 ${
                                  bottleneck.trend === 'worsening' ? 'text-destructive' :
                                  bottleneck.trend === 'improving' ? 'text-green-600' : 'text-muted-foreground'
                                }`}>
                                  {bottleneck.trend === 'worsening' ? '↗ Ухудшается' :
                                   bottleneck.trend === 'improving' ? '↘ Улучшается' : '➡ Стабильно'}
                                </span>
                              )}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-destructive" data-testid={`bottleneck-issues-${bottleneck.id || index}`}>
                            {bottleneck.issueCount || bottleneck.issues} проблем
                          </p>
                          {bottleneck.impactScore && (
                            <p className="text-xs text-muted-foreground">
                              Влияние: {Math.round(bottleneck.impactScore * 100)}%
                            </p>
                          )}
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8 text-muted-foreground">
                      <p>Недостаточно данных для выявления узких мест</p>
                      <p className="text-sm">Загрузите больше отзывов для анализа</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}