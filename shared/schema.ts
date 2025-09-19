import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, real, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const reviews = pgTable("reviews", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  text: text("text").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const analyses = pgTable("analyses", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  reviewId: varchar("review_id").references(() => reviews.id).notNull(),
  sentiment: varchar("sentiment", { length: 20 }).notNull(), // 'positive', 'negative', 'neutral'
  confidence: real("confidence").notNull(),
  topics: jsonb("topics").$type<string[]>().default(sql`'[]'::jsonb`).notNull(),
  entities: jsonb("entities").$type<{name: string, type: string, location?: string}[]>().default(sql`'[]'::jsonb`).notNull(),
  sarcasm: real("sarcasm_score").default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertReviewSchema = createInsertSchema(reviews).pick({
  text: true,
});

export const insertAnalysisSchema = createInsertSchema(analyses).pick({
  reviewId: true,
  sentiment: true,
  confidence: true,
  topics: true,
  entities: true,
  sarcasm: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type Review = typeof reviews.$inferSelect;
export type InsertReview = z.infer<typeof insertReviewSchema>;
export type Analysis = typeof analyses.$inferSelect;
export type InsertAnalysis = z.infer<typeof insertAnalysisSchema>;
