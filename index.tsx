import React, { useState, useEffect, useRef, createContext, useContext } from 'react';
import { createRoot } from 'react-dom/client';
import { GoogleGenAI } from "@google/genai";

/**
 * ICONS (SVG)
 */
const Icons = {
  Menu: () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/></svg>,
  BookOpen: () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>,
  Play: () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="5 3 19 12 5 21 5 3"/></svg>,
  CheckCircle: () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>,
  Award: () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="8" r="7"/><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"/></svg>,
  Search: () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>,
  Bot: () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="10" x="3" y="11" rx="2"/><circle cx="12" cy="5" r="2"/><path d="M12 7v4"/><line x1="8" y1="16" x2="8" y2="16"/><line x1="16" y1="16" x2="16" y2="16"/></svg>,
  ChevronRight: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6"/></svg>,
  Star: () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>,
  RefreshCw: () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M3 21v-5h5"/></svg>,
  X: () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>,
  Grid: () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>,
  Home: () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg>
};

/**
 * DATA TYPES & MODELS
 */
type Category = 'Sorting' | 'Searching' | 'Recursion';

interface Step {
  description: string;
  highlightLines?: number[];
  data?: any; // For array algos: number[]
  activeIndices?: number[]; // For array algos
  sortedIndices?: number[]; // For array algos
  pivotIndex?: number; // For QuickSort
  stack?: string[]; // For recursion
  variableState?: Record<string, any>; // Generic variable tracking
}

interface QuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

interface AlgorithmTopic {
  id: string;
  title: string;
  category: Category;
  description: string;
  complexity: { time: string; space: string };
  explanation: string;
  code: string;
  quiz: QuizQuestion[];
  generator: (input?: any) => Step[];
  defaultInput: any;
}

/**
 * ALGORITHM IMPLEMENTATIONS & GENERATORS
 */

// 1. Bubble Sort
const generateBubbleSortSteps = (arrInput: number[] = [5, 3, 8, 4, 2]): Step[] => {
  const steps: Step[] = [];
  let arr = [...arrInput];
  const n = arr.length;
  
  steps.push({
    description: "Initial State",
    data: [...arr],
    activeIndices: [],
    sortedIndices: [],
    highlightLines: [1]
  });

  for (let i = 0; i < n - 1; i++) {
    for (let j = 0; j < n - i - 1; j++) {
      steps.push({
        description: `Comparing ${arr[j]} and ${arr[j+1]}`,
        data: [...arr],
        activeIndices: [j, j+1],
        sortedIndices: Array.from({length: i}, (_, k) => n - 1 - k),
        highlightLines: [4]
      });

      if (arr[j] > arr[j+1]) {
        let temp = arr[j];
        arr[j] = arr[j+1];
        arr[j+1] = temp;
        steps.push({
          description: `Swapped ${arr[j]} and ${arr[j+1]} because ${arr[j+1]} < ${arr[j]}`,
          data: [...arr],
          activeIndices: [j, j+1],
          sortedIndices: Array.from({length: i}, (_, k) => n - 1 - k),
          highlightLines: [5, 6]
        });
      }
    }
    steps.push({
      description: `${arr[n-1-i]} is now in its sorted position`,
      data: [...arr],
      activeIndices: [],
      sortedIndices: Array.from({length: i + 1}, (_, k) => n - 1 - k),
      highlightLines: [2]
    });
  }
  steps.push({
    description: "Sorting Complete",
    data: [...arr],
    activeIndices: [],
    sortedIndices: Array.from({length: n}, (_, k) => k),
    highlightLines: [9]
  });
  return steps;
};

// 2. Selection Sort
const generateSelectionSortSteps = (arrInput: number[] = [64, 25, 12, 22, 11]): Step[] => {
    const steps: Step[] = [];
    let arr = [...arrInput];
    const n = arr.length;

    steps.push({
        description: "Initial State",
        data: [...arr],
        activeIndices: [],
        sortedIndices: [],
        highlightLines: [1]
    });

    for (let i = 0; i < n - 1; i++) {
        let min_idx = i;
        steps.push({
            description: `Pass ${i+1}: Minimum initialized to index ${i} (${arr[i]})`,
            data: [...arr],
            activeIndices: [i],
            sortedIndices: Array.from({length: i}, (_, k) => k),
            pivotIndex: min_idx
        });

        for (let j = i + 1; j < n; j++) {
            steps.push({
                description: `Comparing ${arr[j]} with current min ${arr[min_idx]}`,
                data: [...arr],
                activeIndices: [j],
                sortedIndices: Array.from({length: i}, (_, k) => k),
                pivotIndex: min_idx
            });

            if (arr[j] < arr[min_idx]) {
                min_idx = j;
                steps.push({
                    description: `New minimum found: ${arr[min_idx]} at index ${min_idx}`,
                    data: [...arr],
                    activeIndices: [j],
                    sortedIndices: Array.from({length: i}, (_, k) => k),
                    pivotIndex: min_idx
                });
            }
        }

        if (min_idx !== i) {
            let temp = arr[min_idx];
            arr[min_idx] = arr[i];
            arr[i] = temp;
            steps.push({
                description: `Swapped element at ${i} with minimum ${arr[i]}`,
                data: [...arr],
                activeIndices: [i, min_idx],
                sortedIndices: Array.from({length: i}, (_, k) => k),
            });
        } else {
             steps.push({
                description: `Element at ${i} is already the minimum`,
                data: [...arr],
                activeIndices: [i],
                sortedIndices: Array.from({length: i}, (_, k) => k),
            });
        }
    }

    steps.push({
        description: "Array is sorted",
        data: [...arr],
        activeIndices: [],
        sortedIndices: Array.from({length: n}, (_, k) => k),
    });
    return steps;
};

