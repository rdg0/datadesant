import { Analysis } from "@shared/schema";

export interface TrendDataPoint {
  period: string;
  count: number;
  severity: number; // Average severity score 0-1
}

export interface TrendAnalysis {
  topic: string;
  trend: 'up' | 'down' | 'stable' | 'emerging' | 'declining';
  trendIntensity: number; // 0-1, higher = more intense trend
  dataPoints: TrendDataPoint[];
  prediction: number; // Predicted count for next period
  confidence: number; // Confidence in trend analysis 0-1
}

export interface IssueCluster {
  id: string;
  mainTopic: string;
  relatedTopics: string[];
  keywords: string[];
  severity: 'high' | 'medium' | 'low';
  frequency: number;
  locations?: string[];
  entities?: string[];
}

export interface BottleneckAnalysis {
  entity: string;
  type: 'location' | 'staff' | 'process';
  issueCount: number;
  severity: 'critical' | 'high' | 'medium' | 'low';
  mainIssues: string[];
  trend: 'worsening' | 'improving' | 'stable';
  impactScore: number; // 0-1, based on frequency and severity
}

export class TrendsAnalysisService {
  
  /**
   * Analyzes trends across multiple time windows for comprehensive trend detection
   */
  analyzeTrends(analyses: Analysis[]): TrendAnalysis[] {
    const now = new Date();
    const periods = [
      { days: 1, label: 'today' },
      { days: 3, label: '3days' },
      { days: 7, label: 'week' },
      { days: 14, label: '2weeks' },
      { days: 30, label: 'month' }
    ];

    // Group analyses by topic
    const topicGroups = new Map<string, Analysis[]>();
    const negativeAnalyses = analyses.filter(a => a.sentiment === 'negative');

    for (const analysis of negativeAnalyses) {
      for (const topic of analysis.topics) {
        if (!topicGroups.has(topic)) {
          topicGroups.set(topic, []);
        }
        topicGroups.get(topic)!.push(analysis);
      }
    }

    const trendAnalyses: TrendAnalysis[] = [];

    for (const [topic, topicAnalyses] of Array.from(topicGroups)) {
      const dataPoints: TrendDataPoint[] = [];

      // Calculate data points for each period
      for (const period of periods) {
        const cutoff = new Date(now.getTime() - period.days * 24 * 60 * 60 * 1000);
        const periodData = topicAnalyses.filter((a: Analysis) => a.createdAt >= cutoff);
        
        const avgSeverity = periodData.length > 0 
          ? periodData.reduce((sum: number, a: Analysis) => sum + (1 - a.confidence), 0) / periodData.length
          : 0;

        dataPoints.push({
          period: period.label,
          count: periodData.length,
          severity: avgSeverity
        });
      }

      // Calculate trend using linear regression on recent data points
      const recentPoints = dataPoints.slice(-3); // Last 3 periods
      const trend = this.calculateTrend(recentPoints);
      const trendIntensity = this.calculateTrendIntensity(recentPoints);
      const prediction = this.predictNextPeriod(recentPoints);
      const confidence = this.calculateTrendConfidence(dataPoints);

      trendAnalyses.push({
        topic,
        trend,
        trendIntensity,
        dataPoints,
        prediction,
        confidence
      });
    }

    return trendAnalyses.sort((a, b) => b.trendIntensity - a.trendIntensity);
  }

