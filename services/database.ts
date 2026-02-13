import { User, Course, Enrollment, UserRole } from '../types';

/**
 * SERVICIO DE BASE DE DATOS (MOCK FIRESTORE/POSTGRES)
 * 
 * Reemplaza totalmente a Google Sheets.
 * Usa localStorage para persistencia en el navegador durante el desarrollo.
 * Estructurado para ser fácilmente reemplazado por llamadas reales a Firebase.
 */

const STORAGE_KEYS = {
  USERS: 'cubik_db_users_v2',
  COURSES: 'cubik_db_courses_v2',
  ENROLLMENTS: 'cubik_db_enrollments_v2'
};

// --- SEED DATA ---
const INITIAL_USERS: User[] = [
  { id: 'admin-1', name: 'Armin Salazar', email: 'armin@aiwis.cl', role: UserRole.ADMIN, company: 'AIWIS', avatarUrl: 'https://ui-avatars.com/api/?name=Armin+Salazar&background=8b5cf6&color=fff' },
  { id: 'user-1', name: 'Estudiante CUBI-K', email: 'alumno@cubik.com', role: UserRole.STUDENT, company: 'CUBI-K', avatarUrl: 'https://ui-avatars.com/api/?name=Estudiante+Cubik&background=3b82f6&color=fff' }
];

const INITIAL_COURSES: Course[] = [
  {
    id: 'course-1',
    title: 'Fundamentos de IA Generativa',
    description: 'Entendiendo el impacto de los LLMs en el flujo de trabajo corporativo.',
    thumbnailUrl: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&q=80&w=1000',
    phase: 'Fase 1: Adopción',
    week: 1,
    tags: ['Estrategia', 'LLMs'],
    videoUrl: 'https://www.youtube.com/embed/jKrjwon2bE4', // Ejemplo dummy
    videoSourceType: 'YOUTUBE',
    transcriptText: "Bienvenidos a la clase de fundamentos... (texto simulado extenso para contexto)",
    aiSummary: "Esta clase introduce los conceptos básicos de la IA Generativa, diferenciándola de la IA tradicional y explorando casos de uso empresariales.",
    aiKeyTakeaways: ["Diferencia entre IA Predictiva y Generativa", "El concepto de 'Prompt'", "Alucinaciones y riesgos"],
    quiz: [
      { id: 'q1', question: "¿Qué significa LLM?", options: ["Large Language Model", "Long Live Music", "Low Latency Mode", "Ninguna"], correctAnswerIndex: 0 },
      { id: 'q2', question: "¿Riesgo principal mencionado?", options: ["Costos", "Alucinaciones", "Velocidad", "Hardware"], correctAnswerIndex: 1 }
    ],
    createdAt: new Date().toISOString()
  }
];

export const db = {
  // --- USERS ---
  async getUsers(): Promise<User[]> {
    const data = localStorage.getItem(STORAGE_KEYS.USERS);
    return data ? JSON.parse(data) : INITIAL_USERS;
  },

  async getCurrentUser(): Promise<User | null> {
    // Simula sesión persistente simple
    const users = await this.getUsers();
    return users[0]; // Retorna Admin por defecto para demo, cambiar lógica en login real
  },

  async deleteUser(userId: string): Promise<void> {
    let users = await this.getUsers();
    users = users.filter(u => u.id !== userId);
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
  },

  async resetUserPassword(userId: string): Promise<void> {
    console.log(`Resetting password for user ${userId}... (mocked)`);
    return Promise.resolve();
  },

  // --- COURSES ---
  async getCourses(): Promise<Course[]> {
    const data = localStorage.getItem(STORAGE_KEYS.COURSES);
    return data ? JSON.parse(data) : INITIAL_COURSES;
  },

  async saveCourse(course: Course): Promise<void> {
    const courses = await this.getCourses();
    const existingIdx = courses.findIndex(c => c.id === course.id);
    
    if (existingIdx >= 0) {
      courses[existingIdx] = course;
    } else {
      courses.push(course);
    }
    
    localStorage.setItem(STORAGE_KEYS.COURSES, JSON.stringify(courses));
  },

  async deleteCourse(courseId: string): Promise<void> {
    let courses = await this.getCourses();
    courses = courses.filter(c => c.id !== courseId);
    localStorage.setItem(STORAGE_KEYS.COURSES, JSON.stringify(courses));
  },

  // --- ENROLLMENTS / PROGRESS ---
  async getEnrollment(userId: string, courseId: string): Promise<Enrollment | null> {
    const all = await this.getAllEnrollments();
    return all.find(e => e.userId === userId && e.courseId === courseId) || null;
  },

  async getUserProgress(userId: string): Promise<Enrollment[]> {
    const all = await this.getAllEnrollments();
    return all.filter(e => e.userId === userId);
  },

  async updateProgress(enrollment: Enrollment): Promise<void> {
    const all = await this.getAllEnrollments();
    const idx = all.findIndex(e => e.userId === enrollment.userId && e.courseId === enrollment.courseId);
    
    if (idx >= 0) {
      all[idx] = enrollment;
    } else {
      all.push(enrollment);
    }
    localStorage.setItem(STORAGE_KEYS.ENROLLMENTS, JSON.stringify(all));
  },

  async getAllEnrollments(): Promise<Enrollment[]> {
    const data = localStorage.getItem(STORAGE_KEYS.ENROLLMENTS);
    return data ? JSON.parse(data) : [];
  }
};