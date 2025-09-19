import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { analyzeReview } from "./openai-service";
import { TrendsAnalysisService } from "./trends-service";
import { insertReviewSchema } from "@shared/schema";
import { z } from "zod";

// Request validation schema
const AnalyzeRequestSchema = z.object({
  reviews: z.array(z.string().min(1).max(5000)).min(1).max(50)
});

const trendsService = new TrendsAnalysisService();

export async function registerRoutes(app: Express): Promise<Server> {
  // Analysis endpoint
  app.post("/api/analyze", async (req, res) => {
    try {
      // Validate request with schema
      const validationResult = AnalyzeRequestSchema.safeParse(req.body);
      
      if (!validationResult.success) {
        return res.status(400).json({ 
          error: "Invalid request format", 
          details: validationResult.error.errors 
        });
      }

      const { reviews } = validationResult.data;
      const results = [];

      // Process reviews in parallel with controlled concurrency
      const processReview = async (reviewText: string) => {
        try {
          const trimmedText = reviewText.trim();
          
          // Create review in storage
          const review = await storage.createReview({ text: trimmedText });
          
          // Analyze with OpenAI
          const analysis = await analyzeReview(trimmedText);
          
          // Store analysis
          await storage.createAnalysis({
            reviewId: review.id,
            sentiment: analysis.sentiment,
            confidence: analysis.confidence,
            topics: analysis.topics,
            entities: analysis.entities,
            sarcasm: analysis.sarcasm_score
          });

          return {
            reviewId: review.id,
            text: review.text,
            sentiment: analysis.sentiment,
            confidence: analysis.confidence,
            topics: analysis.topics,
            entities: analysis.entities,
            sarcasm: analysis.sarcasm_score,
            createdAt: review.createdAt
          };
        } catch (error) {
          console.error(`Error processing review: "${reviewText.slice(0, 100)}..."`, error);
          return null;
        }
      };

      // Process all reviews in parallel
      const reviewPromises = reviews.map(processReview);
      const reviewResults = await Promise.allSettled(reviewPromises);

      // Collect successful results
      for (const result of reviewResults) {
        if (result.status === 'fulfilled' && result.value !== null) {
          results.push(result.value);
        }
      }

      res.json({ results });
    } catch (error) {
      console.error("Analysis error:", error);
      res.status(500).json({ error: "Analysis failed" });
    }
  });

  // Get dashboard stats
  app.get("/api/dashboard/stats", async (req, res) => {
    try {
      const analyses = await storage.getAllAnalyses();
      
      const stats = {
        total: analyses.length,
        positive: analyses.filter(a => a.sentiment === 'positive').length,
        negative: analyses.filter(a => a.sentiment === 'negative').length,
        neutral: analyses.filter(a => a.sentiment === 'neutral').length,
        attention: analyses.filter(a => a.confidence < 0.7).length
      };

      res.json(stats);
    } catch (error) {
      console.error("Stats error:", error);
      res.status(500).json({ error: "Failed to get stats" });
    }
  });

  // Get top issues with enhanced analysis
  app.get("/api/dashboard/issues", async (req, res) => {
    try {
      const analyses = await storage.getAllAnalyses();
      
      // Use trends service for advanced analysis
      const trendAnalyses = trendsService.analyzeTrends(analyses);
      
      // Convert to dashboard format
      const topIssues = trendAnalyses.slice(0, 10).map((trend, index) => ({
        id: `issue-${index}`,
        category: trend.topic,
        description: `Проблемы связанные с: ${trend.topic.toLowerCase()}`,
        count: trend.dataPoints[trend.dataPoints.length - 1].count,
        severity: trend.trendIntensity > 0.7 ? 'high' : trend.trendIntensity > 0.4 ? 'medium' : 'low',
        trend: trend.trend,
        trendIntensity: trend.trendIntensity,
        prediction: trend.prediction,
        confidence: trend.confidence
      }));

      res.json({ issues: topIssues });
    } catch (error) {
      console.error("Issues error:", error);
      res.status(500).json({ error: "Failed to get issues" });
    }
  });

  // Get recent analyses
  app.get("/api/dashboard/recent", async (req, res) => {
    try {
      const analyses = await storage.getAllAnalyses();
      const reviews = await storage.getAllReviews();
      
      const recentAnalyses = analyses
        .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
        .slice(0, 50)
        .map(analysis => {
          const review = reviews.find(r => r.id === analysis.reviewId);
          return {
            reviewId: analysis.reviewId,
            text: review?.text || '',
            sentiment: analysis.sentiment,
            confidence: analysis.confidence,
            topics: analysis.topics,
            entities: analysis.entities,
            sarcasm: analysis.sarcasm,
            createdAt: analysis.createdAt
          };
        });

      res.json({ analyses: recentAnalyses });
    } catch (error) {
      console.error("Recent analyses error:", error);
      res.status(500).json({ error: "Failed to get recent analyses" });
    }
  });

  // Advanced trends analysis endpoint
  app.get("/api/dashboard/trends", async (req, res) => {
    try {
      const analyses = await storage.getAllAnalyses();
      const trendAnalyses = trendsService.analyzeTrends(analyses);
      
      res.json({ trends: trendAnalyses.slice(0, 15) });
    } catch (error) {
      console.error("Trends analysis error:", error);
      res.status(500).json({ error: "Failed to get trends analysis" });
    }
  });

  // Issue clustering endpoint
  app.get("/api/dashboard/clusters", async (req, res) => {
    try {
      const analyses = await storage.getAllAnalyses();
      const clusters = trendsService.clusterIssues(analyses);
      
      res.json({ clusters });
    } catch (error) {
      console.error("Issue clustering error:", error);
      res.status(500).json({ error: "Failed to get issue clusters" });
    }
  });

  // Enhanced bottlenecks analysis endpoint
  app.get("/api/dashboard/bottlenecks", async (req, res) => {
    try {
      const analyses = await storage.getAllAnalyses();
      const bottlenecks = trendsService.analyzeBottlenecks(analyses);
      
      res.json({ bottlenecks });
    } catch (error) {
      console.error("Bottleneck analysis error:", error);
      res.status(500).json({ error: "Failed to get bottleneck analysis" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
