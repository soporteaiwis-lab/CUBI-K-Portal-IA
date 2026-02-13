import { QuizQuestion } from '../types';

/**
 * SERVICIO DE INTELIGENCIA ARTIFICIAL (GEMINI 1.5 FLASH)
 * 
 * Este servicio se encarga de:
 * 1. Generar Resúmenes y Puntos Clave.
 * 2. Crear Quizzes basados en transcripciones.
 * 3. Funcionar como Chatbot (RAG) para el "Chat con tu Clase".
 */

// NOTA: En producción, esta API Key debe venir de process.env o un proxy seguro.
// Por ahora, asumimos que el usuario la configura o la inyecta.
const API_KEY = localStorage.getItem('GEMINI_API_KEY') || ''; 

const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${API_KEY}`;

export const aiService = {
  
  /**
   * Verifica si hay API Key configurada
   */
  hasKey: () => !!API_KEY,

  /**
   * Genera metadata completa para una nueva clase (Ingesta)
   */
  async processClassContent(transcript: string): Promise<{ summary: string, takeaways: string[], quiz: QuizQuestion[] }> {
    if (!API_KEY) return this.mockProcessing();

    const prompt = `
      Actúa como un arquitecto de aprendizaje experto. Analiza la siguiente transcripción de una clase corporativa.
      
      TRANSCRIPCIÓN:
      "${transcript.substring(0, 25000)}" (truncado por seguridad)

      TAREA:
      Genera un objeto JSON estricto con esta estructura:
      {
        "summary": "Un resumen ejecutivo de 3 lineas",
        "takeaways": ["Punto clave 1", "Punto clave 2", "Punto clave 3", "Punto clave 4"],
        "quiz": [
          {
            "id": "1",
            "question": "¿Pregunta sobre un concepto clave?",
            "options": ["Opción A", "Opción B", "Opción C", "Opción D"],
            "correctAnswerIndex": 0,
            "explanation": "Breve explicación"
          },
          ... (Total 5 preguntas)
        ]
      }
      Responde SOLO con el JSON.
    `;

    try {
      const result = await this.callGemini(prompt);
      const jsonText = result.replace(/```json/g, '').replace(/```/g, '').trim();
      return JSON.parse(jsonText);
    } catch (error) {
      console.error("Error AI Processing:", error);
      return this.mockProcessing();
    }
  },

  /**
   * Chat RAG (Retrieval Augmented Generation) para el alumno
   */
  async chatWithContext(history: {role: string, text: string}[], context: string, userQuestion: string): Promise<string> {
    if (!API_KEY) return "Modo Demo: Configura tu API Key para chatear real con el documento.";

    const prompt = `
      Eres un tutor personal IA. Tienes acceso al contenido de esta clase (Contexto).
      Responde a la pregunta del estudiante basándote EXCLUSIVAMENTE en el contexto proporcionado.
      Si la respuesta no está en el contexto, di "No se mencionó eso en esta clase".
      Sé conciso y pedagógico.

      CONTEXTO:
      ${context.substring(0, 30000)}

      PREGUNTA DEL ESTUDIANTE:
      ${userQuestion}
    `;

    return await this.callGemini(prompt);
  },

  /**
   * Llamada Base a Fetch
   */
  async callGemini(prompt: string): Promise<string> {
    const response = await fetch(GEMINI_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }]
      })
    });

    const data = await response.json();
    return data.candidates?.[0]?.content?.parts?.[0]?.text || "Error generando respuesta.";
  },

  /**
   * Fallback para cuando no hay API Key (Demo)
   */
  mockProcessing() {
    return {
      summary: "Resumen simulado: La clase cubre estrategias fundamentales de adopción tecnológica, enfocándose en la resistencia al cambio y herramientas de productividad.",
      takeaways: [
        "La IA no reemplaza humanos, reemplaza tareas.",
        "El 40% del tiempo operativo es automatizable.",
        "La seguridad de datos es la prioridad #1.",
        "Prompting es la nueva alfabetización digital."
      ],
      quiz: [
        { id: "q1", question: "¿Cuál es el enfoque principal?", options: ["Automatizar", "Despedir", "Comprar", "Vender"], correctAnswerIndex: 0, explanation: "Se busca eficiencia." },
        { id: "q2", question: "¿Herramienta mencionada?", options: ["Excel", "Gemini", "Paint", "MS-DOS"], correctAnswerIndex: 1, explanation: "Gemini es el foco." }
      ]
    };
  }
};
