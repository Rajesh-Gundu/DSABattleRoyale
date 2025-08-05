import { sql } from 'drizzle-orm';
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  integer,
  text,
  boolean,
  real,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table (required for Replit Auth)
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table (required for Replit Auth)
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  username: varchar("username").unique(),
  elo: integer("elo").default(1200),
  wins: integer("wins").default(0),
  losses: integer("losses").default(0),
  totalDamageDealt: integer("total_damage_dealt").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// DSA Problems
export const problems = pgTable("problems", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: varchar("title").notNull(),
  description: text("description").notNull(),
  difficulty: varchar("difficulty").notNull(), // easy, medium, hard
  examples: jsonb("examples").notNull(), // Array of example inputs/outputs
  constraints: text("constraints"),
  testCases: jsonb("test_cases").notNull(), // Array of test case objects
  tags: jsonb("tags"), // Array of strings like ["binary-tree", "bfs"]
  timeLimit: integer("time_limit").default(30), // seconds
  createdAt: timestamp("created_at").defaultNow(),
});

// Matches
export const matches = pgTable("matches", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  player1Id: varchar("player1_id").references(() => users.id).notNull(),
  player2Id: varchar("player2_id").references(() => users.id).notNull(),
  problemId: varchar("problem_id").references(() => problems.id).notNull(),
  winnerId: varchar("winner_id").references(() => users.id),
  player1Health: integer("player1_health").default(100),
  player2Health: integer("player2_health").default(100),
  player1Elo: integer("player1_elo").notNull(),
  player2Elo: integer("player2_elo").notNull(),
  eloChange: integer("elo_change"),
  status: varchar("status").default("waiting"), // waiting, active, finished
  difficulty: varchar("difficulty").notNull(),
  startedAt: timestamp("started_at"),
  endedAt: timestamp("ended_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Submissions during matches
export const submissions = pgTable("submissions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  matchId: varchar("match_id").references(() => matches.id).notNull(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  code: text("code").notNull(),
  language: varchar("language").notNull(), // python, cpp, javascript
  status: varchar("status").notNull(), // correct, wrong, error, timeout
  executionTime: integer("execution_time"), // milliseconds
  memoryUsed: integer("memory_used"), // kb
  damage: integer("damage").default(0),
  testsPassed: integer("tests_passed").default(0),
  totalTests: integer("total_tests").default(0),
  errorMessage: text("error_message"),
  submittedAt: timestamp("submitted_at").defaultNow(),
});

// Match chat messages
export const chatMessages = pgTable("chat_messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  matchId: varchar("match_id").references(() => matches.id).notNull(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  message: text("message").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Matchmaking queue
export const matchmakingQueue = pgTable("matchmaking_queue", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull().unique(),
  difficulty: varchar("difficulty").notNull(),
  elo: integer("elo").notNull(),
  joinedAt: timestamp("joined_at").defaultNow(),
});

// Schema exports
export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;

export const insertUserSchema = createInsertSchema(users);
export const insertProblemSchema = createInsertSchema(problems);
export const insertMatchSchema = createInsertSchema(matches);
export const insertSubmissionSchema = createInsertSchema(submissions);
export const insertChatMessageSchema = createInsertSchema(chatMessages);
export const insertMatchmakingQueueSchema = createInsertSchema(matchmakingQueue);

export type Problem = typeof problems.$inferSelect;
export type Match = typeof matches.$inferSelect;
export type Submission = typeof submissions.$inferSelect;
export type ChatMessage = typeof chatMessages.$inferSelect;
export type MatchmakingQueue = typeof matchmakingQueue.$inferSelect;

export type InsertProblem = z.infer<typeof insertProblemSchema>;
export type InsertMatch = z.infer<typeof insertMatchSchema>;
export type InsertSubmission = z.infer<typeof insertSubmissionSchema>;
export type InsertChatMessage = z.infer<typeof insertChatMessageSchema>;
export type InsertMatchmakingQueue = z.infer<typeof insertMatchmakingQueueSchema>;
