import { storage } from '../storage';
import { Problem, InsertProblem } from '@shared/schema';

export class ProblemsService {
  async initializeDefaultProblems(): Promise<void> {
    try {
      const existingProblems = await storage.getAllProblems();
      if (existingProblems.length > 0) return; // Already initialized
      
      const defaultProblems = this.getDefaultProblems();
      
      for (const problem of defaultProblems) {
        await storage.createProblem(problem);
      }
      
      console.log('Default problems initialized successfully');
    } catch (error) {
      console.error('Error initializing default problems:', error);
    }
  }
  
  async getRandomProblem(difficulty: string): Promise<Problem | null> {
    try {
      const problems = await storage.getProblemsByDifficulty(difficulty);
      if (problems.length === 0) return null;
      
      const randomIndex = Math.floor(Math.random() * problems.length);
      return problems[randomIndex];
    } catch (error) {
      console.error('Error getting random problem:', error);
      return null;
    }
  }
  
  private getDefaultProblems(): InsertProblem[] {
    return [
      // Easy Problems
      {
        title: "Two Sum",
        description: `Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.

You may assume that each input would have exactly one solution, and you may not use the same element twice.

You can return the answer in any order.`,
        difficulty: "easy",
        examples: [
          {
            input: { nums: [2, 7, 11, 15], target: 9 },
            output: [0, 1],
            explanation: "Because nums[0] + nums[1] == 9, we return [0, 1]."
          },
          {
            input: { nums: [3, 2, 4], target: 6 },
            output: [1, 2]
          }
        ],
        constraints: "2 <= nums.length <= 10^4\n-10^9 <= nums[i] <= 10^9\n-10^9 <= target <= 10^9\nOnly one valid answer exists.",
        testCases: [
          { input: { nums: [2, 7, 11, 15], target: 9 }, expectedOutput: [0, 1] },
          { input: { nums: [3, 2, 4], target: 6 }, expectedOutput: [1, 2] },
          { input: { nums: [3, 3], target: 6 }, expectedOutput: [0, 1] },
        ],
        tags: ["array", "hash-table"],
        timeLimit: 30,
      },
      {
        title: "Valid Parentheses",
        description: `Given a string s containing just the characters '(', ')', '{', '}', '[' and ']', determine if the input string is valid.

An input string is valid if:
1. Open brackets must be closed by the same type of brackets.
2. Open brackets must be closed in the correct order.
3. Every close bracket has a corresponding open bracket of the same type.`,
        difficulty: "easy",
        examples: [
          {
            input: "()[]{}",
            output: true
          },
          {
            input: "([)]",
            output: false
          }
        ],
        constraints: "1 <= s.length <= 10^4\ns consists of parentheses only '()[]{}'.",
        testCases: [
          { input: "()", expectedOutput: true },
          { input: "()[]{}", expectedOutput: true },
          { input: "(]", expectedOutput: false },
          { input: "([)]", expectedOutput: false },
          { input: "{[]}", expectedOutput: true },
        ],
        tags: ["string", "stack"],
        timeLimit: 30,
      },
      
      // Medium Problems
      {
        title: "Binary Tree Level Order Traversal",
        description: `Given the root of a binary tree, return the level order traversal of its nodes' values. (i.e., from left to right, level by level).`,
        difficulty: "medium",
        examples: [
          {
            input: { root: [3, 9, 20, null, null, 15, 7] },
            output: [[3], [9, 20], [15, 7]]
          },
          {
            input: { root: [1] },
            output: [[1]]
          }
        ],
        constraints: "The number of nodes in the tree is in the range [0, 2000].\n-1000 <= Node.val <= 1000",
        testCases: [
          { input: { root: [3, 9, 20, null, null, 15, 7] }, expectedOutput: [[3], [9, 20], [15, 7]] },
          { input: { root: [1] }, expectedOutput: [[1]] },
          { input: { root: [] }, expectedOutput: [] },
        ],
        tags: ["tree", "breadth-first-search"],
        timeLimit: 45,
      },
      {
        title: "Longest Substring Without Repeating Characters",
        description: `Given a string s, find the length of the longest substring without repeating characters.`,
        difficulty: "medium",
        examples: [
          {
            input: "abcabcbb",
            output: 3,
            explanation: 'The answer is "abc", with the length of 3.'
          },
          {
            input: "bbbbb",
            output: 1,
            explanation: 'The answer is "b", with the length of 1.'
          }
        ],
        constraints: "0 <= s.length <= 5 * 10^4\ns consists of English letters, digits, symbols and spaces.",
        testCases: [
          { input: "abcabcbb", expectedOutput: 3 },
          { input: "bbbbb", expectedOutput: 1 },
          { input: "pwwkew", expectedOutput: 3 },
          { input: "", expectedOutput: 0 },
        ],
        tags: ["hash-table", "string", "sliding-window"],
        timeLimit: 45,
      },
      
      // Hard Problems
      {
        title: "Merge k Sorted Lists",
        description: `You are given an array of k linked-lists lists, each linked-list is sorted in ascending order.

Merge all the linked-lists into one sorted linked-list and return it.`,
        difficulty: "hard",
        examples: [
          {
            input: { lists: [[1, 4, 5], [1, 3, 4], [2, 6]] },
            output: [1, 1, 2, 3, 4, 4, 5, 6]
          },
          {
            input: { lists: [] },
            output: []
          }
        ],
        constraints: "k == lists.length\n0 <= k <= 10^4\n0 <= lists[i].length <= 500\n-10^4 <= lists[i][j] <= 10^4",
        testCases: [
          { input: { lists: [[1, 4, 5], [1, 3, 4], [2, 6]] }, expectedOutput: [1, 1, 2, 3, 4, 4, 5, 6] },
          { input: { lists: [] }, expectedOutput: [] },
          { input: { lists: [[]] }, expectedOutput: [] },
        ],
        tags: ["linked-list", "divide-and-conquer", "heap", "merge-sort"],
        timeLimit: 60,
      },
      {
        title: "Trapping Rain Water",
        description: `Given n non-negative integers representing an elevation map where the width of each bar is 1, compute how much water it can trap after raining.`,
        difficulty: "hard",
        examples: [
          {
            input: [0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1],
            output: 6,
            explanation: "The elevation map is represented by array [0,1,0,2,1,0,1,3,2,1,2,1]. In this case, 6 units of rain water are being trapped."
          },
          {
            input: [4, 2, 0, 3, 2, 5],
            output: 9
          }
        ],
        constraints: "n == height.length\n1 <= n <= 2 * 10^4\n0 <= height[i] <= 3 * 10^4",
        testCases: [
          { input: [0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1], expectedOutput: 6 },
          { input: [4, 2, 0, 3, 2, 5], expectedOutput: 9 },
          { input: [0, 2, 0], expectedOutput: 0 },
        ],
        tags: ["array", "two-pointers", "dynamic-programming", "stack"],
        timeLimit: 60,
      },
    ];
  }
}

export const problemsService = new ProblemsService();
