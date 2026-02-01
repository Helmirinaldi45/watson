export type StageType = 'speaking' | 'listening' | 'reading';

export interface LessonContent {
  id: string;
  type: StageType;
  level: number;
  question: string; // The text to read, or the question to answer
  targetText?: string; // For speaking/listening: the expected answer
  options?: string[]; // For reading: multiple choice options
  correctOptionIndex?: number; // For reading
  context?: string; // For reading: the passage to read
}

export type AppView = 'HOME' | 'LEVELS' | 'LESSON' | 'SUCCESS';

export interface UserProgress {
  speaking: number; // Max level completed
  listening: number;
  reading: number;
}

export interface Message {
  id: string;
  text: string;
  sender: 'deaf' | 'hearing' | string;
  timestamp?: number;
}