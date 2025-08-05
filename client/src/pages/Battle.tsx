import { useEffect } from 'react';
import { useParams, useLocation } from 'wouter';
import { useAuth } from '@/hooks/useAuth';
import { useMatch } from '@/hooks/useMatch';
import { useSocket } from '@/hooks/useSocket';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import HealthBar from '@/components/HealthBar';
import CodeEditor from '@/components/CodeEditor';
import ProblemStatement from '@/components/ProblemStatement';
import LiveChat from '@/components/LiveChat';
import MatchSidebar from '@/components/MatchSidebar';
import BattleNotifications from '@/components/BattleNotifications';
import { ArrowLeft, Clock, Shield } from 'lucide-react';

export default function Battle() {
  const { matchId } = useParams<{ matchId: string }>();
  const { user } = useAuth();
  const { match, problem, isLoading, submitCode, isSubmitting } = useMatch(matchId);
  const { connected, messages, sendChatMessage, sendBattleUpdate } = useSocket(matchId, user?.id);
  const [, setLocation] = useLocation();
  
  useEffect(() => {
    if (match && match.status === 'finished') {
      // Match is over, could show results modal or redirect
      setTimeout(() => {
        setLocation('/');
      }, 5000);
    }
  }, [match, setLocation]);
  
  if (isLoading || !match || !problem || !user) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-white text-lg">Loading battle...</div>
      </div>
    );
  }

  const isPlayer1 = user.id === match.player1.id;
  const currentPlayerHealth = isPlayer1 ? match.player1.health : match.player2.health;
  const opponentHealth = isPlayer1 ? match.player2.health : match.player1.health;
  const currentPlayer = isPlayer1 ? match.player1 : match.player2;
  const opponent = isPlayer1 ? match.player2 : match.player1;

  const handleCodeSubmit = (code: string, language: string) => {
    submitCode({ code, language });
    sendBattleUpdate({ type: 'submission_attempt', userId: user.id });
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen bg-gray-900 text-gray-50">
      {/* Header */}
      <header className="bg-gray-800 border-b border-gray-700 px-6 py-4">
        <div className="flex items-center justify-between max-w-7xl mx-auto">
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setLocation('/')}
              className="text-gray-400 hover:text-white"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Exit Battle
            </Button>
            <div className="flex items-center space-x-2 text-sm">
              <span className="bg-primary px-2 py-1 rounded text-xs font-medium">LIVE MATCH</span>
              <span className="text-gray-300 capitalize">{match.difficulty} Difficulty</span>
              {!connected && (
                <span className="bg-red-600 px-2 py-1 rounded text-xs">Disconnected</span>
              )}
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="text-right">
              <div className="text-sm font-medium">{currentPlayer.username}</div>
              <div className="text-xs text-gray-400">ELO: {currentPlayer.elo}</div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Panel: Player Stats & Chat */}
        <div className="lg:col-span-1 space-y-6">
          {/* Health Bars */}
          <Card className="bg-gray-800 border-gray-700 p-6">
            <h3 className="text-lg font-semibold mb-4 text-center text-white">Battle Status</h3>
            
            <div className="space-y-6">
              <HealthBar
                player={{
                  username: currentPlayer.username,
                  health: currentPlayerHealth,
                  maxHealth: 100,
                  isCurrentPlayer: true,
                }}
              />
              
              <div className="text-center">
                <span className="text-2xl font-bold text-secondary">VS</span>
              </div>
              
              <HealthBar
                player={{
                  username: opponent.username,
                  health: opponentHealth,
                  maxHealth: 100,
                  isCurrentPlayer: false,
                }}
              />
            </div>
            
            {/* Match Timer */}
            <div className="text-center mt-6 p-3 bg-gray-700 rounded-lg">
              <div className="text-2xl font-mono font-bold text-primary">
                {formatTime(match.timeRemaining)}
              </div>
              <div className="text-xs text-gray-400">Time Remaining</div>
            </div>
          </Card>
          
          {/* Live Chat */}
          <LiveChat
            messages={[]} // We'll use real messages from the match
            onSendMessage={sendChatMessage}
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

      {/* Match Sidebar for larger screens */}
      <MatchSidebar
        matchId={matchId}
        className="hidden xl:block"
      />

      {/* Battle Notifications */}
      <BattleNotifications
        messages={messages}
        currentUserId={user.id}
      />

      {/* Match End Modal */}
      {match.status === 'finished' && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <Card className="bg-gray-800 border-gray-700 p-8 max-w-md mx-4">
            <div className="text-center space-y-4">
              {match.winnerId === user.id ? (
                <>
                  <div className="text-6xl mb-4">🏆</div>
                  <h2 className="text-2xl font-bold text-success">Victory!</h2>
                  <p className="text-gray-300">You defeated your opponent!</p>
                </>
              ) : (
                <>
                  <div className="text-6xl mb-4">⚔️</div>
                  <h2 className="text-2xl font-bold text-destructive">Defeat</h2>
                  <p className="text-gray-300">Better luck next time!</p>
                </>
              )}
              
              <div className="pt-4">
                <p className="text-sm text-gray-400 mb-4">
                  ELO Change: {match.winnerId === user.id ? '+' : '-'}{match.eloChange || 0}
                </p>
                <Button onClick={() => setLocation('/')} className="w-full">
                  Return to Home
                </Button>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
