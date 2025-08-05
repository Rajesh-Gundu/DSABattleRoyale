import {
  users,
  problems,
  matches,
  submissions,
  chatMessages,
  matchmakingQueue,
  type User,
  type UpsertUser,
  type Problem,
  type Match,
  type Submission,
  type ChatMessage,
  type MatchmakingQueue,
  type InsertProblem,
  type InsertMatch,
  type InsertSubmission,
  type InsertChatMessage,
  type InsertMatchmakingQueue,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, sql, lt, gt } from "drizzle-orm";

export interface IStorage {
  // User operations (required for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Problem operations
  getAllProblems(): Promise<Problem[]>;
  getProblemsByDifficulty(difficulty: string): Promise<Problem[]>;
  getProblem(id: string): Promise<Problem | undefined>;
  createProblem(problem: InsertProblem): Promise<Problem>;
  
  // Match operations
  createMatch(match: InsertMatch): Promise<Match>;
  getMatch(id: string): Promise<Match | undefined>;
  updateMatch(id: string, updates: Partial<Match>): Promise<Match>;
  getActiveMatches(): Promise<Match[]>;
  getUserMatches(userId: string): Promise<Match[]>;
  getMatchWithPlayers(matchId: string): Promise<any>;
  
  // Submission operations
  createSubmission(submission: InsertSubmission): Promise<Submission>;
  getMatchSubmissions(matchId: string): Promise<Submission[]>;
  
  // Chat operations
  createChatMessage(message: InsertChatMessage): Promise<ChatMessage>;
  getMatchChatMessages(matchId: string): Promise<ChatMessage[]>;
  
  // Matchmaking operations
  addToQueue(queueEntry: InsertMatchmakingQueue): Promise<MatchmakingQueue>;
  removeFromQueue(userId: string): Promise<void>;
  findMatchInQueue(userId: string, difficulty: string, elo: number): Promise<MatchmakingQueue | undefined>;
  
  // Leaderboard operations
  getLeaderboard(limit?: number): Promise<User[]>;
  updateUserStats(userId: string, eloChange: number, won: boolean, damageDealt: number): Promise<User>;
}

export class DatabaseStorage implements IStorage {
  // User operations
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
  
  // Problem operations
  async getAllProblems(): Promise<Problem[]> {
    return await db.select().from(problems).orderBy(problems.createdAt);
  }
  
  async getProblemsByDifficulty(difficulty: string): Promise<Problem[]> {
    return await db.select().from(problems).where(eq(problems.difficulty, difficulty));
  }
  
  async getProblem(id: string): Promise<Problem | undefined> {
    const [problem] = await db.select().from(problems).where(eq(problems.id, id));
    return problem;
  }
  
  async createProblem(problem: InsertProblem): Promise<Problem> {
    const [newProblem] = await db.insert(problems).values(problem).returning();
    return newProblem;
  }
  
  // Match operations
  async createMatch(match: InsertMatch): Promise<Match> {
    const [newMatch] = await db.insert(matches).values(match).returning();
    return newMatch;
  }
  
  async getMatch(id: string): Promise<Match | undefined> {
    const [match] = await db.select().from(matches).where(eq(matches.id, id));
    return match;
  }
  
  async updateMatch(id: string, updates: Partial<Match>): Promise<Match> {
    const [updatedMatch] = await db
      .update(matches)
      .set(updates)
      .where(eq(matches.id, id))
      .returning();
    return updatedMatch;
  }
  
  async getActiveMatches(): Promise<Match[]> {
    return await db.select().from(matches).where(eq(matches.status, 'active'));
  }
  
  async getUserMatches(userId: string): Promise<Match[]> {
    return await db
      .select()
      .from(matches)
      .where(
        and(
          sql`${matches.player1Id} = ${userId} OR ${matches.player2Id} = ${userId}`,
          eq(matches.status, 'finished')
        )
      )
      .orderBy(desc(matches.endedAt));
  }

