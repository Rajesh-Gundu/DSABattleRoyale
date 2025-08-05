import { useEffect, useRef, useState } from 'react';

export interface SocketMessage {
  type: string;
  [key: string]: any;
}

export function useSocket(matchId?: string, userId?: string) {
  const [connected, setConnected] = useState(false);
  const [messages, setMessages] = useState<SocketMessage[]>([]);
  const socketRef = useRef<WebSocket | null>(null);
  
  useEffect(() => {
    if (!matchId || !userId) return;
    
    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const wsUrl = `${protocol}//${window.location.host}/ws`;
    
    const socket = new WebSocket(wsUrl);
    socketRef.current = socket;
    
    socket.onopen = () => {
      setConnected(true);
      // Join the match room
      socket.send(JSON.stringify({
        type: 'join_match',
        matchId,
        userId,
      }));
    };
    
    socket.onmessage = (event) => {
      try {
        const message = JSON.parse(event.data);
        setMessages(prev => [...prev, message]);
      } catch (error) {
        console.error('Failed to parse socket message:', error);
      }
    };
    
    socket.onclose = () => {
      setConnected(false);
    };
    
    socket.onerror = (error) => {
      console.error('WebSocket error:', error);
      setConnected(false);
    };
    
    return () => {
      socket.close();
      socketRef.current = null;
    };
  }, [matchId, userId]);
  
  const sendMessage = (message: SocketMessage) => {
    if (socketRef.current && socketRef.current.readyState === WebSocket.OPEN) {
      socketRef.current.send(JSON.stringify(message));
    }
  };
  
  const sendChatMessage = (content: string) => {
    sendMessage({
      type: 'chat_message',
      content,
    });
  };
  
  const sendBattleUpdate = (data: any) => {
    sendMessage({
      type: 'battle_update',
      data,
    });
  };
  
  return {
    connected,
    messages,
    sendMessage,
    sendChatMessage,
    sendBattleUpdate,
  };
}
