import { useQuery } from '@tanstack/react-query';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ArrowLeft, Trophy, Medal, Award, Crown, User } from 'lucide-react';

export default function Leaderboard() {
  const [, setLocation] = useLocation();
  
  const { data: leaderboard = [], isLoading } = useQuery({
    queryKey: ['/api/leaderboard'],
  });

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Crown className="h-5 w-5 text-yellow-500" />;
      case 2:
        return <Medal className="h-5 w-5 text-gray-400" />;
      case 3:
        return <Award className="h-5 w-5 text-amber-600" />;
      default:
        return <span className="text-lg font-bold text-gray-400">#{rank}</span>;
    }
  };

  const getRankBadgeColor = (rank: number) => {
    if (rank <= 3) return 'bg-gradient-to-r from-yellow-500 to-amber-500';
    if (rank <= 10) return 'bg-gradient-to-r from-purple-500 to-indigo-500';
    if (rank <= 50) return 'bg-gradient-to-r from-blue-500 to-cyan-500';
    return 'bg-gradient-to-r from-gray-500 to-gray-600';
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-white text-lg">Loading leaderboard...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900">
      {/* Header */}
      <header className="bg-gray-800 border-b border-gray-700 px-6 py-4">
        <div className="flex items-center justify-between max-w-7xl mx-auto">
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              onClick={() => setLocation('/')}
              className="text-gray-400 hover:text-white"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Home
            </Button>
            <h1 className="text-2xl font-bold text-white flex items-center">
              <Trophy className="h-6 w-6 mr-2 text-primary" />
              Global Leaderboard
            </h1>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto p-6">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-white mb-2">Top Coding Warriors</h2>
          <p className="text-gray-400">
            Compete against the best DSA fighters and climb the ranks!
          </p>
        </div>

        {/* Top 3 Podium */}
        {leaderboard.length >= 3 && (
          <div className="grid md:grid-cols-3 gap-4 mb-8">
            {/* 2nd Place */}
            <Card className="bg-gradient-to-br from-gray-700 to-gray-800 border-gray-600 order-1 md:order-1">
              <CardContent className="pt-6 text-center">
                <div className="mb-4">
                  <Medal className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                  <Badge className="bg-gray-500">2nd Place</Badge>
                </div>
                <Avatar className="h-16 w-16 mx-auto mb-3">
                  <AvatarImage src={leaderboard[1]?.profileImageUrl || undefined} />
                  <AvatarFallback><User className="h-8 w-8" /></AvatarFallback>
                </Avatar>
                <h3 className="font-bold text-white mb-1">
                  {leaderboard[1]?.username || leaderboard[1]?.email}
                </h3>
                <p className="text-2xl font-bold text-primary">{leaderboard[1]?.elo}</p>
                <p className="text-xs text-gray-400">
                  {leaderboard[1]?.wins}W / {leaderboard[1]?.losses}L
                </p>
              </CardContent>
            </Card>

            {/* 1st Place */}
            <Card className="bg-gradient-to-br from-yellow-500/20 to-amber-500/20 border-yellow-500/30 order-2 md:order-2 md:-mt-4">
              <CardContent className="pt-6 text-center">
                <div className="mb-4">
                  <Crown className="h-16 w-16 text-yellow-500 mx-auto mb-2" />
                  <Badge className="bg-gradient-to-r from-yellow-500 to-amber-500">Champion</Badge>
                </div>
                <Avatar className="h-20 w-20 mx-auto mb-3 ring-4 ring-yellow-500/50">
                  <AvatarImage src={leaderboard[0]?.profileImageUrl || undefined} />
                  <AvatarFallback><User className="h-10 w-10" /></AvatarFallback>
                </Avatar>
                <h3 className="font-bold text-white mb-1 text-lg">
                  {leaderboard[0]?.username || leaderboard[0]?.email}
                </h3>
                <p className="text-3xl font-bold text-yellow-500">{leaderboard[0]?.elo}</p>
                <p className="text-sm text-gray-400">
                  {leaderboard[0]?.wins}W / {leaderboard[0]?.losses}L
                </p>
              </CardContent>
            </Card>

            {/* 3rd Place */}
            <Card className="bg-gradient-to-br from-amber-600/20 to-orange-600/20 border-amber-600/30 order-3 md:order-3">
              <CardContent className="pt-6 text-center">
                <div className="mb-4">
                  <Award className="h-12 w-12 text-amber-600 mx-auto mb-2" />
                  <Badge className="bg-amber-600">3rd Place</Badge>
                </div>
                <Avatar className="h-16 w-16 mx-auto mb-3">
                  <AvatarImage src={leaderboard[2]?.profileImageUrl || undefined} />
                  <AvatarFallback><User className="h-8 w-8" /></AvatarFallback>
                </Avatar>
                <h3 className="font-bold text-white mb-1">
                  {leaderboard[2]?.username || leaderboard[2]?.email}
                </h3>
                <p className="text-2xl font-bold text-primary">{leaderboard[2]?.elo}</p>
                <p className="text-xs text-gray-400">
                  {leaderboard[2]?.wins}W / {leaderboard[2]?.losses}L
                </p>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Full Leaderboard */}
        <Card className="bg-gray-800 border-gray-700">
          <CardHeader>
            <CardTitle className="text-white">Complete Rankings</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-gray-700">
              {leaderboard.map((player: any, index: number) => {
                const rank = index + 1;
                return (
                  <div
                    key={player.id}
                    className="flex items-center justify-between p-4 hover:bg-gray-700/50 transition-colors"
                  >
                    <div className="flex items-center space-x-4">
                      <div className="w-12 text-center">
                        {getRankIcon(rank)}
                      </div>
                      
                      <Avatar className="h-10 w-10">
                        <AvatarImage src={player.profileImageUrl || undefined} />
                        <AvatarFallback><User className="h-5 w-5" /></AvatarFallback>
                      </Avatar>
                      
                      <div>
                        <div className="font-medium text-white">
                          {player.username || player.email}
                        </div>
                        <div className="text-sm text-gray-400">
                          {player.wins}W / {player.losses}L
                          {player.totalDamageDealt > 0 && (
                            <span className="ml-2">• {player.totalDamageDealt} DMG</span>
                          )}
                        </div>
                      </div>
                    </div>
                    
                    <div className="text-right">
                      <div className="text-lg font-bold text-primary">
                        {player.elo}
                      </div>
                      <Badge className={`text-xs ${getRankBadgeColor(rank)}`}>
                        #{rank}
                      </Badge>
                    </div>
                  </div>
                );
              })}
            </div>
            
            {leaderboard.length === 0 && (
              <div className="text-center py-8 text-gray-400">
                <Trophy className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No players found on the leaderboard yet.</p>
                <p className="text-sm">Be the first to battle and claim your spot!</p>
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