// 3. Insertion Sort
const generateInsertionSortSteps = (arrInput: number[] = [12, 11, 13, 5, 6]): Step[] => {
    const steps: Step[] = [];
    let arr = [...arrInput];
    const n = arr.length;

    steps.push({
        description: "Initial State",
        data: [...arr],
        sortedIndices: [0] // First element effectively sorted
    });

    for (let i = 1; i < n; i++) {
        let key = arr[i];
        let j = i - 1;
        
        steps.push({
            description: `Processing index ${i}: ${key}`,
            data: [...arr],
            activeIndices: [i],
            sortedIndices: Array.from({length: i}, (_, k) => k),
            pivotIndex: i
        });

        while (j >= 0 && arr[j] > key) {
            steps.push({
                description: `${arr[j]} > ${key}, shifting ${arr[j]} right`,
                data: [...arr],
                activeIndices: [j, j+1],
                sortedIndices: Array.from({length: i}, (_, k) => k),
                pivotIndex: i // keep track of key
            });
            
            arr[j + 1] = arr[j];
            j = j - 1;
            
            // Visualizing the shift
            const tempArr = [...arr];
            tempArr[j+1] = key; // show key moving (conceptually)
            
            steps.push({
                description: `Shifted`,
                data: [...tempArr],
                activeIndices: [j + 1],
                sortedIndices: Array.from({length: i}, (_, k) => k),
            });
        }
        arr[j + 1] = key;
        steps.push({
            description: `Inserted ${key} at position ${j + 1}`,
            data: [...arr],
            activeIndices: [j + 1],
            sortedIndices: Array.from({length: i + 1}, (_, k) => k),
        });
    }

    steps.push({
        description: "Sort Complete",
        data: [...arr],
        sortedIndices: Array.from({length: n}, (_, k) => k),
    });

    return steps;
};

// 4. Quick Sort
const generateQuickSortSteps = (arrInput: number[] = [10, 7, 8, 9, 1, 5]): Step[] => {
    const steps: Step[] = [];
    let arr = [...arrInput];

    const partition = (low: number, high: number) => {
        let pivot = arr[high];
        let i = (low - 1);
        
        steps.push({
            description: `Partition [${low}-${high}]. Pivot: ${pivot}`,
            data: [...arr],
            activeIndices: [],
            pivotIndex: high,
            highlightLines: [2]
        });

        for (let j = low; j <= high - 1; j++) {
            steps.push({
                description: `Comparing ${arr[j]} vs Pivot ${pivot}`,
                data: [...arr],
                activeIndices: [j],
                pivotIndex: high,
                highlightLines: [3]
            });

            if (arr[j] < pivot) {
                i++;
                let temp = arr[i];
                arr[i] = arr[j];
                arr[j] = temp;
                steps.push({
                    description: `${arr[i]} < ${pivot}, swapping to index ${i}`,
                    data: [...arr],
                    activeIndices: [i, j],
                    pivotIndex: high,
                    highlightLines: [5]
                });
            }
        }
        let temp = arr[i + 1];
        arr[i + 1] = arr[high];
        arr[high] = temp;
        
        steps.push({
            description: `Moving Pivot ${pivot} to correct position ${i + 1}`,
            data: [...arr],
            activeIndices: [i + 1, high],
            sortedIndices: [i + 1], // Pivot is now sorted
            highlightLines: [8]
        });
        return (i + 1);
    }

    const quickSort = (low: number, high: number) => {
        if (low < high) {
            let pi = partition(low, high);
            quickSort(low, pi - 1);
            quickSort(pi + 1, high);
        }
    }

    steps.push({ description: "Initial State", data: [...arr] });
    quickSort(0, arr.length - 1);
    steps.push({ 
        description: "Sort Complete", 
        data: [...arr],
        sortedIndices: Array.from({length: arr.length}, (_, k) => k)
    });
    
    return steps;
};

// 5. Factorial (Recursion)
const generateFactorialSteps = (n: number = 5): Step[] => {
  const steps: Step[] = [];
  const stack: string[] = [];

  const factorial = (num: number): number => {
    stack.push(`factorial(${num})`);
    steps.push({
      description: `Calling factorial(${num})`,
      stack: [...stack],
      variableState: { n: num },
      highlightLines: [2]
    });

    if (num <= 1) {
      steps.push({
        description: `Base case reached: factorial(${num}) returns 1`,
        stack: [...stack],
        variableState: { n: num, result: 1 },
        highlightLines: [3, 4]
      });
      stack.pop();
      return 1;
    }

    steps.push({
      description: `Recursive step: ${num} * factorial(${num - 1})`,
      stack: [...stack],
      variableState: { n: num },
      highlightLines: [6]
    });

    const res = factorial(num - 1);
    const total = num * res;

    steps.push({
      description: `Returning result: ${num} * ${res} = ${total}`,
      stack: [...stack],
      variableState: { n: num, result: total },
      highlightLines: [7]
    });
    
    stack.pop();
    return total;
  };

  factorial(n);
  steps.push({
    description: "Execution finished",
    stack: [],
    variableState: { result: 120 },
    highlightLines: []
  });
  
  return steps;
};

// 6. Binary Search
const generateBinarySearchSteps = (target: number = 7): Step[] => {
    const arr = [1, 3, 4, 7, 9, 11, 15, 18, 22]; // Sorted array
    const steps: Step[] = [];
    let left = 0;
    let right = arr.length - 1;
    
    steps.push({
        description: `Searching for ${target} in [${arr.join(', ')}]`,
        data: [...arr],
        activeIndices: [],
        variableState: { left, right, mid: null },
        highlightLines: [1]
    });

    while (left <= right) {
        const mid = Math.floor((left + right) / 2);
        steps.push({
            description: `Calculated mid index: ${mid} (Value: ${arr[mid]})`,
            data: [...arr],
            activeIndices: [mid],
            variableState: { left, right, mid },
            highlightLines: [3]
        });

        if (arr[mid] === target) {
            steps.push({
                description: `Found target ${target} at index ${mid}!`,
                data: [...arr],
                activeIndices: [mid],
                sortedIndices: [mid], // reusing sorted style for found
                variableState: { left, right, mid, found: true },
                highlightLines: [4, 5]
            });
            return steps;
        } else if (arr[mid] < target) {
            steps.push({
                description: `${arr[mid]} < ${target}, ignore left half`,
                data: [...arr],
                activeIndices: [mid],
                variableState: { left, right, mid },
                highlightLines: [6, 7]
            });
            left = mid + 1;
        } else {
            steps.push({
                description: `${arr[mid]} > ${target}, ignore right half`,
                data: [...arr],
                activeIndices: [mid],
                variableState: { left, right, mid },
                highlightLines: [8, 9]
            });
            right = mid - 1;
        }
    }
    
    steps.push({
        description: `Target ${target} not found`,
        data: [...arr],
        variableState: { found: false },
        highlightLines: [11]
    });
    return steps;
}

