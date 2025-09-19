import { 
  type User, 
  type InsertUser, 
  type Review, 
  type InsertReview,
  type Analysis,
  type InsertAnalysis 
} from "@shared/schema";
import { randomUUID } from "crypto";

// modify the interface with any CRUD methods
// you might need

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Reviews
  createReview(review: InsertReview): Promise<Review>;
  getReview(id: string): Promise<Review | undefined>;
  getAllReviews(): Promise<Review[]>;
  
  // Analyses
  createAnalysis(analysis: InsertAnalysis): Promise<Analysis>;
  getAnalysisByReviewId(reviewId: string): Promise<Analysis | undefined>;
  getAllAnalyses(): Promise<Analysis[]>;
  getAnalysesByDateRange(from: Date, to: Date): Promise<Analysis[]>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private reviews: Map<string, Review>;
  private analyses: Map<string, Analysis>;

  constructor() {
    this.users = new Map();
    this.reviews = new Map();
    this.analyses = new Map();
  }

  // Users
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  // Reviews
  async createReview(insertReview: InsertReview): Promise<Review> {
    const id = randomUUID();
    const review: Review = {
      ...insertReview,
      id,
      createdAt: new Date()
    };
    this.reviews.set(id, review);
    return review;
  }

  async getReview(id: string): Promise<Review | undefined> {
    return this.reviews.get(id);
  }

  async getAllReviews(): Promise<Review[]> {
    return Array.from(this.reviews.values());
  }

  // Analyses
  async createAnalysis(insertAnalysis: InsertAnalysis): Promise<Analysis> {
    const id = randomUUID();
    const analysis: Analysis = {
      id,
      reviewId: insertAnalysis.reviewId,
      sentiment: insertAnalysis.sentiment,
      confidence: insertAnalysis.confidence,
      topics: Array.isArray(insertAnalysis.topics) ? insertAnalysis.topics : [],
      entities: Array.isArray(insertAnalysis.entities) ? insertAnalysis.entities : [],
      sarcasm: typeof insertAnalysis.sarcasm === 'number' ? insertAnalysis.sarcasm : 0,
      createdAt: new Date()
    };
    this.analyses.set(id, analysis);
    return analysis;
  }

  async getAnalysisByReviewId(reviewId: string): Promise<Analysis | undefined> {
    return Array.from(this.analyses.values()).find(a => a.reviewId === reviewId);
  }

  async getAllAnalyses(): Promise<Analysis[]> {
    return Array.from(this.analyses.values());
  }

  async getAnalysesByDateRange(from: Date, to: Date): Promise<Analysis[]> {
    return Array.from(this.analyses.values()).filter(
      a => a.createdAt >= from && a.createdAt <= to
    );
  }
}

export const storage = new MemStorage();
