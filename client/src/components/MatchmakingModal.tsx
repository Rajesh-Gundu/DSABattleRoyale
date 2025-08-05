import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { useEnhancedMatchmaking } from '@/hooks/useMatch';
import { Loader2, Search, Users, X } from 'lucide-react';

interface MatchmakingModalProps {
  open: boolean;
  onClose: () => void;
  onMatchFound: (matchId: string) => void;
  difficulty?: string;
}

export default function MatchmakingModal({ open, onClose, onMatchFound, difficulty }: MatchmakingModalProps) {
  const [searchTime, setSearchTime] = useState(0);
  const [status, setStatus] = useState<'searching' | 'found' | 'error'>('searching');
  const { leaveQueue } = useEnhancedMatchmaking(onMatchFound);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (open && status === 'searching') {
      interval = setInterval(() => {
        setSearchTime(prev => prev + 1);
      }, 1000);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [open, status]);

  useEffect(() => {
    if (open) {
      setSearchTime(0);
      setStatus('searching');
    }
  }, [open]);

  const handleCancel = () => {
    leaveQueue();
    onClose();
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getSearchProgress = () => {
    // Simulate search progress
    return Math.min((searchTime / 30) * 100, 90);
  };

  const getStatusMessage = () => {
    if (searchTime < 5) return "Searching for opponents...";
    if (searchTime < 15) return "Expanding search criteria...";
    if (searchTime < 30) return "Looking for the perfect match...";
    return "This is taking longer than usual...";
  };

  return (
    <Dialog open={open} onOpenChange={() => {}}>
      <DialogContent className="sm:max-w-md bg-gray-800 border-gray-700">
        <DialogHeader>
          <DialogTitle className="text-white flex items-center">
            <Search className="h-5 w-5 mr-2 text-primary" />
            Finding Your Battle
          </DialogTitle>
        </DialogHeader>
        
        <div className="py-6 space-y-6">
          {/* Status */}
          <div className="text-center">
            <div className="relative mx-auto w-20 h-20 mb-4">
              <div className="absolute inset-0 border-4 border-gray-600 rounded-full"></div>
              <div className="absolute inset-0 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
              <div className="absolute inset-0 flex items-center justify-center">
                <Users className="h-8 w-8 text-primary" />
              </div>
            </div>
            
            <h3 className="text-lg font-semibold text-white mb-2">
              {getStatusMessage()}
            </h3>
            
            <div className="flex justify-center space-x-2 mb-4">
              <Badge variant="outline" className="border-gray-600 text-gray-300">
                <Loader2 className="h-3 w-3 mr-1 animate-spin" />
                Searching
              </Badge>
              {difficulty && (
                <Badge 
                  variant="outline" 
                  className={`border-gray-600 ${
                    difficulty === 'easy' ? 'text-green-400 border-green-600' :
                    difficulty === 'medium' ? 'text-yellow-400 border-yellow-600' :
                    difficulty === 'hard' ? 'text-red-400 border-red-600' :
                    'text-gray-300'
                  }`}
                >
                  {difficulty.charAt(0).toUpperCase() + difficulty.slice(1)}
                </Badge>
              )}
              <Badge variant="outline" className="border-gray-600 text-gray-300">
                {formatTime(searchTime)}
              </Badge>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm text-gray-400">
              <span>Match Progress</span>
              <span>{Math.round(getSearchProgress())}%</span>
            </div>
            <Progress 
              value={getSearchProgress()} 
              className="h-2 bg-gray-700"
            />
          </div>

          {/* Search Tips */}
          <div className="bg-gray-700/50 rounded-lg p-4">
            <h4 className="text-sm font-medium text-white mb-2">While you wait:</h4>
            <ul className="text-xs text-gray-400 space-y-1">
              <li>• We're matching you with players of similar skill</li>
              <li>• Peak hours have faster matchmaking</li>
              <li>• Practice your favorite algorithms</li>
            </ul>
          </div>

          {/* Estimated Wait Time */}
          <div className="text-center">
            <div className="text-xs text-gray-500">
              Estimated wait time: 
              <span className="text-primary font-medium ml-1">
                {searchTime < 10 ? "< 30 seconds" : 
                 searchTime < 30 ? "1-2 minutes" : 
                 "2-5 minutes"}
              </span>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex space-x-3">
          <Button
            variant="outline"
            onClick={handleCancel}
            className="flex-1 border-gray-600 text-gray-300 hover:bg-gray-700"
          >
            <X className="h-4 w-4 mr-2" />
            Cancel Search
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
