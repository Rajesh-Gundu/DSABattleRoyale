import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Check, X, Clock, Zap, TrendingUp, Activity } from 'lucide-react';
import { cn } from '@/lib/utils';

interface MatchSidebarProps {
  matchId?: string;
  className?: string;
}

export default function MatchSidebar({ matchId, className }: MatchSidebarProps) {
  const { data: submissions = [] } = useQuery({
    queryKey: ['/api/matches', matchId, 'submissions'],
    enabled: !!matchId,
    refetchInterval: 2000,
  });

  const formatTimeAgo = (timestamp: string | Date) => {
    const now = new Date();
    const submissionTime = new Date(timestamp);
    const diffInSeconds = Math.floor((now.getTime() - submissionTime.getTime()) / 1000);
    
    if (diffInSeconds < 60) return `${diffInSeconds}s ago`;
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
    return `${Math.floor(diffInSeconds / 3600)}h ago`;
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'correct':
        return <Check className="w-4 h-4 text-green-400" />;
      case 'wrong':
        return <X className="w-4 h-4 text-red-400" />;
      case 'error':
        return <X className="w-4 h-4 text-orange-400" />;
      case 'timeout':
        return <Clock className="w-4 h-4 text-yellow-400" />;
      default:
        return <Clock className="w-4 h-4 text-gray-400" />;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'correct':
        return '✅ Correct solution';
      case 'wrong':
        return '❌ Wrong Answer';
      case 'error':
        return '💥 Runtime Error';
      case 'timeout':
        return '⏱️ Time Limit Exceeded';
      default:
        return '⏳ Processing...';
    }
  };

  // Calculate quick stats from submissions
  const playerStats = submissions.reduce((stats, sub: any) => {
    if (sub.status === 'correct') {
      stats.totalDamage += sub.damage || 0;
      stats.correctSubmissions += 1;
    }
    stats.totalSubmissions += 1;
    return stats;
  }, { totalDamage: 0, correctSubmissions: 0, totalSubmissions: 0 });

  const accuracy = playerStats.totalSubmissions > 0 
    ? Math.round((playerStats.correctSubmissions / playerStats.totalSubmissions) * 100)
    : 0;

  const avgTime = submissions.length > 0
    ? submissions.reduce((sum: number, sub: any) => sum + (sub.executionTime || 0), 0) / submissions.length / 1000
    : 0;

  return (
    <aside className={cn("fixed right-0 top-20 bottom-0 w-80 bg-gray-800 border-l border-gray-700 p-4 overflow-y-auto", className)}>
      <div className="space-y-4">
        <Card className="bg-gray-700 border-gray-600">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg font-semibold text-gray-50 flex items-center">
              <Activity className="w-5 h-5 mr-2" />
              Match Timeline
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-64">
              <div className="space-y-3">
                {submissions.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <Clock className="w-8 h-8 mx-auto mb-2 opacity-50" />
                    <p className="text-sm">No submissions yet</p>
                  </div>
                ) : (
                  submissions.slice(-10).reverse().map((submission: any, index) => (
                    <div key={submission.id || index} className="bg-gray-600 p-3 rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center space-x-2">
                          {getStatusIcon(submission.status)}
                          <span className="font-medium text-sm text-white">
                            Player {submission.userId}
                          </span>
                        </div>
                        <span className="text-xs text-gray-400">
                          {formatTimeAgo(submission.submittedAt)}
                        </span>
                      </div>
                      
                      <div className="text-xs space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="text-gray-300">
                            {getStatusText(submission.status)}
                          </span>
                          <Badge variant="outline" className="text-xs border-gray-500">
                            {submission.language}
                          </Badge>
                        </div>
                        
                        {submission.status === 'correct' && submission.damage > 0 && (
                          <div className="text-green-400 flex items-center">
                            <Zap className="w-3 h-3 mr-1" />
                            Damage dealt: {submission.damage} HP
                          </div>
                        )}
                        
                        {submission.status === 'wrong' && (
                          <div className="text-red-400">
                            Health lost: 15 HP
                          </div>
                        )}
                        
                        {submission.executionTime && (
                          <div className="text-gray-400 flex items-center">
                            <Clock className="w-3 h-3 mr-1" />
                            Time: {(submission.executionTime / 1000).toFixed(2)}s
                          </div>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>

        {/* Quick Stats */}
        <Card className="bg-gray-700 border-gray-600">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-medium text-gray-50 flex items-center">
              <TrendingUp className="w-4 h-4 mr-2" />
              Match Stats
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="text-center p-2 bg-gray-600 rounded">
                <div className="font-semibold text-primary text-lg">{playerStats.totalDamage}</div>
                <div className="text-gray-400">Total Damage</div>
              </div>
              <div className="text-center p-2 bg-gray-600 rounded">
                <div className="font-semibold text-secondary text-lg">{playerStats.correctSubmissions}</div>
                <div className="text-gray-400">Correct Solutions</div>
              </div>
              <div className="text-center p-2 bg-gray-600 rounded">
                <div className="font-semibold text-success text-lg">{accuracy}%</div>
                <div className="text-gray-400">Accuracy</div>
              </div>
              <div className="text-center p-2 bg-gray-600 rounded">
                <div className="font-semibold text-warning text-lg">{avgTime.toFixed(1)}s</div>
                <div className="text-gray-400">Avg Time</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </aside>
  );
}
