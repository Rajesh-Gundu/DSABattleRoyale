import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Lightbulb } from 'lucide-react';
import { Problem } from '@shared/schema';

interface ProblemStatementProps {
  problem: Problem;
}

export default function ProblemStatement({ problem }: ProblemStatementProps) {
  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty.toLowerCase()) {
      case 'easy':
        return 'bg-green-600 hover:bg-green-700';
      case 'medium':
        return 'bg-yellow-600 hover:bg-yellow-700';
      case 'hard':
        return 'bg-red-600 hover:bg-red-700';
      default:
        return 'bg-gray-600 hover:bg-gray-700';
    }
  };

  const examples = problem.examples as any[] || [];

  return (
    <Card className="bg-gray-800 border-gray-700">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-xl text-white">{problem.title}</CardTitle>
          <div className="flex items-center space-x-2">
            <Badge className={`${getDifficultyColor(problem.difficulty)} text-white capitalize`}>
              {problem.difficulty}
            </Badge>
            <Button
              variant="ghost"
              size="sm"
              className="text-yellow-500 hover:text-yellow-400 hover:bg-yellow-500/10"
            >
              <Lightbulb className="h-4 w-4 mr-2" />
              Hint (3 left)
            </Button>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        <div className="text-gray-300 text-sm leading-relaxed">
          {problem.description.split('\n').map((paragraph, index) => (
            <p key={index} className="mb-3 last:mb-0">
              {paragraph}
            </p>
          ))}
        </div>
        
        {examples.length > 0 && (
          <div>
            <h4 className="text-sm font-medium text-gray-200 mb-3">Examples:</h4>
            <div className="space-y-3">
              {examples.map((example, index) => (
                <div key={index} className="bg-gray-900 p-4 rounded-lg">
                  <div className="font-mono text-xs text-gray-300">
                    <div className="mb-2">
                      <span className="text-blue-400">Input:</span> {JSON.stringify(example.input)}
                    </div>
                    <div className="mb-2">
                      <span className="text-green-400">Output:</span> {JSON.stringify(example.output)}
                    </div>
                    {example.explanation && (
                      <div className="text-gray-400 text-xs mt-2">
                        <span className="text-yellow-400">Explanation:</span> {example.explanation}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
        
        {problem.constraints && (
          <div>
            <h4 className="text-sm font-medium text-gray-200 mb-2">Constraints:</h4>
            <div className="text-xs text-gray-400 bg-gray-900 p-3 rounded">
              {problem.constraints.split('\n').map((constraint, index) => (
                <div key={index}>{constraint}</div>
              ))}
            </div>
          </div>
        )}
        
        {problem.tags && Array.isArray(problem.tags) && problem.tags.length > 0 && (
          <div>
            <h4 className="text-sm font-medium text-gray-200 mb-2">Tags:</h4>
            <div className="flex flex-wrap gap-2">
              {(problem.tags as string[]).map((tag, index) => (
                <Badge key={index} variant="outline" className="text-xs border-gray-600 text-gray-400">
                  {tag}
                </Badge>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