  /**
   * Clusters similar issues using topic co-occurrence and entity analysis
   */
  clusterIssues(analyses: Analysis[]): IssueCluster[] {
    const clusters: IssueCluster[] = [];
    const negativeAnalyses = analyses.filter(a => a.sentiment === 'negative');
    
    // Create topic co-occurrence matrix
    const coOccurrence = new Map<string, Map<string, number>>();
    const topicFrequency = new Map<string, number>();
    
    for (const analysis of negativeAnalyses) {
      const topics = analysis.topics;
      
      // Update frequency counts
      for (const topic of topics) {
        topicFrequency.set(topic, (topicFrequency.get(topic) || 0) + 1);
        
        if (!coOccurrence.has(topic)) {
          coOccurrence.set(topic, new Map());
        }
        
        // Track co-occurrences
        for (const otherTopic of topics) {
          if (topic !== otherTopic) {
            const topicMap = coOccurrence.get(topic)!;
            topicMap.set(otherTopic, (topicMap.get(otherTopic) || 0) + 1);
          }
        }
      }
    }

    // Create clusters based on co-occurrence strength
    const processedTopics = new Set<string>();
    
    for (const [mainTopic, frequency] of Array.from(topicFrequency.entries()).sort(([,a], [,b]) => b - a)) {
      if (processedTopics.has(mainTopic)) continue;
      
      const relatedTopics: string[] = [];
      const coOccurMap = coOccurrence.get(mainTopic) || new Map();
      
      // Find strongly related topics (>30% co-occurrence)
      for (const [relatedTopic, coCount] of Array.from(coOccurMap)) {
        if (coCount / frequency > 0.3 && !processedTopics.has(relatedTopic)) {
          relatedTopics.push(relatedTopic);
          processedTopics.add(relatedTopic);
        }
      }
      
      processedTopics.add(mainTopic);
      
      // Extract locations and entities for this cluster
      const clusterAnalyses = negativeAnalyses.filter(a => 
        a.topics.includes(mainTopic) || a.topics.some(t => relatedTopics.includes(t))
      );
      
      const locations = new Set<string>();
      const entities = new Set<string>();
      
      for (const analysis of clusterAnalyses) {
        for (const entity of analysis.entities) {
          if (entity.location) locations.add(entity.location);
          entities.add(entity.name);
        }
      }
      
      clusters.push({
        id: `cluster-${clusters.length}`,
        mainTopic,
        relatedTopics,
        keywords: [mainTopic, ...relatedTopics],
        severity: frequency > 50 ? 'high' : frequency > 20 ? 'medium' : 'low',
        frequency,
        locations: Array.from(locations).slice(0, 5),
        entities: Array.from(entities).slice(0, 10)
      });
    }

    return clusters.slice(0, 10); // Return top 10 clusters
  }

  /**
   * Analyzes bottlenecks by examining entity performance and issue correlation
   */
  analyzeBottlenecks(analyses: Analysis[]): BottleneckAnalysis[] {
    const bottlenecks: BottleneckAnalysis[] = [];
    const negativeAnalyses = analyses.filter(a => a.sentiment === 'negative');
    
    // Group by entities
    const entityIssues = new Map<string, {
      issues: string[];
      analyses: Analysis[];
      type: 'location' | 'staff' | 'process';
    }>();
    
    for (const analysis of negativeAnalyses) {
      for (const entity of analysis.entities) {
        const key = `${entity.name}${entity.location ? ` (${entity.location})` : ''}`;
        
        if (!entityIssues.has(key)) {
          entityIssues.set(key, {
            issues: [],
            analyses: [],
            type: this.classifyEntityType(entity)
          });
        }
        
        const entityData = entityIssues.get(key)!;
        entityData.analyses.push(analysis);
        entityData.issues.push(...analysis.topics);
      }
    }

    // Calculate bottleneck metrics for each entity
    for (const [entity, data] of Array.from(entityIssues)) {
      if (data.analyses.length < 3) continue; // Need minimum threshold
      
      const issueCount = data.analyses.length;
      const uniqueIssues = Array.from(new Set(data.issues));
      const avgSeverity = data.analyses.reduce((sum: number, a: Analysis) => sum + (1 - a.confidence), 0) / data.analyses.length;
      
      // Calculate trend (comparing recent vs older data)
      const now = new Date();
      const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      const recentCount = data.analyses.filter((a: Analysis) => a.createdAt >= weekAgo).length;
      const olderCount = data.analyses.filter((a: Analysis) => a.createdAt < weekAgo).length;
      
      let trend: 'worsening' | 'improving' | 'stable' = 'stable';
      if (recentCount > olderCount * 1.5) trend = 'worsening';
      else if (recentCount < olderCount * 0.5) trend = 'improving';
      
      // Impact score: frequency × severity × uniqueness factor
      const impactScore = Math.min(1, (issueCount / 100) * avgSeverity * (uniqueIssues.length / 10));
      
      bottlenecks.push({
        entity,
        type: data.type,
        issueCount,
        severity: impactScore > 0.8 ? 'critical' : impactScore > 0.6 ? 'high' : impactScore > 0.4 ? 'medium' : 'low',
        mainIssues: this.getTopIssues(data.issues, 3),
        trend,
        impactScore
      });
    }

    return bottlenecks
      .sort((a, b) => b.impactScore - a.impactScore)
      .slice(0, 15);
  }

