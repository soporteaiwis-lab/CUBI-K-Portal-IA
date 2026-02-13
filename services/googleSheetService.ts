import { User, ClassModule, Progress, UserRole } from '../types';

/**
 * ============================================================================
 * ARCHITECTURA DE DATOS - GOOGLE SHEETS (V2)
 * ============================================================================
 * 
 * TAB 2: "Clases" - ACTUALIZADO
 * Columns:
 * A: ID (UUID)
 * B: Title
 * C: Description
 * D: Phase
 * E: Week
 * F: VideoSource ('youtube' | 'drive')
 * G: FileID (The specific ID for embed)
 * H: ThumbnailUrl
 * I: Transcript_Text (Large Text Cell)
 * J: AI_Summary
 * K: Quiz_Data_JSON
 * L: Resources_JSON
 * 
 * ============================================================================
 */

// MOCK DATA
const MOCK_USERS: User[] = [
  {
    id: 'u1',
    name: 'Armin Salazar',
    email: 'armin@aiwis.cl',
    role: UserRole.ADMIN,
    avatarUrl: 'https://picsum.photos/seed/armin/200',
    company: 'AIWIS'
  },
  {
    id: 'u2',
    name: 'Juan Perez',
    email: 'jperez@cubik.com',
    role: UserRole.STUDENT,
    avatarUrl: 'https://picsum.photos/seed/student/200',
    company: 'CUBI-K'
  }
];

const SAMPLE_TRANSCRIPT = `
Bienvenidos a la clase de Introducción a la IA Generativa.
Hoy vamos a hablar de cómo los LLMs transforman el negocio.
Punto 1: La IA no reemplaza humanos, reemplaza tareas repetitivas.
Punto 2: El Prompt Engineering es la nueva habilidad blanda esencial.
Armin mencionó que para 2025, el 40% de las tareas administrativas serán asistidas por IA.
En conclusión, la adopción temprana es clave para la competitividad.
`;

const MOCK_CLASSES: ClassModule[] = [
  {
    id: 'c1',
    title: 'Introducción a la IA Generativa',
    description: 'Conceptos fundamentales de LLMs y su impacto en la industria corporativa.',
    phase: 'Fase 1: Adopción',
    week: 1,
    videoSource: 'youtube',
    fileId: 'dQw4w9WgXcQ', 
    thumbnailUrl: 'https://picsum.photos/seed/ai1/800/600',
    transcript: SAMPLE_TRANSCRIPT,
    aiSummary: 'Esta clase cubre los fundamentos de la IA Generativa, desmintiendo mitos sobre el reemplazo laboral y enfocándose en la automatización de tareas.',
    quiz: [
        { question: "¿Qué reemplaza principalmente la IA?", options: ["Humanos", "Tareas repetitivas", "Gerentes", "Nada"], correctAnswer: 1 },
        { question: "¿Qué habilidad es esencial según la clase?", options: ["Java", "Python", "Prompt Engineering", "Excel"], correctAnswer: 2 }
    ],
    resources: [{ label: 'Guía de Prompting', url: '#', type: 'pdf' }]
  },
  {
    id: 'c2',
    title: 'Grabación: Workshop Google Meet',
    description: 'Sesión en vivo sobre automatización con AppSheet y Gemini.',
    phase: 'Fase 2: Proyecto',
    week: 2,
    videoSource: 'drive',
    fileId: '1234567890_MOCK_DRIVE_ID', // Example Drive ID
    thumbnailUrl: 'https://picsum.photos/seed/meet/800/600',
    transcript: "Hola a todos, en este workshop de Meet vamos a conectar...",
    aiSummary: 'Grabación de la sesión en vivo enfocada en AppSheet.',
    quiz: [
        { question: "¿Qué herramienta usamos?", options: ["Zoom", "Meet", "Teams", "Skype"], correctAnswer: 1 }
    ],
    resources: []
  }
];

const MOCK_PROGRESS: Progress[] = [
  { id: 'p1', userId: 'u2', classId: 'c1', status: 'in-progress', score: 0, lastAccessed: new Date().toISOString() }
];

// --- SERVICE IMPLEMENTATION ---

class GoogleSheetService {
  private async simulateLatency() {
    return new Promise(resolve => setTimeout(resolve, 600));
  }

  // --- GAS SIMULATION (Prompt 1 Request) ---
  /**
   * Simulates fetching metadata from a Google Meet recording in Drive.
   * In production, this calls google.script.run.fetchMeetContent(fileId)
   */
  async fetchMeetContent(fileId: string): Promise<{ title: string, duration: string, owner: string }> {
      await this.simulateLatency();
      // Mock response representing Drive API v3 file metadata
      return {
          title: "Grabación_CUBIK_Sesion_2.mp4",
          duration: "45:00",
          owner: "armin@aiwis.cl"
      };
  }

  // --- STANDARD CRUD ---

  async getUsers(): Promise<User[]> {
    await this.simulateLatency();
    const stored = localStorage.getItem('cubik_users');
    return stored ? JSON.parse(stored) : MOCK_USERS;
  }

  async getClasses(): Promise<ClassModule[]> {
    await this.simulateLatency();
    const stored = localStorage.getItem('cubik_classes');
    return stored ? JSON.parse(stored) : MOCK_CLASSES;
  }

  async getProgress(userId?: string): Promise<Progress[]> {
    await this.simulateLatency();
    const stored = localStorage.getItem('cubik_progress');
    let allProgress: Progress[] = stored ? JSON.parse(stored) : MOCK_PROGRESS;
    
    if (userId) {
      return allProgress.filter(p => p.userId === userId);
    }
    return allProgress;
  }

  async addClass(newClass: ClassModule): Promise<void> {
    await this.simulateLatency();
    const classes = await this.getClasses();
    classes.push(newClass);
    localStorage.setItem('cubik_classes', JSON.stringify(classes));
  }

  async deleteClass(classId: string): Promise<void> {
    await this.simulateLatency();
    let classes = await this.getClasses();
    classes = classes.filter(c => c.id !== classId);
    localStorage.setItem('cubik_classes', JSON.stringify(classes));
  }

  async updateProgress(progress: Progress): Promise<void> {
    await this.simulateLatency();
    const allProgress = await this.getProgress();
    const index = allProgress.findIndex(p => p.id === progress.id);
    
    if (index >= 0) {
      allProgress[index] = progress;
    } else {
      allProgress.push(progress);
    }
    localStorage.setItem('cubik_progress', JSON.stringify(allProgress));
  }

  async deleteUser(userId: string): Promise<void> {
    await this.simulateLatency();
    let users = await this.getUsers();
    users = users.filter(u => u.id !== userId);
    localStorage.setItem('cubik_users', JSON.stringify(users));
  }

  async resetUserPassword(userId: string): Promise<void> {
    await this.simulateLatency();
    alert(`Contraseña reseteada para usuario ${userId} (Simulación)`);
  }
}

export const db = new GoogleSheetService();