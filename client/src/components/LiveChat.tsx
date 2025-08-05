import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Send, MessageCircle } from 'lucide-react';

interface ChatMessage {
  id: string;
  userId: string;
  username?: string;
  message: string;
  timestamp: string;
  type?: 'message' | 'system';
}

interface LiveChatProps {
  messages: ChatMessage[];
  onSendMessage: (message: string) => void;
  currentUserId: string;
}

export default function LiveChat({ messages, onSendMessage, currentUserId }: LiveChatProps) {
  const [newMessage, setNewMessage] = useState('');
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  
  // Mock messages for display
  const mockMessages: ChatMessage[] = [
    {
      id: '1',
      userId: 'user1',
      username: 'CodeWarrior_42',
      message: 'gl hf!',
      timestamp: new Date(Date.now() - 300000).toISOString(),
      type: 'message'
    },
    {
      id: '2',
      userId: 'user2',
      username: 'AlgoMaster_99',
      message: 'may the best code win 🔥',
      timestamp: new Date(Date.now() - 240000).toISOString(),
      type: 'message'
    },
    {
      id: '3',
      userId: 'system',
      message: 'Match started - Medium difficulty',
      timestamp: new Date(Date.now() - 180000).toISOString(),
      type: 'system'
    },
    {
      id: '4',
      userId: 'user1',
      username: 'CodeWarrior_42',
      message: 'nice solution on the BST problem',
      timestamp: new Date(Date.now() - 60000).toISOString(),
      type: 'message'
    }
  ];
  
  const allMessages = [...mockMessages, ...messages];
  
  useEffect(() => {
    // Auto-scroll to bottom when new messages arrive
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTop = scrollAreaRef.current.scrollHeight;
    }
  }, [allMessages]);
  
  const handleSendMessage = () => {
    if (!newMessage.trim()) return;
    
    onSendMessage(newMessage);
    setNewMessage('');
  };
  
  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };
  
  const formatTime = (timestamp: string) => {
    return new Date(timestamp).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };
  
  return (
    <Card className="bg-gray-800 border-gray-700 h-80 flex flex-col">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm text-white flex items-center">
          <MessageCircle className="h-4 w-4 mr-2" />
          Match Chat
        </CardTitle>
      </CardHeader>
      
      <CardContent className="flex-1 flex flex-col p-4 pt-0">
        <ScrollArea className="flex-1 pr-4" ref={scrollAreaRef}>
          <div className="space-y-2">
            {allMessages.map((msg) => (
              <div key={msg.id} className="text-xs">
                {msg.type === 'system' ? (
                  <div className="text-gray-500 italic flex items-center">
                    <span className="w-1 h-1 bg-gray-500 rounded-full mr-2"></span>
                    {msg.message}
                  </div>
                ) : (
                  <div className="flex items-start space-x-2">
                    <span className="text-xs text-gray-500 min-w-[3rem]">
                      {formatTime(msg.timestamp)}
                    </span>
                    <div className="flex-1">
                      <span 
                        className={`font-medium mr-1 ${
                          msg.userId === currentUserId 
                            ? 'text-primary' 
                            : 'text-secondary'
                        }`}
                      >
                        {msg.username || `User ${msg.userId}`}:
                      </span>
                      <span className="text-gray-300">{msg.message}</span>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </ScrollArea>
        
        <div className="flex space-x-2 mt-3">
          <Input
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Type a message..."
            className="flex-1 bg-gray-700 border-gray-600 text-white placeholder-gray-400 text-sm"
          />
          <Button
            onClick={handleSendMessage}
            disabled={!newMessage.trim()}
            size="sm"
            className="bg-primary hover:bg-primary/90"
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