const TOPICS: AlgorithmTopic[] = [
  {
    id: 'bubble-sort',
    title: 'Bubble Sort',
    category: 'Sorting',
    description: 'Repeatedly steps through the list, compares adjacent elements and swaps them if they are in the wrong order.',
    complexity: { time: 'O(n²)', space: 'O(1)' },
    explanation: `Bubble Sort is the simplest sorting algorithm. It works by repeatedly swapping the adjacent elements if they are in the wrong order. This process is repeated until no more swaps are needed.`,
    code: `function bubbleSort(arr) {
  let n = arr.length;
  for (let i = 0; i < n-1; i++) {
    for (let j = 0; j < n-i-1; j++) {
      if (arr[j] > arr[j+1]) {
        [arr[j], arr[j+1]] = [arr[j+1], arr[j]];
      }
    }
  }
  return arr;
}`,
    defaultInput: [23, 12, 5, 30, 1],
    generator: generateBubbleSortSteps,
    quiz: [
      {
        question: "What is the worst-case time complexity of Bubble Sort?",
        options: ["O(n)", "O(n log n)", "O(n^2)", "O(log n)"],
        correctIndex: 2,
        explanation: "Bubble sort has two nested loops, making it quadratic in the worst case."
      },
      {
        question: "Bubble sort is a stable sort algorithm.",
        options: ["True", "False"],
        correctIndex: 0,
        explanation: "True, provided that the implementation does not swap equal elements."
      }
    ]
  },
  {
    id: 'selection-sort',
    title: 'Selection Sort',
    category: 'Sorting',
    description: 'Sorts an array by repeatedly finding the minimum element from the unsorted part and putting it at the beginning.',
    complexity: { time: 'O(n²)', space: 'O(1)' },
    explanation: `Selection Sort divides the input list into two parts: a sorted sublist of items which is built up from left to right, and an unsorted sublist. The algorithm repeatedly finds the smallest element in the unsorted sublist and swaps it with the leftmost unsorted element.`,
    code: `function selectionSort(arr) {
  let n = arr.length;
  for(let i = 0; i < n; i++) {
    let min = i;
    for(let j = i+1; j < n; j++){
      if(arr[j] < arr[min]) {
        min = j; 
      }
    }
    if (min != i) {
      [arr[i], arr[min]] = [arr[min], arr[i]];      
    }
  }
  return arr;
}`,
    defaultInput: [64, 25, 12, 22, 11],
    generator: generateSelectionSortSteps,
    quiz: [
      {
        question: "How many swaps does selection sort perform in the worst case?",
        options: ["O(n^2)", "O(n)", "O(1)", "O(log n)"],
        correctIndex: 1,
        explanation: "Selection sort performs at most O(n) swaps, which is useful when memory write is costly."
      }
    ]
  },
  {
    id: 'insertion-sort',
    title: 'Insertion Sort',
    category: 'Sorting',
    description: 'Builds the final sorted array one item at a time, similar to how you sort playing cards in your hands.',
    complexity: { time: 'O(n²)', space: 'O(1)' },
    explanation: `Insertion Sort iterates, consuming one input element each repetition, and growing a sorted output list. At each iteration, insertion sort removes one element from the input data, finds the location it belongs within the sorted list, and inserts it there.`,
    code: `function insertionSort(arr) {
  for (let i = 1; i < arr.length; i++) {
    let key = arr[i];
    let j = i - 1;
    while (j >= 0 && arr[j] > key) {
      arr[j + 1] = arr[j];
      j = j - 1;
    }
    arr[j + 1] = key;
  }
  return arr;
}`,
    defaultInput: [12, 11, 13, 5, 6],
    generator: generateInsertionSortSteps,
    quiz: [
      {
        question: "Insertion sort is efficient for:",
        options: ["Large datasets", "Small or nearly sorted datasets", "Reverse sorted datasets", "Random datasets"],
        correctIndex: 1,
        explanation: "It is efficient for small data sets and substantially sorted data sets (O(n) best case)."
      }
    ]
  },
  {
    id: 'quick-sort',
    title: 'Quick Sort',
    category: 'Sorting',
    description: 'Divide-and-conquer algorithm that picks a pivot and partitions the array around it.',
    complexity: { time: 'O(n log n)', space: 'O(log n)' },
    explanation: `QuickSort works by selecting a 'pivot' element from the array and partitioning the other elements into two sub-arrays, according to whether they are less than or greater than the pivot. The sub-arrays are then sorted recursively.`,
    code: `function quickSort(arr, low, high) {
  if (low < high) {
    let pi = partition(arr, low, high);
    quickSort(arr, low, pi - 1);
    quickSort(arr, pi + 1, high);
  }
}

function partition(arr, low, high) {
  let pivot = arr[high];
  let i = (low - 1);
  for (let j = low; j <= high - 1; j++) {
    if (arr[j] < pivot) {
      i++;
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
  }
  [arr[i + 1], arr[high]] = [arr[high], arr[i + 1]];
  return (i + 1);
}`,
    defaultInput: [9, 4, 18, 2, 15, 6, 8],
    generator: generateQuickSortSteps,
    quiz: [
      {
        question: "What is the worst case time complexity of QuickSort?",
        options: ["O(n)", "O(n log n)", "O(n^2)", "O(log n)"],
        correctIndex: 2,
        explanation: "O(n^2) occurs when the pivot is always the smallest or largest element (e.g., already sorted)."
      }
    ]
  },
  {
    id: 'binary-search',
    title: 'Binary Search',
    category: 'Searching',
    description: 'Efficient search algorithm that works on sorted arrays by repeatedly dividing the search interval in half.',
    complexity: { time: 'O(log n)', space: 'O(1)' },
    explanation: "Binary Search is a searching algorithm used in a sorted array by repeatedly dividing the search interval in half. The idea of binary search is to use the information that the array is sorted and reduce the time complexity to O(Log n).",
    code: `function binarySearch(arr, x) {
  let l = 0;
  let r = arr.length - 1;
  while (l <= r) {
    let mid = Math.floor((l + r) / 2);
    if (arr[mid] === x) return mid;
    if (arr[mid] < x) l = mid + 1;
    else r = mid - 1;
  }
  return -1;
}`,
    defaultInput: 7,
    generator: generateBinarySearchSteps,
    quiz: [
      {
        question: "Binary Search requires the array to be:",
        options: ["Sorted", "Unsorted", "Hashed", "Empty"],
        correctIndex: 0,
        explanation: "Binary search relies on the order of elements to discard half the array at each step."
      }
    ]
  },
  {
    id: 'factorial',
    title: 'Factorial (Recursion)',
    category: 'Recursion',
    description: 'Classic example of recursion where a function calls itself to calculate n!.',
    complexity: { time: 'O(n)', space: 'O(n)' },
    explanation: "Factorial of a non-negative integer n is the product of all positive integers less than or equal to n. It is defined recursively as n! = n * (n-1)! with the base case 0! = 1.",
    code: `function factorial(n) {
  // Base Case
  if (n <= 1) {
    return 1;
  }
  // Recursive Step
  return n * factorial(n - 1);
}`,
    defaultInput: 5,
    generator: generateFactorialSteps,
    quiz: [
      {
        question: "What is the base case for the standard factorial recursion?",
        options: ["n = 0 or n = 1", "n < 0", "n = 2", "No base case needed"],
        correctIndex: 0,
        explanation: "Factorial stops calling itself when n reaches 1 or 0."
      }
    ]
  }
];