  async getMatchWithPlayers(matchId: string): Promise<any> {
    const match = await this.getMatch(matchId);
    if (!match) return null;

    const [player1, player2] = await Promise.all([
      this.getUser(match.player1Id),
      this.getUser(match.player2Id),
    ]);

    return {
      ...match,
      player1: {
        id: player1?.id,
        username: player1?.username || player1?.email || 'Player 1',
        health: match.player1Health,
        elo: player1?.elo || 1200,
      },
      player2: {
        id: player2?.id,
        username: player2?.username || player2?.email || 'Player 2',
        health: match.player2Health,
        elo: player2?.elo || 1200,
      },
    };
  }
  
  // Submission operations
  async createSubmission(submission: InsertSubmission): Promise<Submission> {
    const [newSubmission] = await db.insert(submissions).values(submission).returning();
    return newSubmission;
  }
  
  async getMatchSubmissions(matchId: string): Promise<Submission[]> {
    return await db
      .select()
      .from(submissions)
      .where(eq(submissions.matchId, matchId))
      .orderBy(submissions.submittedAt);
  }
  
  // Chat operations
  async createChatMessage(message: InsertChatMessage): Promise<ChatMessage> {
    const [newMessage] = await db.insert(chatMessages).values(message).returning();
    return newMessage;
  }
  
  async getMatchChatMessages(matchId: string): Promise<ChatMessage[]> {
    return await db
      .select()
      .from(chatMessages)
      .where(eq(chatMessages.matchId, matchId))
      .orderBy(chatMessages.createdAt);
  }
  
  // Matchmaking operations
  async addToQueue(queueEntry: InsertMatchmakingQueue): Promise<MatchmakingQueue> {
    const [entry] = await db.insert(matchmakingQueue).values(queueEntry).returning();
    return entry;
  }
  
  async removeFromQueue(userId: string): Promise<void> {
    await db.delete(matchmakingQueue).where(eq(matchmakingQueue.userId, userId));
  }
  
  async findMatchInQueue(userId: string, difficulty: string, elo: number): Promise<MatchmakingQueue | undefined> {
    // First try to find exact matches for faster pairing
    let [match] = await db
      .select()
      .from(matchmakingQueue)
      .where(
        and(
          sql`${matchmakingQueue.userId} != ${userId}`,
          eq(matchmakingQueue.difficulty, difficulty)
        )
      )
      .orderBy(matchmakingQueue.joinedAt)
      .limit(1);
    
    // If no match found with relaxed ELO, return undefined
    return match;
  }
  
  async getQueueStatus(): Promise<any> {
    const queueEntries = await db.select().from(matchmakingQueue);
    const summary = queueEntries.reduce((acc, entry) => {
      acc[entry.difficulty] = (acc[entry.difficulty] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    
    return {
      total: queueEntries.length,
      byDifficulty: summary,
      entries: queueEntries
    };
  }

  async isUserInQueue(userId: string): Promise<boolean> {
    const [entry] = await db
      .select()
      .from(matchmakingQueue)
      .where(eq(matchmakingQueue.userId, userId))
      .limit(1);
    return !!entry;
  }

  async isUserInQueueForDifficulty(userId: string, difficulty: string): Promise<boolean> {
    const [entry] = await db
      .select()
      .from(matchmakingQueue)
      .where(
        and(
          eq(matchmakingQueue.userId, userId),
          eq(matchmakingQueue.difficulty, difficulty)
        )
      )
      .limit(1);
    return !!entry;
  }
  
  // Leaderboard operations
  async getLeaderboard(limit: number = 100): Promise<User[]> {
    return await db
      .select()
      .from(users)
      .orderBy(desc(users.elo))
      .limit(limit);
  }
  
  async updateUserStats(userId: string, eloChange: number, won: boolean, damageDealt: number): Promise<User> {
    const [updatedUser] = await db
      .update(users)
      .set({
        elo: sql`${users.elo} + ${eloChange}`,
        wins: won ? sql`${users.wins} + 1` : users.wins,
        losses: won ? users.losses : sql`${users.losses} + 1`,
        totalDamageDealt: sql`${users.totalDamageDealt} + ${damageDealt}`,
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId))
      .returning();
    return updatedUser;
  }
}

export const storage = new DatabaseStorage();
