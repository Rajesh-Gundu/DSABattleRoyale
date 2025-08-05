import { Progress } from "@/components/ui/progress";
import { Card, CardContent } from "@/components/ui/card";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

interface Player {
  id: string;
  username: string;
  health: number;
  maxHealth?: number;
}

interface HealthBarsProps {
  player1: Player;
  player2: Player;
  matchTimer?: string;
  onHealthChange?: (player1Health: number, player2Health: number) => void;
}

export function HealthBars({ player1, player2, matchTimer, onHealthChange }: HealthBarsProps) {
  const [animatingHealth, setAnimatingHealth] = useState<{ player1: boolean; player2: boolean }>({
    player1: false,
    player2: false,
  });

  const player1Health = Math.max(0, player1.health);
  const player2Health = Math.max(0, player2.health);
  const player1MaxHealth = player1.maxHealth || 100;
  const player2MaxHealth = player2.maxHealth || 100;
  const player1Percentage = (player1Health / player1MaxHealth) * 100;
  const player2Percentage = (player2Health / player2MaxHealth) * 100;

  useEffect(() => {
    onHealthChange?.(player1Health, player2Health);
  }, [player1Health, player2Health, onHealthChange]);

  const getHealthColor = (percentage: number) => {
    if (percentage > 60) return "hsl(142, 76%, 36%)"; // Green
    if (percentage > 30) return "hsl(45, 93%, 47%)"; // Yellow
    return "hsl(0, 84%, 60%)"; // Red
  };

  const animateHealthChange = (playerId: 'player1' | 'player2') => {
    setAnimatingHealth(prev => ({ ...prev, [playerId]: true }));
    setTimeout(() => {
      setAnimatingHealth(prev => ({ ...prev, [playerId]: false }));
    }, 300);
  };

  useEffect(() => {
    animateHealthChange('player1');
  }, [player1Health]);

  useEffect(() => {
    animateHealthChange('player2');
  }, [player2Health]);

  return (
    <Card className="battle-glow bg-gray-800 border-gray-700">
      <CardContent className="p-6">
        <h3 className="text-lg font-semibold mb-4 text-center text-gray-50">Battle Status</h3>
        
        {/* Player 1 Health */}
        <div className="mb-6">
          <div className="flex justify-between items-center mb-2">
            <span className="font-medium text-sm text-gray-100">{player1.username}</span>
            <span className="text-xs text-gray-400">{player1Health} HP</span>
          </div>
          <div className={cn(
            "relative",
            animatingHealth.player1 && "animate-pulse"
          )}>
            <Progress 
              value={player1Percentage} 
              className="h-4 bg-gray-700"
              style={{
                background: 'rgb(55, 65, 81)',
              }}
            />
            <div 
              className="absolute inset-0 h-4 rounded-full transition-all duration-500 health-pulse"
              style={{
                width: `${player1Percentage}%`,
                background: `linear-gradient(to right, ${getHealthColor(player1Percentage)}, ${getHealthColor(player1Percentage)}dd)`,
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-r from-transparent to-white opacity-20 rounded-full h-4"></div>
          </div>
        </div>
        
        {/* VS Indicator */}
        <div className="text-center mb-6">
          <span className="text-2xl font-bold text-secondary">VS</span>
        </div>
        
        {/* Player 2 Health */}
        <div className="mb-4">
          <div className="flex justify-between items-center mb-2">
            <span className="font-medium text-sm text-gray-100">{player2.username}</span>
            <span className="text-xs text-gray-400">{player2Health} HP</span>
          </div>
          <div className={cn(
            "relative",
            animatingHealth.player2 && "animate-pulse"
          )}>
            <Progress 
              value={player2Percentage} 
              className="h-4 bg-gray-700"
            />
            <div 
              className="absolute inset-0 h-4 rounded-full transition-all duration-500"
              style={{
                width: `${player2Percentage}%`,
                background: `linear-gradient(to right, ${getHealthColor(player2Percentage)}, ${getHealthColor(player2Percentage)}dd)`,
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-r from-transparent to-white opacity-20 rounded-full h-4"></div>
          </div>
        </div>
        
        {/* Match Timer */}
        {matchTimer && (
          <div className="text-center mt-6 p-3 bg-gray-700 rounded-lg">
            <div className="text-2xl font-mono font-bold text-primary">{matchTimer}</div>
            <div className="text-xs text-gray-400">Time Remaining</div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
