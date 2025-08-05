import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Play, Sword, Loader2 } from 'lucide-react';

interface CodeEditorProps {
  onSubmit: (code: string, language: string) => void;
  isSubmitting: boolean;
  disabled?: boolean;
}

export default function CodeEditor({ onSubmit, isSubmitting, disabled }: CodeEditorProps) {
  const [code, setCode] = useState(`# Definition for a binary tree node.
class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right

class Solution:
    def levelOrder(self, root):
        result = []
        if not root:
            return result
        
        # Your code here
        
        return result`);
  
  const [language, setLanguage] = useState('python');
  const [testResults, setTestResults] = useState<any>(null);

  const handleSubmit = () => {
    if (!code.trim() || disabled) return;
    onSubmit(code, language);
  };

  const handleRun = () => {
    // Mock test results
    setTestResults({
      passed: 2,
      total: 3,
      cases: [
        { id: 1, passed: true, time: '15ms' },
        { id: 2, passed: true, time: '12ms' },
        { id: 3, passed: false, error: 'Expected [[3],[9,20]], got [[3,9,20]]' },
      ]
    });
  };

  return (
    <Card className="bg-gray-800 border-gray-700">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <h3 className="font-semibold text-white">Code Editor</h3>
            <Select value={language} onValueChange={setLanguage}>
              <SelectTrigger className="w-32 bg-gray-700 border-gray-600">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="python">Python</SelectItem>
                <SelectItem value="javascript">JavaScript</SelectItem>
                <SelectItem value="cpp">C++</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleRun}
              className="border-gray-600 text-gray-300 hover:bg-gray-700"
              disabled={disabled}
            >
              <Play className="h-4 w-4 mr-2" />
              Run
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={isSubmitting || !code.trim() || disabled}
              className="bg-primary hover:bg-primary/90"
            >
              {isSubmitting ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Sword className="h-4 w-4 mr-2" />
              )}
              Submit Attack
            </Button>
          </div>
        </div>
      </CardHeader>
      
      <CardContent>
        {/* Code Editor Area */}
        <div className="relative">
          <textarea
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className="w-full h-80 bg-gray-900 text-gray-300 font-mono text-sm p-4 rounded-lg border border-gray-600 focus:border-primary focus:outline-none resize-none"
            placeholder="Write your solution here..."
            disabled={disabled}
            style={{ fontFamily: 'JetBrains Mono, monospace' }}
          />
          
          {/* Line numbers overlay - simplified */}
          <div className="absolute left-2 top-4 text-gray-500 text-sm font-mono pointer-events-none select-none">
            {code.split('\n').map((_, index) => (
              <div key={index} className="leading-5">
                {index + 1}
              </div>
            ))}
          </div>
        </div>
        
        {/* Test Results */}
        {testResults && (
          <div className="mt-4 p-4 bg-gray-900 rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-white">Test Results</span>
              <span className="text-xs text-gray-400">
                {testResults.passed}/{testResults.total} passed
              </span>
            </div>
            <div className="space-y-1 text-xs">
              {testResults.cases.map((testCase: any) => (
                <div key={testCase.id} className="flex items-center">
                  {testCase.passed ? (
                    <>
                      <span className="text-green-500 mr-2">✓</span>
                      <span className="text-gray-300">
                        Test case {testCase.id}: Passed ({testCase.time})
                      </span>
                    </>
                  ) : (
                    <>
                      <span className="text-red-500 mr-2">✗</span>
                      <span className="text-gray-300">
                        Test case {testCase.id}: Failed - {testCase.error}
                      </span>
                    </>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
