import { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useMatch } from '@/hooks/useMatch';
import { useSocket } from '@/hooks/useSocket';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import HealthBars from '@/components/HealthBars';
import CodeEditor from '@/components/CodeEditor';
import ProblemStatement from '@/components/ProblemStatement';
import LiveChat from '@/components/LiveChat';
import MatchTimeline from '@/components/MatchTimeline';
import BattleNotifications from '@/components/BattleNotifications';
import { Clock, Shield, Wifi, WifiOff } from 'lucide-react';

interface BattleInterfaceProps {
  matchId: string;
  onExit?: () => void;
}

export default function BattleInterface({ matchId, onExit }: BattleInterfaceProps) {
  const { user } = useAuth();
  const { match, problem, chatMessages, isLoading, submitCode, isSubmitting } = useMatch(matchId);
  const { connected, messages, sendChatMessage, sendBattleUpdate } = useSocket(matchId, user?.id);
  const [matchStats, setMatchStats] = useState({
    yourDamage: 0,
    opponentDamage: 0,
    accuracy: 0,
    avgTime: 0,
  });

  // Calculate match statistics
  useEffect(() => {
    if (match?.submissions && user?.id) {
      const yourSubmissions = match.submissions.filter((s: any) => s.userId === user.id);
      const opponentSubmissions = match.submissions.filter((s: any) => s.userId !== user.id);
      
      const yourDamage = yourSubmissions.reduce((sum: number, s: any) => sum + (s.damage || 0), 0);
      const opponentDamage = opponentSubmissions.reduce((sum: number, s: any) => sum + (s.damage || 0), 0);
      
      const yourCorrect = yourSubmissions.filter((s: any) => s.status === 'correct').length;
      const accuracy = yourSubmissions.length > 0 ? Math.round((yourCorrect / yourSubmissions.length) * 100) : 0;
      
      const avgTime = yourSubmissions.length > 0
        ? yourSubmissions.reduce((sum: number, s: any) => sum + (s.executionTime || 0), 0) / yourSubmissions.length / 1000
        : 0;

      setMatchStats({
        yourDamage,
        opponentDamage,
        accuracy,
        avgTime: Math.round(avgTime * 10) / 10,
      });
    }
  }, [match?.submissions, user?.id]);

  if (isLoading || !match || !problem || !user) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <div className="text-white text-lg">Loading battle...</div>
        </div>
      </div>
    );
  }

  const isPlayer1 = user.id === match.player1?.id;
  const currentPlayer = isPlayer1 ? match.player1 : match.player2;
  const opponent = isPlayer1 ? match.player2 : match.player1;

  const handleCodeSubmit = (code: string, language: string) => {
    submitCode({ code, language });
    sendBattleUpdate({ 
      type: 'submission_attempt', 
      userId: user.id,
      timestamp: new Date().toISOString()
    });
  };

  const handleChatMessage = (message: string) => {
    sendChatMessage(message);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen bg-gray-900 text-gray-50">
      {/* Match Status Header */}
      <div className="bg-gray-800/50 border-b border-gray-700 px-6 py-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Badge className="bg-primary status-indicator-live">
              LIVE MATCH
            </Badge>
            <span className="text-gray-300 text-sm capitalize">
              {match.difficulty} Difficulty
            </span>
            <div className="flex items-center text-sm text-gray-400">
              {connected ? (
                <Wifi className="h-4 w-4 mr-1 text-green-400" />
              ) : (
                <WifiOff className="h-4 w-4 mr-1 text-red-400" />
              )}
              {connected ? 'Connected' : 'Reconnecting...'}
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="text-right text-sm">
              <div className="text-white font-medium">{currentPlayer?.username}</div>
              <div className="text-gray-400">ELO: {currentPlayer?.elo}</div>
            </div>
            {onExit && (
              <Button variant="ghost" size="sm" onClick={onExit} className="text-gray-400">
                <Shield className="h-4 w-4 mr-1" />
                Surrender
              </Button>
            )}
          </div>
        </div>
      </div>

      <main className="max-w-7xl mx-auto p-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Panel: Player Stats & Chat */}
        <div className="lg:col-span-1 space-y-6">
          {/* Health Bars */}
          <HealthBars
            player1={{
              id: currentPlayer?.id || '',
              username: currentPlayer?.username || 'You',
              health: currentPlayer?.health || 0,
              maxHealth: 100,
            }}
            player2={{
              id: opponent?.id || '',
              username: opponent?.username || 'Opponent',
              health: opponent?.health || 0,
              maxHealth: 100,
            }}
            matchTimer={formatTime(match.timeRemaining || 0)}
          />
          
          {/* Live Chat */}
          <LiveChat
            messages={chatMessages || []}
            onSendMessage={handleChatMessage}
            currentUserId={user.id}
          />
        </div>
        
        {/* Center Panel: Problem & Code Editor */}
        <div className="lg:col-span-2 space-y-6">
          <ProblemStatement problem={problem} />
          
          <CodeEditor
            onSubmit={handleCodeSubmit}
            isSubmitting={isSubmitting}
            disabled={match.status !== 'active'}
          />
        </div>
      </main>

      {/* Match Timeline Sidebar (Desktop) */}
      <div className="hidden xl:block fixed right-0 top-20 bottom-0 w-80 bg-gray-800 border-l border-gray-700 overflow-y-auto">
        <div className="p-4">
          <MatchTimeline
            submissions={match.submissions || []}
            currentUserId={user.id}
            matchStats={matchStats}
          />
        </div>
      </div>

      {/* Battle Notifications */}
      <BattleNotifications
        messages={messages}
        currentUserId={user.id}
      />

      {/* Mobile Match Stats Toggle */}
      <div className="xl:hidden fixed bottom-4 right-4 z-40">
        <Button
          size="sm"
          className="bg-primary/80 backdrop-blur-sm"
          onClick={() => {
            // Could implement a mobile sidebar or modal for match stats
            console.log('Show mobile match stats');
          }}
        >
          <Clock className="h-4 w-4" />
        </Button>
      </div>

      {/* Match End Overlay */}
      {match.status === 'finished' && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-sm flex items-center justify-center z-50">
          <Card className="bg-gray-800 border-gray-700 p-8 max-w-md mx-4 text-center space-y-6">
            {match.winnerId === user.id ? (
              <>
                <div className="text-6xl">🏆</div>
                <h2 className="text-3xl font-bold text-success title-glow">Victory!</h2>
                <p className="text-gray-300">You defeated your opponent and proved your coding supremacy!</p>
              </>
            ) : (
              <>
                <div className="text-6xl">⚔️</div>
                <h2 className="text-3xl font-bold text-destructive title-glow">Defeat</h2>
                <p className="text-gray-300">A valiant effort! Train harder and return stronger!</p>
              </>
            )}
            
            <div className="space-y-3 pt-4 border-t border-gray-600">
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">ELO Change:</span>
                <span className={`font-bold ${match.winnerId === user.id ? 'text-success' : 'text-destructive'}`}>
                  {match.winnerId === user.id ? '+' : '-'}{match.eloChange || 0}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">Damage Dealt:</span>
                <span className="text-warning font-medium">{matchStats.yourDamage}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">Accuracy:</span>
                <span className="text-primary font-medium">{matchStats.accuracy}%</span>
              </div>
            </div>
            
            {onExit && (
              <Button onClick={onExit} className="w-full battle-button">
                Return to Arena
              </Button>
            )}
          </Card>
        </div>
      )}
    </div>
  );
}
