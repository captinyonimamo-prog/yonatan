
export type TabType = 'quests' | 'arcade' | 'discovery' | 'library';
export type Grade = '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8';
export type Language = 'en' | 'am';

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export interface GameStats {
  xp: number;
  level: number;
  gamesPlayed: number;
  grade?: Grade;
  language?: Language;
}

export interface TriviaQuestion {
  question: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
  category: string;
}

export interface ScienceFact {
  category: string;
  title: string;
  content: string;
}

export interface BookAnalysis {
  title: string;
  author: string;
  summary: string;
  themes: string[];
  neuralConnection: string;
}
