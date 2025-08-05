import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { CheckCircle, XCircle, Zap, AlertTriangle, Trophy, Shield } from "lucide-react";

interface Notification {
  id: string;
  type: 'success' | 'error' | 'damage' | 'warning' | 'victory' | 'defeat';
  title: string;
  description?: string;
  duration?: number;
}

interface BattleNotificationsProps {
  messages: any[];
  currentUserId: string;
}

export default function BattleNotifications({ messages, currentUserId }: BattleNotificationsProps) {
  const [notifications, setNotifications] = useState<Notification[]>([]);

  // Process incoming WebSocket messages into notifications
  useEffect(() => {
    messages.forEach((message) => {
      let notification: Notification | null = null;

      switch (message.type) {
        case 'submission_result':
          if (message.payload?.userId === currentUserId) {
            if (message.payload.status === 'correct') {
              notification = {
                id: `submission-${Date.now()}`,
                type: 'damage',
                title: 'Critical Hit!',
                description: `You dealt ${message.payload.damage || 0} damage!`,
                duration: 3000,
              };
            } else {
              notification = {
                id: `submission-${Date.now()}`,
                type: 'error',
                title: 'Submission Failed',
                description: message.payload.errorMessage || 'Your solution didn\'t pass all tests',
                duration: 4000,
              };
            }
          }
          break;

        case 'health_update':
          if (message.payload?.attackingPlayer && message.payload.attackingPlayer !== currentUserId) {
            notification = {
              id: `damage-${Date.now()}`,
              type: 'warning',
              title: 'Under Attack!',
              description: `You took ${message.payload.damageDealt || 0} damage!`,
              duration: 2500,
            };
          }
          break;

        case 'match_ended':
          notification = {
            id: `match-end-${Date.now()}`,
            type: message.payload.winnerId === currentUserId ? 'victory' : 'defeat',
            title: message.payload.winnerId === currentUserId ? 'Victory!' : 'Defeat',
            description: message.payload.winnerId === currentUserId 
              ? 'You are the champion!' 
              : 'Better luck next time!',
            duration: 5000,
          };
          break;

        case 'player_joined':
          notification = {
            id: `join-${Date.now()}`,
            type: 'success',
            title: 'Opponent Joined',
            description: 'The battle begins!',
            duration: 2000,
          };
          break;

        case 'player_left':
          if (message.userId !== currentUserId) {
            notification = {
              id: `leave-${Date.now()}`,
              type: 'warning',
              title: 'Opponent Disconnected',
              description: 'You win by forfeit!',
              duration: 4000,
            };
          }
          break;
      }

      if (notification) {
        setNotifications(prev => [...prev, notification]);
        
        // Auto-remove notification after duration
        setTimeout(() => {
          setNotifications(prev => prev.filter(n => n.id !== notification!.id));
        }, notification.duration || 3000);
      }
    });
  }, [messages, currentUserId]);

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'success':
        return <CheckCircle className="h-6 w-6" />;
      case 'error':
        return <XCircle className="h-6 w-6" />;
      case 'damage':
        return <Zap className="h-6 w-6" />;
      case 'warning':
        return <AlertTriangle className="h-6 w-6" />;
      case 'victory':
        return <Trophy className="h-6 w-6" />;
      case 'defeat':
        return <Shield className="h-6 w-6" />;
      default:
        return <CheckCircle className="h-6 w-6" />;
    }
  };

  const getNotificationStyles = (type: string) => {
    switch (type) {
      case 'success':
        return 'bg-success/90 border-success text-white';
      case 'error':
        return 'bg-destructive/90 border-destructive text-white';
      case 'damage':
        return 'bg-primary/90 border-primary text-white';
      case 'warning':
        return 'bg-warning/90 border-warning text-black';
      case 'victory':
        return 'bg-success/90 border-success text-white winner-glow';
      case 'defeat':
        return 'bg-destructive/90 border-destructive text-white';
      default:
        return 'bg-gray-800/90 border-gray-600 text-white';
    }
  };

  const dismissNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  return (
    <div className="fixed top-20 left-1/2 transform -translate-x-1/2 z-50 space-y-2 pointer-events-none">
      <AnimatePresence>
        {notifications.map((notification) => (
          <motion.div
            key={notification.id}
            initial={{ opacity: 0, y: -50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.9 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className={cn(
              "border rounded-lg shadow-2xl backdrop-blur-sm pointer-events-auto max-w-md mx-4",
              getNotificationStyles(notification.type)
            )}
          >
            <div className="px-6 py-4 flex items-start space-x-3">
              <div className="flex-shrink-0 mt-0.5">
                {getNotificationIcon(notification.type)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-semibold text-sm">
                  {notification.title}
                </div>
                {notification.description && (
                  <div className="text-sm opacity-90 mt-1">
                    {notification.description}
                  </div>
                )}
              </div>
              <button
                onClick={() => dismissNotification(notification.id)}
                className="flex-shrink-0 ml-2 opacity-70 hover:opacity-100 transition-opacity"
              >
                <XCircle className="h-4 w-4" />
              </button>
            </div>
            
            {/* Progress bar for duration */}
            <motion.div
              className="h-1 bg-black/20"
              initial={{ width: "100%" }}
              animate={{ width: "0%" }}
              transition={{ 
                duration: (notification.duration || 3000) / 1000,
                ease: "linear"
              }}
            />
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