/**
 * STORE / CONTEXT
 */
interface UserProgress {
  completed: string[]; // Topic IDs
  bookmarked: string[];
}

const AppContext = createContext<{
  activeTopic: AlgorithmTopic | null;
  setActiveTopic: (t: AlgorithmTopic | null) => void;
  progress: UserProgress;
  toggleComplete: (id: string) => void;
  toggleBookmark: (id: string) => void;
}>({
  activeTopic: null,
  setActiveTopic: () => {},
  progress: { completed: [], bookmarked: [] },
  toggleComplete: () => {},
  toggleBookmark: () => {}
});

/**
 * COMPONENTS
 */

// AI Tutor Component
const AITutor = ({ topic, onClose }: { topic: AlgorithmTopic, onClose: () => void }) => {
  const [messages, setMessages] = useState<{role: 'user'|'model', text: string}[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
      setMessages([{ role: 'model', text: `Hi! I'm your AI tutor. Ask me anything about ${topic.title}.`}]);
  }, [topic.id]);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || !process.env.API_KEY) return;
    
    const userMsg = input;
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setInput('');
    setLoading(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      const chat = ai.chats.create({
        model: 'gemini-2.5-flash',
        config: {
          systemInstruction: "You are a friendly and expert Computer Science tutor. Keep answers concise and focused on helping the user learn Data Structures and Algorithms."
        },
        history: messages.map(m => ({ role: m.role, parts: [{ text: m.text }] }))
      });

      const result = await chat.sendMessage({
        message: `Context: The user is studying ${topic.title}. The code is provided in the app. \n\nUser Question: ${userMsg}`
      });
      const response = result.text;
      
      if (response) {
        setMessages(prev => [...prev, { role: 'model', text: response }]);
      }
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { role: 'model', text: "Sorry, I encountered an error connecting to the AI service." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed right-0 top-0 h-full bg-white shadow-2xl z-50 w-full sm:w-96 transform transition-transform duration-300 border-l border-slate-200 flex flex-col">
      <div className="p-4 border-b border-slate-100 bg-indigo-50 flex justify-between items-center safe-top">
        <h3 className="font-semibold text-indigo-900 flex items-center gap-2">
          <Icons.Bot /> AI Tutor
        </h3>
        <button onClick={onClose} className="p-2 text-slate-500 hover:bg-indigo-100 rounded-full">
            <Icons.X />
        </button>
      </div>
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50" ref={scrollRef}>
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] p-3 rounded-lg text-sm ${
              m.role === 'user' ? 'bg-indigo-600 text-white' : 'bg-white border border-slate-200 text-slate-700 shadow-sm'
            }`}>
              {m.text}
            </div>
          </div>
        ))}
        {loading && <div className="text-xs text-slate-400 text-center">Thinking...</div>}
      </div>
      <div className="p-4 bg-white border-t border-slate-200 pb-8 sm:pb-4 safe-bottom">
        <div className="flex gap-2">
          <input 
            type="text" 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Ask a question..."
            className="flex-1 px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <button 
            onClick={handleSend}
            disabled={loading}
            className="p-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 disabled:opacity-50"
          >
            <Icons.ChevronRight />
          </button>
        </div>
      </div>
    </div>
  );
};

// Visualizer Component
const Visualizer = ({ steps, activeLine }: { steps: Step[], activeLine: number }) => {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(800);
  const timerRef = useRef<number | null>(null);

  const currentStep = steps[currentStepIndex];

  useEffect(() => {
    if (isPlaying) {
      timerRef.current = window.setInterval(() => {
        setCurrentStepIndex(prev => {
          if (prev >= steps.length - 1) {
            setIsPlaying(false);
            return prev;
          }
          return prev + 1;
        });
      }, speed);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [isPlaying, steps.length, speed]);

  const handleReset = () => {
    setIsPlaying(false);
    setCurrentStepIndex(0);
  };

  // Type Guards / Renderers
  const isArrayAlgo = !!currentStep.data && Array.isArray(currentStep.data);
  const isRecursionAlgo = !!currentStep.stack;
  
  // Calculate max value for normalization if array algo
  const maxVal = isArrayAlgo && currentStep.data.length > 0 
    ? Math.max(...currentStep.data.map((n: any) => typeof n === 'number' ? n : 0), 1) 
    : 100;

  return (
    <div className="flex flex-col h-full w-full gap-3 sm:gap-4">
      {/* Canvas Area - Flex 1 to take available space, min-h constrained for small screens */}
      <div className="flex-1 bg-slate-900 rounded-lg p-4 flex flex-col items-center justify-center min-h-[200px] relative overflow-hidden shadow-inner">
        <div className="absolute top-4 left-4 text-slate-400 font-mono text-xs z-10">
          Step: {currentStepIndex + 1} / {steps.length}
        </div>
        
        {/* Array Visualization */}
        {isArrayAlgo && (
          <div className="flex items-end gap-1 h-full w-full max-w-3xl justify-center px-2 pb-8 sm:pb-10">
            {currentStep.data.map((val: number, idx: number) => {
              const isActive = currentStep.activeIndices?.includes(idx);
              const isSorted = currentStep.sortedIndices?.includes(idx);
              const isFound = currentStep.variableState?.found && currentStep.activeIndices?.includes(idx);
              const isPivot = currentStep.pivotIndex === idx;
              
              let colorClass = 'bg-indigo-400';
              if (isFound) colorClass = 'bg-green-500';
              else if (isPivot) colorClass = 'bg-pink-500';
              else if (isActive) colorClass = 'bg-yellow-400';
              else if (isSorted) colorClass = 'bg-emerald-500';

              // Normalize height percentage: (value / maxVal) * 85% of container height
              // Minimum height 5% so small numbers are visible
              const heightPercentage = Math.max((val / maxVal) * 85, 5);

              return (
                <div key={idx} className="flex flex-col items-center gap-2 flex-1 max-w-[40px] bar-transition" style={{height: '100%'}}>
                   <div className="flex-1 flex flex-col justify-end w-full">
                       <div 
                         className={`w-full rounded-t-sm sm:rounded-t-md ${colorClass} transition-all duration-300`} 
                         style={{ height: `${heightPercentage}%` }}
                       ></div>
                   </div>
                   <span className="text-white font-bold text-[10px] sm:text-xs">{val}</span>
                   {/* Index label - hidden on very small screens if crowded */}
                   <span className="text-slate-500 text-[9px] sm:text-[10px] hidden sm:block">{idx}</span>
                </div>
              );
            })}
          </div>
        )}

        {/* Recursion Stack Visualization */}
        {isRecursionAlgo && (
          <div className="flex flex-col-reverse gap-2 w-full max-w-md overflow-y-auto max-h-full px-2 pb-8">
             {currentStep.stack!.map((call, idx) => (
               <div key={idx} className="p-2 sm:p-3 bg-slate-800 border border-indigo-500/50 rounded text-indigo-200 font-mono text-xs sm:text-sm shadow-lg fade-in flex justify-between">
                 <span className="truncate mr-2">{call}</span>
                 <span className="text-slate-500 text-[10px] whitespace-nowrap">#{idx+1}</span>
               </div>
             ))}
             {currentStep.stack!.length === 0 && (
               <div className="text-slate-500 italic">Stack Empty</div>
             )}
          </div>
        )}
        
        {/* Variable State Overlay */}
        {currentStep.variableState && (
            <div className="absolute top-4 right-4 bg-slate-800/80 p-2 rounded text-[10px] sm:text-xs font-mono text-green-400 border border-slate-700 max-w-[120px] sm:max-w-none overflow-hidden z-10">
                {Object.entries(currentStep.variableState).map(([k, v]) => (
                    <div key={k} className="truncate">{k}: {String(v)}</div>
                ))}
            </div>
        )}

        <div className="absolute bottom-4 left-0 w-full text-center px-4 pointer-events-none z-20">
            <p className="text-white font-medium bg-black/40 inline-block px-3 py-1 rounded-full backdrop-blur-sm text-xs sm:text-sm md:text-base pointer-events-auto">
                {currentStep.description}
            </p>
        </div>
      </div>

      {/* Controls */}
      <div className="bg-white p-3 sm:p-4 rounded-lg border border-slate-200 flex flex-wrap sm:flex-nowrap items-center gap-3 sm:gap-4 justify-between shadow-sm shrink-0">
        <div className="flex gap-2 w-full sm:w-auto justify-center order-2 sm:order-1">
          <button onClick={handleReset} className="p-2.5 sm:p-3 text-slate-600 hover:bg-slate-100 rounded-md active:scale-95 transition-transform"><Icons.RefreshCw /></button>
          <button 
            onClick={() => setIsPlaying(!isPlaying)} 
            className={`flex items-center gap-2 px-6 py-2 rounded-md font-medium text-white flex-1 sm:flex-initial justify-center active:scale-95 transition-transform ${isPlaying ? 'bg-yellow-500' : 'bg-indigo-600 hover:bg-indigo-700'}`}
          >
            {isPlaying ? 'Pause' : 'Play'}
          </button>
        </div>
        
        <div className="flex items-center gap-2 w-full sm:flex-1 px-2 order-1 sm:order-2">
          <span className="text-xs text-slate-500 whitespace-nowrap">Speed</span>
          <input 
            type="range" 
            min="100" 
            max="2000" 
            step="100"
            value={2100 - speed} // Invert for UI
            onChange={(e) => setSpeed(2100 - Number(e.target.value))}
            className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
          />
        </div>

        <div className="flex gap-2 w-full sm:w-auto justify-center order-3">
            <button 
                disabled={currentStepIndex === 0}
                onClick={() => setCurrentStepIndex(i => Math.max(0, i - 1))}
                className="flex-1 sm:flex-initial px-4 py-2 bg-slate-100 rounded hover:bg-slate-200 disabled:opacity-50 font-medium text-sm active:scale-95 transition-transform"
            >Prev</button>
            <button 
                disabled={currentStepIndex === steps.length - 1}
                onClick={() => setCurrentStepIndex(i => Math.min(steps.length - 1, i + 1))}
                className="flex-1 sm:flex-initial px-4 py-2 bg-slate-100 rounded hover:bg-slate-200 disabled:opacity-50 font-medium text-sm active:scale-95 transition-transform"
            >Next</button>
        </div>
      </div>
    </div>
  );
};

// Home Page Component
const HomePage = ({ onNavigate }: { onNavigate: (topic: AlgorithmTopic) => void }) => {
  const { progress } = useContext(AppContext);
  
  const totalTopics = TOPICS.length;
  const completedCount = progress.completed.length;
  const progressPercentage = totalTopics > 0 ? Math.round((completedCount / totalTopics) * 100) : 0;

  // Group topics for display
  const categories = Array.from(new Set(TOPICS.map(t => t.category)));
  
  return (
    <div className="p-4 sm:p-6 max-w-4xl mx-auto w-full space-y-8">
      {/* Welcome & Progress Hero */}
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl p-6 sm:p-10 text-white shadow-lg">
        <h1 className="text-2xl sm:text-3xl font-bold mb-2">Welcome back!</h1>
        <p className="text-indigo-100 mb-6">You've mastered {completedCount} out of {totalTopics} algorithms.</p>
        
        <div className="relative pt-1">
          <div className="flex mb-2 items-center justify-between">
            <span className="text-xs font-semibold inline-block py-1 px-2 uppercase rounded-full text-indigo-600 bg-white">
              {progressPercentage}% Completed
            </span>
          </div>
          <div className="overflow-hidden h-2 mb-4 text-xs flex rounded bg-indigo-800/30">
            <div style={{ width: `${progressPercentage}%` }} className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-white transition-all duration-500"></div>
          </div>
        </div>
      </div>

      {/* Categories Grid */}
      <div>
        <h2 className="text-xl font-bold text-slate-800 mb-4">Browse Categories</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {categories.map(cat => {
            const catTopics = TOPICS.filter(t => t.category === cat);
            const catCompleted = catTopics.filter(t => progress.completed.includes(t.id)).length;
            
            return (
              <button 
                key={cat}
                onClick={() => onNavigate(catTopics[0])} // Go to first in category
                className="bg-white p-5 rounded-xl border border-slate-200 hover:border-indigo-300 hover:shadow-md transition-all text-left group"
              >
                <div className="flex justify-between items-start mb-3">
                  <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                    {cat === 'Sorting' ? <Icons.RefreshCw /> : cat === 'Searching' ? <Icons.Search /> : <Icons.Play />} 
                  </div>
                  <span className="text-xs font-medium text-slate-400">{catCompleted}/{catTopics.length}</span>
                </div>
                <h3 className="font-semibold text-slate-700 mb-1">{cat}</h3>
                <p className="text-xs text-slate-500">{catTopics.length} Algorithms</p>
              </button>
            )
          })}
        </div>
      </div>

      {/* Quick Links / Recent */}
      <div>
        <h2 className="text-xl font-bold text-slate-800 mb-4">All Algorithms</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {TOPICS.map(topic => (
                 <button 
                    key={topic.id}
                    onClick={() => onNavigate(topic)}
                    className="flex items-center gap-4 p-4 bg-white border border-slate-200 rounded-xl hover:border-indigo-500/50 hover:bg-slate-50 transition-all text-left"
                 >
                    <div className={`p-3 rounded-full ${progress.completed.includes(topic.id) ? 'bg-green-100 text-green-600' : 'bg-slate-100 text-slate-500'}`}>
                        {progress.completed.includes(topic.id) ? <Icons.CheckCircle /> : <Icons.BookOpen />}
                    </div>
                    <div>
                        <h4 className="font-medium text-slate-800">{topic.title}</h4>
                        <p className="text-xs text-slate-500">{topic.complexity.time} • {topic.category}</p>
                    </div>
                    <div className="ml-auto text-slate-300">
                        <Icons.ChevronRight />
                    </div>
                 </button>
            ))}
        </div>
      </div>
    </div>
  );
};

// Sidebar
const Sidebar = ({ isOpen, onClose }: { isOpen: boolean, onClose: () => void }) => {
  const { activeTopic, setActiveTopic, progress } = useContext(AppContext);
  const [search, setSearch] = useState('');

  const filteredTopics = TOPICS.filter(t => 
    t.title.toLowerCase().includes(search.toLowerCase()) || 
    t.category.toLowerCase().includes(search.toLowerCase())
  );

  const grouped = filteredTopics.reduce((acc, topic) => {
    acc[topic.category] = [...(acc[topic.category] || []), topic];
    return acc;
  }, {} as Record<string, AlgorithmTopic[]>);

  return (
    <>
      {/* Mobile Backdrop */}
      <div 
        className={`fixed inset-0 bg-black/50 z-40 lg:hidden backdrop-blur-sm transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={onClose}
      />
      <aside className={`
        fixed inset-y-0 left-0 z-50 w-72 bg-white border-r border-slate-200 transform transition-transform duration-300 ease-in-out
        ${isOpen ? 'translate-x-0' : '-translate-x-full'} lg:relative lg:translate-x-0 lg:shadow-none shadow-2xl flex flex-col
      `}>
        <div className="p-4 border-b border-slate-100 flex justify-between items-center safe-top">
          <button 
            onClick={() => { setActiveTopic(null); if(window.innerWidth < 1024) onClose(); }}
            className="text-xl font-bold text-indigo-600 flex items-center gap-2 hover:opacity-80 transition-opacity"
          >
            <span className="bg-indigo-600 text-white p-1 rounded text-xs">DSA</span> AlgoMaster
          </button>
          <button onClick={onClose} className="lg:hidden p-2 text-slate-400 hover:text-slate-600"><Icons.X/></button>
        </div>
        
        <div className="p-4">
          <div className="relative">
            <Icons.Search />
            <input 
              type="text" 
              placeholder="Search..." 
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500" 
              style={{ paddingLeft: '2.5rem' }}
            />
            <div className="absolute left-2.5 top-2.5 text-slate-400 pointer-events-none">
              {/* Icon rendered above */}
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-6 hide-scrollbar">
            {/* Dashboard Link */}
            <button 
                onClick={() => { setActiveTopic(null); if(window.innerWidth < 1024) onClose(); }}
                className={`w-full text-left px-3 py-2.5 rounded-md text-sm transition-colors flex items-center gap-3 font-medium ${
                    activeTopic === null ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-50'
                }`}
            >
                <Icons.Grid />
                <span>Dashboard</span>
            </button>

          {Object.entries(grouped).map(([category, topics]) => (
            <div key={category}>
              <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">{category}</h3>
              <div className="space-y-1">
                {topics.map(topic => {
                  const isCompleted = progress.completed.includes(topic.id);
                  const isActive = activeTopic?.id === topic.id;
                  
                  return (
                    <button
                      key={topic.id}
                      onClick={() => { setActiveTopic(topic); if(window.innerWidth < 1024) onClose(); }}
                      className={`w-full text-left px-3 py-2.5 rounded-md text-sm transition-colors flex items-center justify-between ${
                        isActive ? 'bg-indigo-50 text-indigo-700 font-medium' : 'text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <span>{topic.title}</span>
                      {isCompleted && <span className="text-green-500"><Icons.CheckCircle /></span>}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
        
        {/* User Stats footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 safe-bottom">
           <div className="text-xs text-slate-500">
              Progress: {progress.completed.length} / {TOPICS.length} Completed
              <div className="w-full bg-slate-200 h-1.5 mt-1 rounded-full overflow-hidden">
                  <div className="bg-green-500 h-full" style={{width: `${(progress.completed.length / TOPICS.length) * 100}%`}}></div>
              </div>
           </div>
        </div>
      </aside>
    </>
  );
};

// Explicitly typing as React.FC to fix implicit key prop type error
const QuizCard: React.FC<{ question: QuizQuestion, index: number }> = ({ question, index }) => {
    const [selected, setSelected] = useState<number | null>(null);
    const [revealed, setRevealed] = useState(false);

    const isCorrect = selected === question.correctIndex;

    return (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            <h4 className="font-medium text-slate-800 mb-4 flex gap-2">
                <span className="text-indigo-600 font-bold">{index + 1}.</span> {question.question}
            </h4>
            <div className="space-y-2">
                {question.options.map((opt, i) => (
                    <button
                        key={i}
                        onClick={() => !revealed && setSelected(i)}
                        className={`w-full text-left px-4 py-3 rounded-lg border transition-all active:scale-[0.99] ${
                            revealed 
                                ? i === question.correctIndex 
                                    ? 'bg-green-50 border-green-200 text-green-700'
                                    : i === selected 
                                        ? 'bg-red-50 border-red-200 text-red-700'
                                        : 'bg-slate-50 border-slate-200 text-slate-400'
                                : selected === i
                                    ? 'bg-indigo-50 border-indigo-200 text-indigo-700 ring-1 ring-indigo-500'
                                    : 'bg-white border-slate-200 hover:bg-slate-50'
                        }`}
                    >
                        {opt}
                    </button>
                ))}
            </div>
            {selected !== null && !revealed && (
                <button 
                    onClick={() => setRevealed(true)}
                    className="mt-4 w-full sm:w-auto px-4 py-2.5 bg-indigo-600 text-white rounded-md text-sm font-medium hover:bg-indigo-700 active:scale-95 transition-transform"
                >
                    Check Answer
                </button>
            )}
            {revealed && (
                <div className={`mt-4 p-4 rounded-lg text-sm ${isCorrect ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'}`}>
                    <p className="font-semibold mb-1">{isCorrect ? 'Correct!' : 'Incorrect.'}</p>
                    <p>{question.explanation}</p>
                </div>
            )}
        </div>
    );
};

// Main View
const AlgorithmView = ({ onToggleSidebar }: { onToggleSidebar: () => void }) => {
    const { activeTopic, setActiveTopic, toggleComplete, toggleBookmark, progress } = useContext(AppContext);
    const [activeTab, setActiveTab] = useState<'learn' | 'visualize' | 'quiz'>('learn');
    const [showAI, setShowAI] = useState(false);
    const [steps, setSteps] = useState<Step[]>([]);

    useEffect(() => {
        if (activeTopic) {
            setSteps(activeTopic.generator(activeTopic.defaultInput));
            setActiveTab('learn'); 
        }
    }, [activeTopic]);

    // RENDER HOME PAGE IF NO TOPIC SELECTED
    if (!activeTopic) {
        return (
            <div className="flex-1 flex flex-col h-full overflow-hidden relative w-full bg-slate-50">
                 <header className="bg-white border-b border-slate-200 px-4 py-4 flex items-center gap-4 shrink-0 sticky top-0 z-10">
                    <button onClick={onToggleSidebar} className="lg:hidden p-2 -ml-2 text-slate-600 hover:bg-slate-100 rounded-md active:scale-95 transition-transform">
                        <Icons.Menu />
                    </button>
                    <h2 className="text-xl font-bold text-slate-800">Dashboard</h2>
                 </header>
                 <div className="flex-1 overflow-y-auto">
                    <HomePage onNavigate={setActiveTopic} />
                 </div>
            </div>
        );
    }

    const isBookmarked = progress.bookmarked.includes(activeTopic.id);
    const isCompleted = progress.completed.includes(activeTopic.id);

    return (
        <main className="flex-1 flex flex-col h-full overflow-hidden relative w-full">
            {/* Header */}
            <header className="bg-white border-b border-slate-200 px-4 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shrink-0">
                <div className="flex items-start sm:items-center gap-3">
                     <button onClick={onToggleSidebar} className="lg:hidden p-2 -ml-2 text-slate-600 hover:bg-slate-100 rounded-md mt-[-4px] sm:mt-0 active:scale-95 transition-transform">
                        <Icons.Menu />
                    </button>
                    {/* Home Shortcut for Mobile */}
                    <button 
                        onClick={() => setActiveTopic(null)} 
                        className="lg:hidden p-2 text-slate-600 hover:bg-slate-100 rounded-md mt-[-4px] sm:mt-0 active:scale-95 transition-transform"
                        aria-label="Go to Home"
                    >
                        <Icons.Home />
                    </button>
                    <div>
                        <h2 className="text-xl sm:text-2xl font-bold text-slate-800 truncate pr-2">{activeTopic.title}</h2>
                        <p className="text-xs sm:text-sm text-slate-500 flex gap-4 mt-1">
                            <span className="flex items-center gap-1"><span className="font-semibold">Time:</span> {activeTopic.complexity.time}</span>
                            <span className="flex items-center gap-1"><span className="font-semibold">Space:</span> {activeTopic.complexity.space}</span>
                        </p>
                    </div>
                </div>
                <div className="flex items-center gap-2 sm:gap-3 w-full sm:w-auto justify-end">
                    <button 
                        onClick={() => setShowAI(!showAI)}
                        className={`px-3 py-2 rounded-md text-sm border font-medium flex items-center gap-2 transition-colors active:scale-95 ${showAI ? 'bg-indigo-50 border-indigo-200 text-indigo-700' : 'bg-white border-slate-200 text-slate-600'}`}
                    >
                        <Icons.Bot /> <span className="hidden sm:inline">{showAI ? 'Hide Tutor' : 'Ask AI'}</span> <span className="sm:hidden">AI</span>
                    </button>
                    <button 
                        onClick={() => toggleBookmark(activeTopic.id)}
                        className={`p-2 rounded-full hover:bg-slate-100 active:scale-95 transition-transform ${isBookmarked ? 'text-yellow-500' : 'text-slate-400'}`}
                    >
                        <Icons.Star />
                    </button>
                    <button 
                        onClick={() => toggleComplete(activeTopic.id)}
                        className={`flex-1 sm:flex-initial justify-center px-4 py-2 rounded-md text-sm font-medium flex items-center gap-2 transition-colors active:scale-95 ${
                            isCompleted ? 'bg-green-100 text-green-700' : 'bg-slate-900 text-white hover:bg-slate-800'
                        }`}
                    >
                       {isCompleted ? 'Completed' : 'Complete'} <Icons.CheckCircle />
                    </button>
                </div>
            </header>

            {/* Tabs */}
            <div className="bg-white px-4 sm:px-6 border-b border-slate-200 overflow-x-auto shrink-0">
                <div className="flex gap-6 min-w-max">
                    {['learn', 'visualize', 'quiz'].map((tab) => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab as any)}
                            className={`py-3 text-sm font-medium border-b-2 transition-colors capitalize ${
                                activeTab === tab ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-700'
                            }`}
                        >
                            {tab}
                        </button>
                    ))}
                </div>
            </div>

            {/* Content Wrapper */}
            <div className={`flex-1 flex flex-col relative overflow-hidden bg-slate-50 transition-all duration-300 ${showAI ? 'lg:mr-96' : ''}`}>
                
                {activeTab === 'learn' && (
                    <div className="flex-1 overflow-y-auto p-4 sm:p-6 pb-20 sm:pb-6">
                        <div className="max-w-3xl mx-auto space-y-8">
                            <section className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                                <h3 className="text-lg font-semibold mb-4 text-slate-800">Concept</h3>
                                <p className="text-slate-600 leading-relaxed whitespace-pre-line">{activeTopic.explanation}</p>
                            </section>

                            <section className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                                <h3 className="text-lg font-semibold mb-4 text-slate-800">Implementation</h3>
                                <div className="bg-slate-900 rounded-lg p-4 overflow-x-auto">
                                    <pre className="text-sm text-indigo-100 font-mono">
                                        <code>{activeTopic.code}</code>
                                    </pre>
                                </div>
                            </section>
                        </div>
                    </div>
                )}

                {activeTab === 'visualize' && (
                    <div className="flex-1 flex flex-col h-full overflow-hidden p-2 sm:p-4">
                        <Visualizer steps={steps} activeLine={0} />
                    </div>
                )}

                {activeTab === 'quiz' && (
                    <div className="flex-1 overflow-y-auto p-4 sm:p-6 pb-20 sm:pb-6">
                         <div className="max-w-2xl mx-auto space-y-6">
                            {activeTopic.quiz.map((q, i) => (
                                <QuizCard key={i} question={q} index={i} />
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {/* AI Panel Overlay */}
            {showAI && <AITutor topic={activeTopic} onClose={() => setShowAI(false)} />}
        </main>
    );
};

// Main App Container
const App = () => {
  const [activeTopic, setActiveTopic] = useState<AlgorithmTopic | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [progress, setProgress] = useState<UserProgress>(() => {
      const saved = localStorage.getItem('algomaster_progress');
      return saved ? JSON.parse(saved) : { completed: [], bookmarked: [] };
  });

  useEffect(() => {
      localStorage.setItem('algomaster_progress', JSON.stringify(progress));
  }, [progress]);

  const toggleComplete = (id: string) => {
      setProgress(prev => ({
          ...prev,
          completed: prev.completed.includes(id) 
            ? prev.completed.filter(x => x !== id)
            : [...prev.completed, id]
      }));
  };

  const toggleBookmark = (id: string) => {
    setProgress(prev => ({
        ...prev,
        bookmarked: prev.bookmarked.includes(id) 
          ? prev.bookmarked.filter(x => x !== id)
          : [...prev.bookmarked, id]
    }));
  };
  
  useEffect(() => {
      if (window.innerWidth >= 1024) {
          setSidebarOpen(true);
      }
  }, []);

  return (
    <AppContext.Provider value={{ activeTopic, setActiveTopic, progress, toggleComplete, toggleBookmark }}>
      <div className="flex h-[100dvh] bg-slate-50 font-sans text-slate-900 overflow-hidden supports-[height:100dvh]:h-[100dvh] h-screen">
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        
        <div className="flex-1 flex flex-col h-full overflow-hidden relative w-full">
            <AlgorithmView onToggleSidebar={() => setSidebarOpen(true)} />
        </div>
      </div>
    </AppContext.Provider>
  );
};

const root = createRoot(document.getElementById('root')!);
root.render(<App />);