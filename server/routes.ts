import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { matchmakingService } from "./services/matchmaking";
import { battleLogicService } from "./services/battleLogic";
import { problemsService } from "./services/problems";
import { insertChatMessageSchema } from "@shared/schema";

interface WebSocketWithUser extends WebSocket {
  userId?: string;
  matchId?: string;
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);
  
  // Initialize default problems
  await problemsService.initializeDefaultProblems();
  
  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });
  
  // Matchmaking routes
  app.post('/api/matchmaking/join', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { difficulty } = req.body;
      
      if (!['easy', 'medium', 'hard'].includes(difficulty)) {
        return res.status(400).json({ message: 'Invalid difficulty' });
      }
      
      const result = await matchmakingService.joinQueue({ userId, difficulty });
      res.json(result);
    } catch (error) {
      console.error('Matchmaking join error:', error);
      res.status(500).json({ message: 'Failed to join matchmaking' });
    }
  });
  
  app.post('/api/matchmaking/leave', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      await matchmakingService.leaveQueue(userId);
      res.json({ success: true });
    } catch (error) {
      console.error('Matchmaking leave error:', error);
      res.status(500).json({ message: 'Failed to leave matchmaking' });
    }
  });

  app.get('/api/matchmaking/status', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const queueStatus = await storage.getQueueStatus();
      const userInQueue = await storage.isUserInQueue(userId);
      res.json({ queueStatus, userInQueue });
    } catch (error) {
      console.error('Queue status error:', error);
      res.status(500).json({ message: 'Failed to get queue status' });
    }
  });
  
  // Match routes
  app.get('/api/matches/:matchId', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { matchId } = req.params;
      
      const match = await storage.getMatch(matchId);
      if (!match) {
        return res.status(404).json({ message: 'Match not found' });
      }
      
      // Check if user is part of this match
      if (match.player1Id !== userId && match.player2Id !== userId) {
        return res.status(403).json({ message: 'Access denied' });
      }
      
      const battleState = await battleLogicService.getBattleState(matchId);
      res.json(battleState);
    } catch (error) {
      console.error('Get match error:', error);
      res.status(500).json({ message: 'Failed to get match' });
    }
  });
  
  app.get('/api/matches/:matchId/problem', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { matchId } = req.params;
      
      const match = await storage.getMatch(matchId);
      if (!match) {
        return res.status(404).json({ message: 'Match not found' });
      }
      
      if (match.player1Id !== userId && match.player2Id !== userId) {
        return res.status(403).json({ message: 'Access denied' });
      }
      
      const problem = await storage.getProblem(match.problemId);
      res.json(problem);
    } catch (error) {
      console.error('Get problem error:', error);
      res.status(500).json({ message: 'Failed to get problem' });
    }
  });
  
  // Submission routes
  app.post('/api/matches/:matchId/submit', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { matchId } = req.params;
      const { code, language } = req.body;
      
      if (!code || !language) {
        return res.status(400).json({ message: 'Code and language are required' });
      }
      
      const result = await battleLogicService.handleSubmission(matchId, userId, code, language);
      res.json(result);
    } catch (error) {
      console.error('Submission error:', error);
      res.status(500).json({ message: 'Failed to submit code' });
    }
  });
  
  // Chat routes
  app.get('/api/matches/:matchId/chat', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { matchId } = req.params;
      
      const match = await storage.getMatch(matchId);
      if (!match || (match.player1Id !== userId && match.player2Id !== userId)) {
        return res.status(403).json({ message: 'Access denied' });
      }
      
      const messages = await storage.getMatchChatMessages(matchId);
      res.json(messages);
    } catch (error) {
      console.error('Get chat error:', error);
      res.status(500).json({ message: 'Failed to get chat messages' });
    }
  });
  
  // Leaderboard routes
  app.get('/api/leaderboard', async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 100;
      const leaderboard = await storage.getLeaderboard(limit);
      res.json(leaderboard);
    } catch (error) {
      console.error('Leaderboard error:', error);
      res.status(500).json({ message: 'Failed to get leaderboard' });
    }
  });
  
  // User stats routes
  app.get('/api/users/:userId/matches', isAuthenticated, async (req: any, res) => {
    try {
      const currentUserId = req.user.claims.sub;
      const { userId } = req.params;
      
      // Users can only see their own match history
      if (currentUserId !== userId) {
        return res.status(403).json({ message: 'Access denied' });
      }
      
      const matches = await storage.getUserMatches(userId);
      res.json(matches);
    } catch (error) {
      console.error('Get user matches error:', error);
      res.status(500).json({ message: 'Failed to get user matches' });
    }
  });

  const httpServer = createServer(app);
  
  // WebSocket server for real-time communication
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });
  
  wss.on('connection', (ws: WebSocketWithUser) => {
    console.log('WebSocket connection established');
    
    ws.on('message', async (data) => {
      try {
        const message = JSON.parse(data.toString());
        
        switch (message.type) {
          case 'join_match':
            ws.userId = message.userId;
            ws.matchId = message.matchId;
            
            // Broadcast to other clients in the same match
            wss.clients.forEach((client) => {
              const clientWs = client as WebSocketWithUser;
              if (clientWs !== ws && 
                  clientWs.matchId === message.matchId && 
                  clientWs.readyState === WebSocket.OPEN) {
                clientWs.send(JSON.stringify({
                  type: 'user_joined',
                  userId: message.userId
                }));
              }
            });
            break;
            
          case 'chat_message':
            if (ws.matchId && ws.userId) {
              // Save chat message
              await storage.createChatMessage({
                matchId: ws.matchId,
                userId: ws.userId,
                message: message.content,
              });
              
              // Broadcast to other clients in the same match
              wss.clients.forEach((client) => {
                const clientWs = client as WebSocketWithUser;
                if (clientWs.matchId === ws.matchId && 
                    clientWs.readyState === WebSocket.OPEN) {
                  clientWs.send(JSON.stringify({
                    type: 'chat_message',
                    userId: ws.userId,
                    message: message.content,
                    timestamp: new Date().toISOString(),
                  }));
                }
              });
            }
            break;
            
          case 'battle_update':
            // Broadcast battle updates to other clients in the same match
            if (ws.matchId) {
              wss.clients.forEach((client) => {
                const clientWs = client as WebSocketWithUser;
                if (clientWs !== ws && 
                    clientWs.matchId === ws.matchId && 
                    clientWs.readyState === WebSocket.OPEN) {
                  clientWs.send(JSON.stringify({
                    type: 'battle_update',
                    data: message.data,
                  }));
                }
              });
            }
            break;
        }
      } catch (error) {
        console.error('WebSocket message error:', error);
      }
    });
    
    ws.on('close', () => {
      console.log('WebSocket connection closed');
    });
  });

  return httpServer;
}
