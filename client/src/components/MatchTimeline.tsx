import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Check, X, Clock, Zap, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Submission } from "@shared/schema";

interface MatchTimelineProps {
  submissions: Submission[];
  currentUserId?: string;
  matchStats?: {
    yourDamage: number;
    opponentDamage: number;
    accuracy: number;
    avgTime: number;
  };
}

export function MatchTimeline({ submissions, currentUserId, matchStats }: MatchTimelineProps) {
  const sortedSubmissions = [...submissions].sort((a, b) => 
    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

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

  const getStatusColor = (status: string, isOwnSubmission: boolean) => {
    const baseColor = isOwnSubmission ? "text-primary" : "text-secondary";
    
    switch (status) {
      case 'correct':
        return "text-green-400";
      case 'wrong':
        return "text-red-400";
      case 'error':
        return "text-orange-400";
      case 'timeout':
        return "text-yellow-400";
      default:
        return baseColor;
    }
  };

  return (
    <div className="space-y-4">
      <Card className="bg-gray-800 border-gray-700">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg font-semibold text-gray-50">Match Timeline</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {sortedSubmissions.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Clock className="w-8 h-8 mx-auto mb-2 opacity-50" />
              <p className="text-sm">No submissions yet</p>
            </div>
          ) : (
            sortedSubmissions.map((submission, index) => {
              const isOwnSubmission = submission.userId === currentUserId;
              const statusColor = getStatusColor(submission.status, isOwnSubmission);
              
              return (
                <div key={submission.id || index} className="bg-gray-700 p-3 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-2">
                      {getStatusIcon(submission.status)}
                      <span className={cn("font-medium text-sm", statusColor)}>
                        {isOwnSubmission ? 'You' : 'Opponent'}
                      </span>
                    </div>
                    <span className="text-xs text-gray-400">{formatTimeAgo(submission.createdAt)}</span>
                  </div>
                  
                  <div className="text-xs space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-300">
                        {submission.status === 'correct' ? '✅ Correct solution' : 
                         submission.status === 'wrong' ? '❌ Wrong Answer' :
                         submission.status === 'error' ? '💥 Runtime Error' :
                         '⏱️ Time Limit Exceeded'}
                      </span>
                      <Badge variant="outline" size="sm" className="text-xs">
                        {submission.language}
                      </Badge>
                    </div>
                    
                    {submission.status === 'correct' && submission.damageDealt > 0 && (
                      <div className="text-green-400 flex items-center">
                        <Zap className="w-3 h-3 mr-1" />
                        Damage dealt: {submission.damageDealt} HP
                      </div>
                    )}
                    
                    {submission.status === 'wrong' && (
                      <div className="text-red-400">
                        Health lost: 10 HP
                      </div>
                    )}
                    
                    {submission.timeTaken && (
                      <div className="text-gray-400 flex items-center">
                        <Clock className="w-3 h-3 mr-1" />
                        Time: {(submission.timeTaken / 1000).toFixed(2)}s
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </CardContent>
      </Card>

      {/* Quick Stats */}
      {matchStats && (
        <Card className="bg-gray-800 border-gray-700">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-medium text-gray-50 flex items-center">
              <TrendingUp className="w-4 h-4 mr-2" />
              Quick Stats
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="text-center p-2 bg-gray-700 rounded">
                <div className="font-semibold text-primary text-lg">{matchStats.yourDamage}</div>
                <div className="text-gray-400">Your Damage</div>
              </div>
              <div className="text-center p-2 bg-gray-700 rounded">
                <div className="font-semibold text-secondary text-lg">{matchStats.opponentDamage}</div>
                <div className="text-gray-400">Opponent Damage</div>
              </div>
              <div className="text-center p-2 bg-gray-700 rounded">
                <div className="font-semibold text-green-400 text-lg">{matchStats.accuracy}%</div>
                <div className="text-gray-400">Accuracy</div>
              </div>
              <div className="text-center p-2 bg-gray-700 rounded">
                <div className="font-semibold text-yellow-400 text-lg">{matchStats.avgTime}s</div>
                <div className="text-gray-400">Avg Time</div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
