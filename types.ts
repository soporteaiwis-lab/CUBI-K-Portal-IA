export enum UserRole {
  ADMIN = 'ADMIN',
  STUDENT = 'STUDENT'
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatarUrl: string;
  company: string;
  jobTitle?: string;
}

// Estructura de Curso más robusta (PostgreSQL/Firebase style)
export interface Course {
  id: string;
  title: string;
  description: string; // Breve descripción manual
  thumbnailUrl: string;
  
  // Metadata de Organización
  phase: string; // "Fase 1", "Fase 2"
  week: number;
  tags: string[];

  // Contenido
  videoUrl: string; // URL directa (Meet, Drive, YouTube, Vimeo)
  videoSourceType: 'YOUTUBE' | 'DRIVE' | 'DIRECT';
  
  // Inteligencia & Contexto
  transcriptText: string; // El texto completo de la clase para el contexto de la IA
  transcriptUrl?: string; // Link al doc original
  
  // Generado por Gemini
  aiSummary: string; // Resumen ejecutivo
  aiKeyTakeaways: string[]; // Puntos clave
  quiz: QuizQuestion[]; // Quiz generado
  
  createdAt: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswerIndex: number;
  explanation?: string; // Explicación de por qué es correcta
}

// Tabla de Inscripción/Progreso (Join Table)
export interface Enrollment {
  userId: string;
  courseId: string;
  status: 'LOCKED' | 'AVAILABLE' | 'IN_PROGRESS' | 'COMPLETED';
  progressPercent: number; // 0-100 (Video watch progress)
  quizScore?: number;
  lastAccessedAt: string;
  notes?: string; // Notas personales del alumno
}
