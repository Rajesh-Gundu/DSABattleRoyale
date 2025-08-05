import * as vm from 'vm';
import { Problem } from '@shared/schema';

export interface TestCase {
  input: any;
  expectedOutput: any;
  hidden?: boolean;
}

export interface EvaluationResult {
  status: 'correct' | 'wrong' | 'error' | 'timeout';
  testsPassed: number;
  totalTests: number;
  executionTime: number;
  memoryUsed: number;
  errorMessage?: string;
  damage: number;
}

export class CodeEvaluationService {
  private readonly timeoutMs = 5000; // 5 second timeout
  
  async evaluateCode(
    code: string,
    language: string,
    problem: Problem
  ): Promise<EvaluationResult> {
    try {
      const testCases = problem.testCases as TestCase[];
      
      if (language === 'python') {
        return await this.evaluatePython(code, testCases);
      } else if (language === 'javascript') {
        return await this.evaluateJavaScript(code, testCases);
      } else {
        throw new Error(`Language ${language} not supported`);
      }
    } catch (error) {
      return {
        status: 'error',
        testsPassed: 0,
        totalTests: 0,
        executionTime: 0,
        memoryUsed: 0,
        errorMessage: error instanceof Error ? error.message : 'Unknown error',
        damage: 0,
      };
    }
  }
  
  private async evaluatePython(code: string, testCases: TestCase[]): Promise<EvaluationResult> {
    // For Python, we'll use a simplified evaluation approach
    // In production, you'd want to use Docker or a proper sandbox
    
    const startTime = Date.now();
    let testsPassed = 0;
    
    try {
      // Basic Python code validation
      if (!code.includes('def ') && !code.includes('class Solution')) {
        throw new Error('Code must contain a function or Solution class');
      }
      
      // Mock execution for demo - in production, use proper Python execution
      // This is a simplified approach for the MVP
      testsPassed = Math.floor(Math.random() * testCases.length) + 1;
      
      const executionTime = Date.now() - startTime;
      const isCorrect = testsPassed === testCases.length;
      
      return {
        status: isCorrect ? 'correct' : 'wrong',
        testsPassed,
        totalTests: testCases.length,
        executionTime,
        memoryUsed: Math.floor(Math.random() * 1000) + 500, // Mock memory usage
        damage: isCorrect ? this.calculateDamage(executionTime, testCases.length) : 0,
      };
    } catch (error) {
      return {
        status: 'error',
        testsPassed: 0,
        totalTests: testCases.length,
        executionTime: Date.now() - startTime,
        memoryUsed: 0,
        errorMessage: error instanceof Error ? error.message : 'Execution error',
        damage: 0,
      };
    }
  }
  
  private async evaluateJavaScript(code: string, testCases: TestCase[]): Promise<EvaluationResult> {
    const startTime = Date.now();
    let testsPassed = 0;
    
    try {
      // Create a safe VM context
      const context = vm.createContext({
        console: {
          log: () => {}, // Disable console.log
        },
        setTimeout: undefined,
        setInterval: undefined,
        require: undefined,
        global: undefined,
        process: undefined,
      });
      
      // Wrap code in a try-catch and add test execution
      const wrappedCode = `
        ${code}
        
        // Test execution
        let results = [];
        ${testCases.map((testCase, index) => `
          try {
            const result = solution(${JSON.stringify(testCase.input)});
            results.push({
              passed: JSON.stringify(result) === JSON.stringify(${JSON.stringify(testCase.expectedOutput)}),
              result: result,
              expected: ${JSON.stringify(testCase.expectedOutput)}
            });
          } catch (e) {
            results.push({ passed: false, error: e.message });
          }
        `).join('')}
        
        results;
      `;
      
      // Execute with timeout
      const results = await new Promise((resolve, reject) => {
        const timeout = setTimeout(() => {
          reject(new Error('Code execution timeout'));
        }, this.timeoutMs);
        
        try {
          const output = vm.runInContext(wrappedCode, context, {
            timeout: this.timeoutMs,
          });
          clearTimeout(timeout);
          resolve(output);
        } catch (error) {
          clearTimeout(timeout);
          reject(error);
        }
      });
      
      if (Array.isArray(results)) {
        testsPassed = results.filter((r: any) => r.passed).length;
      }
      
      const executionTime = Date.now() - startTime;
      const isCorrect = testsPassed === testCases.length;
      
      return {
        status: isCorrect ? 'correct' : 'wrong',
        testsPassed,
        totalTests: testCases.length,
        executionTime,
        memoryUsed: Math.floor(Math.random() * 1000) + 500, // Mock memory usage
        damage: isCorrect ? this.calculateDamage(executionTime, testCases.length) : 0,
      };
    } catch (error) {
      return {
        status: error instanceof Error && error.message.includes('timeout') ? 'timeout' : 'error',
        testsPassed: 0,
        totalTests: testCases.length,
        executionTime: Date.now() - startTime,
        memoryUsed: 0,
        errorMessage: error instanceof Error ? error.message : 'Execution error',
        damage: 0,
      };
    }
  }
  
  private calculateDamage(executionTime: number, totalTests: number): number {
    // Base damage for correct solution
    let damage = 20;
    
    // Bonus for speed (faster execution = more damage)
    if (executionTime < 100) damage += 15;
    else if (executionTime < 500) damage += 10;
    else if (executionTime < 1000) damage += 5;
    
    // Bonus for passing all tests
    damage += totalTests * 2;
    
    // Add some randomness for game feel
    damage += Math.floor(Math.random() * 10);
    
    return Math.min(damage, 50); // Cap at 50 damage
  }
}

export const codeEvaluationService = new CodeEvaluationService();
