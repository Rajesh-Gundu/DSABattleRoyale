import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

interface HealthBarProps {
  player: {
    username: string;
    health: number;
    maxHealth: number;
    isCurrentPlayer: boolean;
  };
}

export default function HealthBar({ player }: HealthBarProps) {
  const [prevHealth, setPrevHealth] = useState(player.health);
  const [showDamage, setShowDamage] = useState(false);
  
  const healthPercentage = (player.health / player.maxHealth) * 100;
  
  useEffect(() => {
    if (player.health < prevHealth) {
      setShowDamage(true);
      setTimeout(() => setShowDamage(false), 800);
    }
    setPrevHealth(player.health);
  }, [player.health, prevHealth]);
  
  const getHealthColor = () => {
    if (healthPercentage > 60) return 'from-green-500 to-emerald-400';
    if (healthPercentage > 30) return 'from-yellow-500 to-orange-400';
    return 'from-red-500 to-red-400';
  };
  
  return (
    <div className="relative">
      <div className="flex justify-between items-center mb-2">
        <span className={`font-medium text-sm ${
          player.isCurrentPlayer ? 'text-primary' : 'text-secondary'
        }`}>
          {player.username}
        </span>
        <span className="text-xs text-gray-400">
          {player.health} HP
        </span>
      </div>
      
      <div className="relative w-full bg-gray-700 rounded-full h-4 overflow-hidden">
        <motion.div
          className={`h-4 rounded-full bg-gradient-to-r ${getHealthColor()}`}
          initial={{ width: `${healthPercentage}%` }}
          animate={{ width: `${healthPercentage}%` }}
          transition={{ duration: 0.5, ease: "easeOut" }}
        />
        
        {/* Shine effect */}
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white to-transparent opacity-20 rounded-full" />
        
        {/* Damage flash effect */}
        {showDamage && (
          <motion.div
            className="absolute inset-0 bg-red-500 rounded-full"
            initial={{ opacity: 0.8 }}
            animate={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          />
        )}
      </div>
      
      {/* Pulse animation for low health */}
      {healthPercentage <= 20 && (
        <motion.div
          className="absolute inset-0 border-2 border-red-500 rounded-lg pointer-events-none"
          animate={{ opacity: [0, 0.5, 0] }}
          transition={{ duration: 1, repeat: Infinity }}
        />
      )}
    </div>
  );
}