  private calculateTrend(points: TrendDataPoint[]): 'up' | 'down' | 'stable' | 'emerging' | 'declining' {
    if (points.length < 2) return 'stable';
    
    const n = points.length;
    const xSum = points.reduce((sum, _, i) => sum + i, 0);
    const ySum = points.reduce((sum, p) => sum + p.count, 0);
    const xySum = points.reduce((sum, p, i) => sum + i * p.count, 0);
    const x2Sum = points.reduce((sum, _, i) => sum + i * i, 0);
    
    const slope = (n * xySum - xSum * ySum) / (n * x2Sum - xSum * xSum);
    
    // Special cases for emerging/declining patterns
    const firstHalf = points.slice(0, Math.floor(n/2));
    const secondHalf = points.slice(Math.floor(n/2));
    const firstAvg = firstHalf.reduce((sum, p) => sum + p.count, 0) / firstHalf.length;
    const secondAvg = secondHalf.reduce((sum, p) => sum + p.count, 0) / secondHalf.length;
    
    if (firstAvg <= 2 && secondAvg > firstAvg * 2) return 'emerging';
    if (firstAvg > 5 && secondAvg < firstAvg * 0.3) return 'declining';
    
    if (slope > 0.5) return 'up';
    if (slope < -0.5) return 'down';
    return 'stable';
  }

  private calculateTrendIntensity(points: TrendDataPoint[]): number {
    if (points.length < 2) return 0;
    
    const values = points.map(p => p.count);
    const max = Math.max(...values);
    const min = Math.min(...values);
    const range = max - min;
    const mean = values.reduce((sum, v) => sum + v, 0) / values.length;
    
    return mean > 0 ? Math.min(1, range / mean) : 0;
  }

  private predictNextPeriod(points: TrendDataPoint[]): number {
    if (points.length < 2) return 0;
    
    const recent = points[points.length - 1].count;
    const penultimate = points[points.length - 2].count;
    const trend = recent - penultimate;
    
    return Math.max(0, recent + trend);
  }

  private calculateTrendConfidence(points: TrendDataPoint[]): number {
    if (points.length < 3) return 0.5;
    
    const counts = points.map((p: TrendDataPoint) => p.count);
    const mean = counts.reduce((sum: number, c: number) => sum + c, 0) / counts.length;
    const variance = counts.reduce((sum: number, c: number) => sum + Math.pow(c - mean, 2), 0) / counts.length;
    const coefficient = mean > 0 ? Math.sqrt(variance) / mean : 1;
    
    return Math.max(0.1, Math.min(0.95, 1 - coefficient));
  }

  private classifyEntityType(entity: { name: string; type: string; location?: string }): 'location' | 'staff' | 'process' {
    const name = entity.name.toLowerCase();
    const type = entity.type.toLowerCase();
    
    if (name.includes('пвз') || name.includes('пункт') || type.includes('location') || entity.location) {
      return 'location';
    }
    if (name.includes('менеджер') || name.includes('курьер') || name.includes('сотрудник') || type.includes('person')) {
      return 'staff';
    }
    return 'process';
  }

  private getTopIssues(issues: string[], count: number): string[] {
    const frequency = new Map<string, number>();
    for (const issue of issues) {
      frequency.set(issue, (frequency.get(issue) || 0) + 1);
    }
    
    return Array.from(frequency.entries())
      .sort(([,a], [,b]) => b - a)
      .slice(0, count)
      .map(([issue]) => issue);
  }
}