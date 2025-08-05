import { storage } from '../storage';
import { User, InsertMatch } from '@shared/schema';
import { problemsService } from './problems';

export interface MatchmakingRequest {
  userId: string;
  difficulty: 'easy' | 'medium' | 'hard';
}

export interface MatchmakingResult {
  success: boolean;
  matchId?: string;
  message: string;
}

export class MatchmakingService {
  async joinQueue(request: MatchmakingRequest): Promise<MatchmakingResult> {
    try {
      const user = await storage.getUser(request.userId);
      if (!user) {
        return { success: false, message: 'User not found' };
      }
      
      // Check if user is already in queue
      await storage.removeFromQueue(request.userId);
      
      // Look for existing match
      const existingMatch = await storage.findMatchInQueue(
        request.userId,
        request.difficulty,
        user.elo
      );
      
      if (existingMatch) {
        // Found a match! Create the battle
        const opponent = await storage.getUser(existingMatch.userId);
        if (!opponent) {
          return { success: false, message: 'Opponent not found' };
        }
        
        // Remove both players from queue
        await storage.removeFromQueue(existingMatch.userId);
        await storage.removeFromQueue(request.userId);
        
        // Get a random problem for this difficulty
        const problem = await problemsService.getRandomProblem(request.difficulty);
        if (!problem) {
          return { success: false, message: 'No problems available for this difficulty' };
        }
        
        // Create the match
        const match = await storage.createMatch({
          player1Id: request.userId,
          player2Id: existingMatch.userId,
          problemId: problem.id,
          player1Elo: user.elo,
          player2Elo: opponent.elo,
          difficulty: request.difficulty,
          status: 'active',
          startedAt: new Date(),
        });
        
        return {
          success: true,
          matchId: match.id,
          message: 'Match found! Battle begins now!'
        };
      } else {
        // No match found, add to queue
        await storage.addToQueue({
          userId: request.userId,
          difficulty: request.difficulty,
          elo: user.elo,
        });
        
        return {
          success: false,
          message: 'Added to matchmaking queue. Searching for opponent...'
        };
      }
    } catch (error) {
      console.error('Matchmaking error:', error);
      return {
        success: false,
        message: 'Matchmaking failed. Please try again.'
      };
    }
  }
  
  async leaveQueue(userId: string): Promise<void> {
    await storage.removeFromQueue(userId);
  }
  
  calculateEloChange(playerElo: number, opponentElo: number, playerWon: boolean): number {
    const K = 32; // ELO K-factor
    const expectedScore = 1 / (1 + Math.pow(10, (opponentElo - playerElo) / 400));
    const actualScore = playerWon ? 1 : 0;
    
    return Math.round(K * (actualScore - expectedScore));
  }
  
  async finishMatch(matchId: string, winnerId: string): Promise<void> {
    const match = await storage.getMatch(matchId);
    if (!match) return;
    
    const player1Won = winnerId === match.player1Id;
    const player2Won = winnerId === match.player2Id;
    
    // Calculate ELO changes
    const player1EloChange = this.calculateEloChange(
      match.player1Elo,
      match.player2Elo,
      player1Won
    );
    const player2EloChange = this.calculateEloChange(
      match.player2Elo,
      match.player1Elo,
      player2Won
    );
    
    // Update match
    await storage.updateMatch(matchId, {
      winnerId,
      status: 'finished',
      endedAt: new Date(),
      eloChange: Math.abs(player1EloChange),
    });
    
    // Calculate damage dealt by each player
    const submissions = await storage.getMatchSubmissions(matchId);
    const player1Damage = submissions
      .filter(s => s.userId === match.player1Id)
      .reduce((sum, s) => sum + s.damage, 0);
    const player2Damage = submissions
      .filter(s => s.userId === match.player2Id)
      .reduce((sum, s) => sum + s.damage, 0);
    
    // Update player stats
    await storage.updateUserStats(
      match.player1Id,
      player1EloChange,
      player1Won,
      player1Damage
    );
    await storage.updateUserStats(
      match.player2Id,
      player2EloChange,
      player2Won,
      player2Damage
    );
  }
}

export const matchmakingService = new MatchmakingService();
