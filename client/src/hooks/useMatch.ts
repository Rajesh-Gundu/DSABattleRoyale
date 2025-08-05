import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';

export function useMatch(matchId: string | undefined) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  // Get match state
  const { data: match, isLoading: matchLoading } = useQuery({
    queryKey: ['/api/matches', matchId],
    enabled: !!matchId,
    refetchInterval: 2000, // Poll every 2 seconds for live updates
  });
  
  // Get problem
  const { data: problem, isLoading: problemLoading } = useQuery({
    queryKey: ['/api/matches', matchId, 'problem'],
    enabled: !!matchId,
  });
  
  // Get chat messages
  const { data: chatMessages = [] } = useQuery({
    queryKey: ['/api/matches', matchId, 'chat'],
    enabled: !!matchId,
    refetchInterval: 1000,
  });
  
  // Submit code mutation
  const submitCodeMutation = useMutation({
    mutationFn: async ({ code, language }: { code: string; language: string }) => {
      const response = await apiRequest('POST', `/api/matches/${matchId}/submit`, {
        code,
        language,
      });
      return response.json();
    },
    onSuccess: (data) => {
      if (data.success) {
        // Invalidate match state to get updated health/stats
        queryClient.invalidateQueries({ queryKey: ['/api/matches', matchId] });
        
        const result = data.result;
        if (result.status === 'correct') {
          toast({
            title: "Attack Successful!",
            description: `You dealt ${result.damage} damage to your opponent!`,
            variant: "default",
          });
        } else {
          toast({
            title: "Submission Failed",
            description: result.errorMessage || "Your solution didn't pass all test cases.",
            variant: "destructive",
          });
        }
      } else {
        toast({
          title: "Submission Error",
          description: data.error || "Failed to submit code.",
          variant: "destructive",
        });
      }
    },
    onError: (error) => {
      toast({
        title: "Submission Error",
        description: "Failed to submit code. Please try again.",
        variant: "destructive",
      });
    },
  });
  
  return {
    match,
    problem,
    chatMessages,
    isLoading: matchLoading || problemLoading,
    submitCode: submitCodeMutation.mutate,
    isSubmitting: submitCodeMutation.isPending,
  };
}

export function useMatchmaking() {
  const { toast } = useToast();
  
  const joinQueueMutation = useMutation({
    mutationFn: async (difficulty: string) => {
      const response = await apiRequest('POST', '/api/matchmaking/join', { difficulty });
      return response.json();
    },
    onSuccess: (data) => {
      if (data.success) {
        toast({
          title: "Match Found!",
          description: "Redirecting to battle...",
          variant: "default",
        });
        // Redirect to match will be handled by the component
      } else {
        toast({
          title: "Searching for Opponent",
          description: data.message,
          variant: "default",
        });
      }
    },
    onError: () => {
      toast({
        title: "Matchmaking Failed",
        description: "Failed to join matchmaking queue.",
        variant: "destructive",
      });
    },
  });
  
  const leaveQueueMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest('POST', '/api/matchmaking/leave', {});
      return response.json();
    },
  });
  
  return {
    joinQueue: joinQueueMutation.mutate,
    leaveQueue: leaveQueueMutation.mutate,
    isJoining: joinQueueMutation.isPending,
    isLeaving: leaveQueueMutation.isPending,
  };
}

export function useEnhancedMatchmaking(onMatchFound: (matchId: string) => void) {
  const { toast } = useToast();
  let retryInterval: NodeJS.Timeout | null = null;
  
  const joinQueueMutation = useMutation({
    mutationFn: async (difficulty: string) => {
      const response = await apiRequest('POST', '/api/matchmaking/join', { difficulty });
      return response.json();
    },
    onSuccess: (data, difficulty) => {
      if (data.success && data.matchId) {
        // Match found immediately
        if (retryInterval) {
          clearInterval(retryInterval);
          retryInterval = null;
        }
        toast({
          title: "Match Found!",
          description: "Battle begins now!",
          variant: "default",
        });
        onMatchFound(data.matchId);
      } else {
        // Added to queue, start auto-retry
        toast({
          title: "Searching for Opponent",
          description: "Looking for a worthy opponent...",
          variant: "default",
        });
        
        // Auto-retry every 3 seconds for faster matching
        if (retryInterval) clearInterval(retryInterval);
        retryInterval = setInterval(async () => {
          try {
            const retryResponse = await apiRequest('POST', '/api/matchmaking/join', { difficulty });
            const retryData = await retryResponse.json();
            
            if (retryData.success && retryData.matchId) {
              clearInterval(retryInterval!);
              retryInterval = null;
              toast({
                title: "Match Found!",
                description: "Battle begins now!",
                variant: "default",
              });
              onMatchFound(retryData.matchId);
            }
          } catch (error) {
            console.log('Retry failed, continuing search...');
          }
        }, 3000);
      }
    },
    onError: () => {
      if (retryInterval) {
        clearInterval(retryInterval);
        retryInterval = null;
      }
      toast({
        title: "Matchmaking Failed",
        description: "Failed to join matchmaking queue.",
        variant: "destructive",
      });
    },
  });
  
  const leaveQueueMutation = useMutation({
    mutationFn: async () => {
      // Clear retry interval when leaving
      if (retryInterval) {
        clearInterval(retryInterval);
        retryInterval = null;
      }
      const response = await apiRequest('POST', '/api/matchmaking/leave', {});
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Left Queue",
        description: "Matchmaking cancelled.",
        variant: "default",
      });
    },
  });
  
  return {
    joinQueue: joinQueueMutation.mutate,
    leaveQueue: leaveQueueMutation.mutate,
    isJoining: joinQueueMutation.isPending,
    isLeaving: leaveQueueMutation.isPending,
  };
}
