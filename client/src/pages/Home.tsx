import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useEnhancedMatchmaking } from "@/hooks/useMatch";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import MatchmakingModal from "@/components/MatchmakingModal";
import { Swords, Trophy, Target, TrendingUp, Clock, User, LogOut } from "lucide-react";

export default function Home() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const [showMatchmaking, setShowMatchmaking] = useState(false);
  const [searchingDifficulty, setSearchingDifficulty] = useState<string | null>(null);

  const handleMatchFound = (matchId: string) => {
    setShowMatchmaking(false);
    setSearchingDifficulty(null);
    setLocation(`/battle/${matchId}`);
  };

  const { joinQueue, leaveQueue, isJoining } = useEnhancedMatchmaking(handleMatchFound);
  
  if (!user) {
    return <div className="min-h-screen bg-gray-900 flex items-center justify-center">
      <div className="text-white">Loading...</div>
    </div>;
  }

  // Ensure user has all required properties with defaults
  const userWithDefaults = {
    profileImageUrl: user.profileImageUrl || null,
    username: user.username || user.email || 'Player',
    email: user.email || '',
    elo: user.elo || 1200,
    wins: user.wins || 0,
    losses: user.losses || 0,
    totalDamageDealt: user.totalDamageDealt || 0,
    firstName: user.firstName || '',
    ...user
  };

  const handleQuickPlay = (difficulty: string) => {
    setShowMatchmaking(true);
    setSearchingDifficulty(difficulty);
    joinQueue(difficulty);
  };

  const handleCancelMatchmaking = () => {
    setShowMatchmaking(false);
    setSearchingDifficulty(null);
    leaveQueue();
  };

  return (
    <div className="min-h-screen bg-gray-900">
      {/* Header */}
      <header className="bg-gray-800 border-b border-gray-700 px-6 py-4">
        <div className="flex items-center justify-between max-w-7xl mx-auto">
          <div className="flex items-center space-x-4">
            <Swords className="h-8 w-8 text-primary" />
            <h1 className="text-2xl font-bold text-white">DSA Battle Royale</h1>
          </div>
          
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              onClick={() => setLocation('/leaderboard')}
              className="text-gray-300 hover:text-white"
            >
              <Trophy className="h-4 w-4 mr-2" />
              Leaderboard
            </Button>
            
            <div className="flex items-center space-x-3">
              <Avatar className="h-8 w-8">
                <AvatarImage src={userWithDefaults.profileImageUrl || undefined} />
                <AvatarFallback>
                  <User className="h-4 w-4" />
                </AvatarFallback>
              </Avatar>
              <div className="text-right hidden sm:block">
                <div className="text-sm font-medium text-white">
                  {userWithDefaults.username}
                </div>
                <div className="text-xs text-gray-400">ELO: {userWithDefaults.elo}</div>
              </div>
            </div>
            
            <Button
              variant="ghost"
              size="sm"
              onClick={() => window.location.href = '/api/logout'}
              className="text-gray-400 hover:text-gray-200"
            >
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-6">
        {/* Welcome Section */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-white mb-2">
            Welcome back, {userWithDefaults.username || userWithDefaults.firstName || 'Warrior'}!
          </h2>
          <p className="text-gray-400">Ready to battle? Choose your difficulty and find an opponent.</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Left Column: Quick Play */}
          <div className="lg:col-span-2 space-y-6">
            <Card className="bg-gray-800 border-gray-700">
              <CardHeader>
                <CardTitle className="text-white flex items-center">
                  <Target className="h-5 w-5 mr-2 text-primary" />
                  Quick Battle
                </CardTitle>
                <CardDescription>
                  Jump into a match and test your DSA skills against other players
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-3 gap-4">
                  <Button
                    onClick={() => handleQuickPlay('easy')}
                    disabled={isJoining}
                    className="h-20 flex-col bg-green-600 hover:bg-green-700 border-green-500"
                  >
                    <Badge className="mb-2 bg-green-500">Easy</Badge>
                    <span className="text-xs">Basic problems</span>
                  </Button>
                  
                  <Button
                    onClick={() => handleQuickPlay('medium')}
                    disabled={isJoining}
                    className="h-20 flex-col bg-yellow-600 hover:bg-yellow-700 border-yellow-500"
                  >
                    <Badge className="mb-2 bg-yellow-500 text-black">Medium</Badge>
                    <span className="text-xs">Intermediate challenges</span>
                  </Button>
                  
                  <Button
                    onClick={() => handleQuickPlay('hard')}
                    disabled={isJoining}
                    className="h-20 flex-col bg-red-600 hover:bg-red-700 border-red-500"
                  >
                    <Badge className="mb-2 bg-red-500">Hard</Badge>
                    <span className="text-xs">Expert level</span>
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Recent Matches */}
            <Card className="bg-gray-800 border-gray-700">
              <CardHeader>
                <CardTitle className="text-white flex items-center">
                  <Clock className="h-5 w-5 mr-2 text-secondary" />
                  Recent Battles
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center text-gray-400 py-8">
                  <Target className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No recent battles found.</p>
                  <p className="text-sm">Start your first battle to see your match history here!</p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Column: Stats */}
          <div className="space-y-6">
            <Card className="bg-gray-800 border-gray-700">
              <CardHeader>
                <CardTitle className="text-white flex items-center">
                  <TrendingUp className="h-5 w-5 mr-2 text-success" />
                  Your Stats
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-gray-400">Current ELO</span>
                  <span className="text-2xl font-bold text-primary">{userWithDefaults.elo}</span>
                </div>
                
                <Separator className="bg-gray-600" />
                
                <div className="grid grid-cols-2 gap-4 text-center">
                  <div>
                    <div className="text-2xl font-bold text-success">{userWithDefaults.wins}</div>
                    <div className="text-xs text-gray-400">Wins</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-destructive">{userWithDefaults.losses}</div>
                    <div className="text-xs text-gray-400">Losses</div>
                  </div>
                </div>
                
                <Separator className="bg-gray-600" />
                
                <div className="text-center">
                  <div className="text-xl font-bold text-warning">{userWithDefaults.totalDamageDealt}</div>
                  <div className="text-xs text-gray-400">Total Damage Dealt</div>
                </div>
                
                <div className="text-center">
                  <div className="text-sm text-gray-400">Win Rate</div>
                  <div className="text-lg font-semibold text-white">
                    {userWithDefaults.wins + userWithDefaults.losses > 0
                      ? `${Math.round((userWithDefaults.wins / (userWithDefaults.wins + userWithDefaults.losses)) * 100)}%`
                      : '0%'
                    }
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card className="bg-gray-800 border-gray-700">
              <CardHeader>
                <CardTitle className="text-white text-sm">Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setLocation('/leaderboard')}
                  className="w-full justify-start border-gray-600 text-gray-300 hover:bg-gray-700"
                >
                  <Trophy className="h-4 w-4 mr-2" />
                  View Leaderboard
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full justify-start border-gray-600 text-gray-300 hover:bg-gray-700"
                  disabled
                >
                  <User className="h-4 w-4 mr-2" />
                  Profile Settings
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>

      <MatchmakingModal
        open={showMatchmaking}
        onClose={handleCancelMatchmaking}
        onMatchFound={handleMatchFound}
        difficulty={searchingDifficulty || undefined}
      />
    </div>
  );
}
