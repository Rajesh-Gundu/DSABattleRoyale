import { storage } from '../storage';
import { codeEvaluationService } from './codeEvaluation';
import { matchmakingService } from './matchmaking';
import { Match, Submission } from '@shared/schema';

export interface BattleAction {
  type: 'submission' | 'chat' | 'surrender';
  matchId: string;
  userId: string;
  data: any;
}

export interface BattleState {
  match: Match;
  player1: {
    id: string;
    username: string;
    health: number;
    elo: number;
  };
  player2: {
    id: string;
    username: string;
    health: number;
    elo: number;
  };
  submissions: Submission[];
  timeRemaining: number;
}

export class BattleLogicService {
  private readonly MATCH_DURATION_MINUTES = 15;
  private readonly HEALTH_LOSS_WRONG_ANSWER = 15;
  
  async handleSubmission(
    matchId: string,
    userId: string,
    code: string,
    language: string
  ): Promise<{ success: boolean; result?: any; error?: string }> {
    try {
      const match = await storage.getMatch(matchId);
      if (!match || match.status !== 'active') {
        return { success: false, error: 'Match not found or not active' };
      }
      
      // Get the problem
      const problem = await storage.getProblem(match.problemId);
      if (!problem) {
        return { success: false, error: 'Problem not found' };
      }
      
      // Evaluate the code
      const evaluationResult = await codeEvaluationService.evaluateCode(
        code,
        language,
        problem
      );
      
      // Create submission record
      const submission = await storage.createSubmission({
        matchId,
        userId,
        code,
        language,
        status: evaluationResult.status,
        executionTime: evaluationResult.executionTime,
        memoryUsed: evaluationResult.memoryUsed,
        damage: evaluationResult.damage,
        testsPassed: evaluationResult.testsPassed,
        totalTests: evaluationResult.totalTests,
        errorMessage: evaluationResult.errorMessage,
      });
      
      // Update match health based on result
      await this.updateMatchHealth(match, userId, evaluationResult);
      
      return { success: true, result: evaluationResult };
    } catch (error) {
      console.error('Submission handling error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Submission failed'
      };
    }
  }
  
  private async updateMatchHealth(
    match: Match,
    userId: string,
    evaluationResult: any
  ): Promise<void> {
    const isPlayer1 = userId === match.player1Id;
    let player1Health = match.player1Health;
    let player2Health = match.player2Health;
    
    if (evaluationResult.status === 'correct') {
      // Correct answer deals damage to opponent
      if (isPlayer1) {
        player2Health = Math.max(0, player2Health - evaluationResult.damage);
      } else {
        player1Health = Math.max(0, player1Health - evaluationResult.damage);
      }
    } else {
      // Wrong answer reduces your own health
      if (isPlayer1) {
        player1Health = Math.max(0, player1Health - this.HEALTH_LOSS_WRONG_ANSWER);
      } else {
        player2Health = Math.max(0, player2Health - this.HEALTH_LOSS_WRONG_ANSWER);
      }
    }
    
    // Update match health
    await storage.updateMatch(match.id, {
      player1Health,
      player2Health,
    });
    
    // Check if match is over
    if (player1Health <= 0 || player2Health <= 0) {
      const winnerId = player1Health > 0 ? match.player1Id : match.player2Id;
      await matchmakingService.finishMatch(match.id, winnerId);
    }
  }
  
  async getBattleState(matchId: string): Promise<BattleState | null> {
    try {
      const match = await storage.getMatch(matchId);
      if (!match) return null;
      
      const [player1, player2] = await Promise.all([
        storage.getUser(match.player1Id),
        storage.getUser(match.player2Id),
      ]);
      
      if (!player1 || !player2) return null;
      
      const submissions = await storage.getMatchSubmissions(matchId);
      
      // Calculate time remaining
      const startTime = match.startedAt ? new Date(match.startedAt).getTime() : Date.now();
      const elapsed = Date.now() - startTime;
      const totalTime = this.MATCH_DURATION_MINUTES * 60 * 1000;
      const timeRemaining = Math.max(0, totalTime - elapsed);
      
      // Auto-end match if time is up
      if (timeRemaining <= 0 && match.status === 'active') {
        const winnerId = match.player1Health >= match.player2Health 
          ? match.player1Id 
          : match.player2Id;
        await matchmakingService.finishMatch(match.id, winnerId);
      }
      
      return {
        match,
        player1: {
          id: player1.id,
          username: player1.username || player1.email || 'Player 1',
          health: match.player1Health,
          elo: player1.elo,
        },
        player2: {
          id: player2.id,
          username: player2.username || player2.email || 'Player 2',
          health: match.player2Health,
          elo: player2.elo,
        },
        submissions,
        timeRemaining: Math.ceil(timeRemaining / 1000), // seconds
      };
    } catch (error) {
      console.error('Error getting battle state:', error);
      return null;
    }
  }
  
  async handleSurrender(matchId: string, userId: string): Promise<boolean> {
    try {
      const match = await storage.getMatch(matchId);
      if (!match || match.status !== 'active') return false;
      
      const winnerId = userId === match.player1Id ? match.player2Id : match.player1Id;
      await matchmakingService.finishMatch(matchId, winnerId);
      
      return true;
    } catch (error) {
      console.error('Surrender handling error:', error);
      return false;
    }
  }
}

export const battleLogicService = new BattleLogicService();
