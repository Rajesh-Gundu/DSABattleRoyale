import { WebSocketServer, WebSocket } from 'ws';
import { Server } from 'http';
import { storage } from './storage';

interface ClientConnection {
  ws: WebSocket;
  userId?: string;
  matchId?: string;
}

interface MatchRoom {
  matchId: string;
  clients: Set<ClientConnection>;
}

export class WebSocketManager {
  private wss: WebSocketServer;
  private clients: Map<WebSocket, ClientConnection> = new Map();
  private matchRooms: Map<string, MatchRoom> = new Map();

  constructor() {
    this.wss = new WebSocketServer({ noServer: true });
    this.setupWebSocketHandlers();
  }

  setupServer(server: Server) {
    server.on('upgrade', (request, socket, head) => {
      if (request.url === '/ws') {
        this.wss.handleUpgrade(request, socket, head, (ws) => {
          this.wss.emit('connection', ws, request);
        });
      }
    });
  }

  private setupWebSocketHandlers() {
    this.wss.on('connection', (ws: WebSocket) => {
      const client: ClientConnection = { ws };
      this.clients.set(ws, client);

      ws.on('message', async (data: Buffer) => {
        try {
          const message = JSON.parse(data.toString());
          await this.handleMessage(client, message);
        } catch (error) {
          console.error('WebSocket message error:', error);
          this.sendError(ws, 'Invalid message format');
        }
      });

      ws.on('close', () => {
        this.handleDisconnect(client);
      });

      ws.on('error', (error) => {
        console.error('WebSocket error:', error);
        this.handleDisconnect(client);
      });
    });
  }

  private async handleMessage(client: ClientConnection, message: any) {
    const { type, payload } = message;

    switch (type) {
      case 'join_match':
        await this.handleJoinMatch(client, payload);
        break;
      case 'leave_match':
        this.handleLeaveMatch(client);
        break;
      case 'chat_message':
        await this.handleChatMessage(client, payload);
        break;
      case 'submission':
        await this.handleSubmission(client, payload);
        break;
      case 'health_update':
        await this.handleHealthUpdate(client, payload);
        break;
      default:
        this.sendError(client.ws, 'Unknown message type');
    }
  }

  private async handleJoinMatch(client: ClientConnection, payload: { matchId: string; userId: string }) {
    const { matchId, userId } = payload;
    
    // Verify match exists and user is a participant
    const match = await storage.getMatch(matchId);
    if (!match || (match.player1Id !== userId && match.player2Id !== userId)) {
      this.sendError(client.ws, 'Invalid match or user not authorized');
      return;
    }

    client.userId = userId;
    client.matchId = matchId;

    // Add to match room
    if (!this.matchRooms.has(matchId)) {
      this.matchRooms.set(matchId, { matchId, clients: new Set() });
    }
    this.matchRooms.get(matchId)!.clients.add(client);

    // Send match state
    const matchData = await storage.getMatchWithPlayers(matchId);
    const submissions = await storage.getMatchSubmissions(matchId);
    const chatMessages = await storage.getMatchChatMessages(matchId);

    this.sendToClient(client.ws, {
      type: 'match_joined',
      payload: {
        match: matchData,
        submissions,
        chatMessages,
      },
    });

    // Notify other players
    this.broadcastToMatch(matchId, {
      type: 'player_joined',
      payload: { userId },
    }, client);
  }

  private handleLeaveMatch(client: ClientConnection) {
    if (client.matchId) {
      const room = this.matchRooms.get(client.matchId);
      if (room) {
        room.clients.delete(client);
        if (room.clients.size === 0) {
          this.matchRooms.delete(client.matchId);
        }
      }

      // Notify other players
      this.broadcastToMatch(client.matchId, {
        type: 'player_left',
        payload: { userId: client.userId },
      }, client);
    }
  }

  private async handleChatMessage(client: ClientConnection, payload: { message: string }) {
    if (!client.matchId || !client.userId) {
      this.sendError(client.ws, 'Not in a match');
      return;
    }

    const chatMessage = await storage.createChatMessage({
      matchId: client.matchId,
      userId: client.userId,
      message: payload.message,
    });

    // Get user info for the message
    const user = await storage.getUser(client.userId);

    this.broadcastToMatch(client.matchId, {
      type: 'chat_message',
      payload: {
        ...chatMessage,
        username: user?.username,
      },
    });
  }

  private async handleSubmission(client: ClientConnection, payload: { code: string; language: string }) {
    if (!client.matchId || !client.userId) {
      this.sendError(client.ws, 'Not in a match');
      return;
    }

    // Create submission record
    const submission = await storage.createSubmission({
      matchId: client.matchId,
      userId: client.userId,
      code: payload.code,
      language: payload.language,
      status: 'pending',
    });

    // Broadcast submission event
    this.broadcastToMatch(client.matchId, {
      type: 'submission_received',
      payload: {
        userId: client.userId,
        submissionId: submission.id,
      },
    });
  }

  private async handleHealthUpdate(client: ClientConnection, payload: { player1Health: number; player2Health: number; damageDealt?: number; attackingPlayer?: string }) {
    if (!client.matchId) {
      this.sendError(client.ws, 'Not in a match');
      return;
    }

    // Update match health
    await storage.updateMatch(client.matchId, {
      player1Health: payload.player1Health,
      player2Health: payload.player2Health,
    });

    // Broadcast health update
    this.broadcastToMatch(client.matchId, {
      type: 'health_update',
      payload,
    });

    // Check for winner
    if (payload.player1Health <= 0 || payload.player2Health <= 0) {
      const match = await storage.getMatch(client.matchId);
      if (match) {
        const winnerId = payload.player1Health <= 0 ? match.player2Id : match.player1Id;
        await storage.updateMatch(client.matchId, {
          winnerId,
          status: 'finished',
          endedAt: new Date(),
        });

        this.broadcastToMatch(client.matchId, {
          type: 'match_ended',
          payload: { winnerId },
        });
      }
    }
  }

  private handleDisconnect(client: ClientConnection) {
    this.handleLeaveMatch(client);
    this.clients.delete(client.ws);
  }

  private sendToClient(ws: WebSocket, message: any) {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(message));
    }
  }

  private sendError(ws: WebSocket, error: string) {
    this.sendToClient(ws, { type: 'error', payload: { error } });
  }

  private broadcastToMatch(matchId: string, message: any, excludeClient?: ClientConnection) {
    const room = this.matchRooms.get(matchId);
    if (!room) return;

    room.clients.forEach((client) => {
      if (client !== excludeClient && client.ws.readyState === WebSocket.OPEN) {
        client.ws.send(JSON.stringify(message));
      }
    });
  }

  // Public methods for external use
  public notifyMatchUpdate(matchId: string, data: any) {
    this.broadcastToMatch(matchId, {
      type: 'match_update',
      payload: data,
    });
  }

  public notifySubmissionResult(matchId: string, submissionResult: any) {
    this.broadcastToMatch(matchId, {
      type: 'submission_result',
      payload: submissionResult,
    });
  }
}

export const wsManager = new WebSocketManager();
