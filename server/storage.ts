import { 
  users, 
  savedAnalyses,
  type User, 
  type UpsertUser, 
  type SavedAnalysis,
  type InsertSavedAnalysis 
} from "@shared/schema";
import { db } from "./db";
import { eq, desc } from "drizzle-orm";

// Storage interface for all CRUD operations
export interface IStorage {
  // User operations (required for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Saved analyses operations
  getSavedAnalyses(userId: string): Promise<SavedAnalysis[]>;
  getSavedAnalysis(id: string): Promise<SavedAnalysis | undefined>;
  createSavedAnalysis(analysis: InsertSavedAnalysis): Promise<SavedAnalysis>;
  deleteSavedAnalysis(id: string): Promise<void>;
  updateAnalysisVisibility(id: string, isPublic: boolean): Promise<SavedAnalysis>;
}

export class DatabaseStorage implements IStorage {
  // User operations (required for Replit Auth)
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Saved analyses operations
  async getSavedAnalyses(userId: string): Promise<SavedAnalysis[]> {
    return await db
      .select()
      .from(savedAnalyses)
      .where(eq(savedAnalyses.userId, userId))
      .orderBy(desc(savedAnalyses.createdAt));
  }

  async getSavedAnalysis(id: string): Promise<SavedAnalysis | undefined> {
    const [analysis] = await db
      .select()
      .from(savedAnalyses)
      .where(eq(savedAnalyses.id, id));
    return analysis;
  }

  async createSavedAnalysis(analysis: InsertSavedAnalysis): Promise<SavedAnalysis> {
    const [savedAnalysis] = await db
      .insert(savedAnalyses)
      .values(analysis)
      .returning();
    return savedAnalysis;
  }

  async deleteSavedAnalysis(id: string): Promise<void> {
    await db.delete(savedAnalyses).where(eq(savedAnalyses.id, id));
  }

  async updateAnalysisVisibility(id: string, isPublic: boolean): Promise<SavedAnalysis> {
    const [updated] = await db
      .update(savedAnalyses)
      .set({ isPublic })
      .where(eq(savedAnalyses.id, id))
      .returning();
    return updated;
  }
}

export const storage = new DatabaseStorage();
