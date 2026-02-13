export enum UserRole {
  ADMIN = 'admin',
  STUDENT = 'student'
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatarUrl: string;
  company: string; // e.g., "CUBI-K"
}

export type VideoSource = 'youtube' | 'drive';

export interface QuizQuestion {
  question: string;
  options: string[];
  correctAnswer: number; // index 0-3
}

export interface ClassModule {
  id: string;
  title: string;
  description: string;
  phase: string; // e.g., "Fase 1: Fundamentos"
  week: number;
  
  // New Architecture Fields
  videoSource: VideoSource;
  fileId: string; // YouTube Video ID or Google Drive File ID
  thumbnailUrl: string;
  
  // AI & Content Fields
  transcript?: string; // Long text
  aiSummary?: string;
  quiz?: QuizQuestion[];
  
  resources: ResourceLink[];
}

export interface ResourceLink {
  label: string;
  url: string;
  type: 'pdf' | 'link' | 'code';
}

export interface Progress {
  id: string;
  userId: string;
  classId: string;
  status: 'locked' | 'available' | 'in-progress' | 'completed';
  score?: number; // 0-100
  quizScore?: number; // Last quiz attempt score
  lastAccessed: string; // ISO Date
}

// Helper type for the Google Sheet Row structure simulation
export type SheetRow = (string | number | boolean)[];