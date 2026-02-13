import React, { useState } from 'react';
import { GlassCard, Button, Input } from '../components/ui';
import { Course, User, UserRole, QuizQuestion } from '../types';
import { Plus, Trash2, Save, Sparkles, Youtube, HardDrive, Loader2, Link as LinkIcon } from 'lucide-react';
import { db } from '../services/database';
import { aiService } from '../services/ai';

interface AdminManageProps {
  courses: Course[];
  onRefresh: () => void;
  currentUser: User | null;
}

export const AdminManage: React.FC<AdminManageProps> = ({ courses, onRefresh, currentUser }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [isProcessingAI, setIsProcessingAI] = useState(false);
  
  // Inputs de Ingesta
  const [videoUrl, setVideoUrl] = useState('');
  const [transcriptUrl, setTranscriptUrl] = useState(''); // Opcional para mostrar link
  const [transcriptText, setTranscriptText] = useState(''); // Texto real para la IA
  
  const [formData, setFormData] = useState<Partial<Course>>({
    title: '',
    description: '',
    phase: 'Fase 1: Adopción',
    week: 1,
    tags: [],
    thumbnailUrl: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&auto=format&fit=crop',
    aiSummary: '',
    aiKeyTakeaways: [],
    quiz: []
  });

  // --- AI ENGINE ---
  const handleProcessWithGemini = async () => {
    if (!transcriptText && transcriptText.length < 50) {
        alert("Por favor pega el TEXTO de la transcripción (o un texto largo) para que la IA pueda analizarlo.");
        return;
    }
    
    setIsProcessingAI(true);
    
    try {
        const result = await aiService.processClassContent(transcriptText);
        setFormData(prev => ({
            ...prev,
            title: prev.title || "Clase Generada por IA",
            aiSummary: result.summary,
            aiKeyTakeaways: result.takeaways,
            quiz: result.quiz
        }));
    } catch (e) {
        alert("Error procesando con Gemini. Verifica tu API Key.");
    } finally {
        setIsProcessingAI(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (currentUser?.role !== UserRole.ADMIN) return;

    // Detect Source Type
    let sourceType: 'YOUTUBE' | 'DRIVE' | 'DIRECT' = 'DIRECT';
    if (videoUrl.includes('youtube') || videoUrl.includes('youtu.be')) sourceType = 'YOUTUBE';
    if (videoUrl.includes('drive.google') || videoUrl.includes('docs.google')) sourceType = 'DRIVE';

    const newCourse: Course = {
      id: crypto.randomUUID(),
      title: formData.title || 'Sin Título',
      description: formData.description || '',
      phase: formData.phase || 'Fase 1: Adopción',
      week: Number(formData.week),
      tags: formData.tags || [],
      videoUrl: videoUrl,
      videoSourceType: sourceType,
      thumbnailUrl: formData.thumbnailUrl!,
      transcriptText: transcriptText,
      transcriptUrl: transcriptUrl,
      aiSummary: formData.aiSummary || '',
      aiKeyTakeaways: formData.aiKeyTakeaways || [],
      quiz: formData.quiz || [],
      createdAt: new Date().toISOString()
    };

    await db.saveCourse(newCourse);
    setIsAdding(false);
    resetForm();
    onRefresh();
  };

  const resetForm = () => {
      setVideoUrl('');
      setTranscriptText('');
      setTranscriptUrl('');
      setFormData({
          title: '', description: '', phase: 'Fase 1: Adopción', week: 1, 
          thumbnailUrl: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&auto=format&fit=crop',
          aiSummary: '', quiz: []
      });
  };

  const handleDelete = async (id: string) => {
    if (confirm('¿Eliminar clase de la base de datos?')) {
      await db.deleteCourse(id);
      onRefresh();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-white">Gestión de Contenidos</h2>
          <p className="text-gray-400">Ingesta de Clases con Motor Gemini</p>
        </div>
        <Button onClick={() => setIsAdding(!isAdding)} variant="primary" className="flex items-center gap-2">
          {isAdding ? 'Cancelar' : <><Plus className="w-4 h-4" /> Nueva Clase</>}
        </Button>
      </div>

      {isAdding && (
        <GlassCard className="animate-fade-in border-blue-500/30 bg-blue-900/10">
          <div className="space-y-6">
             {/* 1. MEDIA INPUTS */}
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 <div className="space-y-2">
                     <label className="text-xs font-bold uppercase text-gray-400">1. URL del Video (Meet/YouTube)</label>
                     <div className="relative">
                        <Youtube className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500"/>
                        <Input placeholder="https://..." value={videoUrl} onChange={e => setVideoUrl(e.target.value)} className="pl-10" />
                     </div>
                 </div>
                 <div className="space-y-2">
                     <label className="text-xs font-bold uppercase text-gray-400">2. URL Transcripción (Opcional)</label>
                     <div className="relative">
                        <LinkIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500"/>
                        <Input placeholder="https://docs.google.com/..." value={transcriptUrl} onChange={e => setTranscriptUrl(e.target.value)} className="pl-10" />
                     </div>
                 </div>
             </div>

             {/* 2. TRANSCRIPT TEXT AREA (CRITICAL FOR AI) */}
             <div className="space-y-2">
                 <div className="flex justify-between items-end">
                    <label className="text-xs font-bold uppercase text-gray-400">3. Pegar Texto Transcripción (Contexto para IA)</label>
                    <Button 
                        onClick={handleProcessWithGemini} 
                        disabled={isProcessingAI || !transcriptText}
                        className="py-1 px-3 text-xs bg-gradient-to-r from-teal-400 to-emerald-500 hover:from-teal-300 text-black font-bold"
                    >
                        {isProcessingAI ? <Loader2 className="animate-spin w-3 h-3 mr-1"/> : <Sparkles className="w-3 h-3 mr-1"/>}
                        Generar Contenido IA
                    </Button>
                 </div>
                 <textarea 
                    className="w-full h-32 bg-black/30 border border-white/10 rounded-xl p-4 text-xs text-gray-300 font-mono focus:outline-none focus:border-teal-500"
                    placeholder="Pega aquí el texto completo de la clase para que Gemini pueda leerlo, resumirlo y crear el quiz..."
                    value={transcriptText}
                    onChange={e => setTranscriptText(e.target.value)}
                 />
             </div>

             <div className="border-t border-white/10 my-4"></div>

             {/* 3. GENERATED METADATA FORM */}
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 <div className="space-y-2">
                     <label className="text-xs text-gray-500">Título</label>
                     <Input value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} />
                 </div>
                 <div className="space-y-2">
                     <label className="text-xs text-gray-500">Fase</label>
                     <select 
                        className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-white"
                        value={formData.phase}
                        onChange={e => setFormData({...formData, phase: e.target.value})}
                     >
                         <option>Fase 1: Adopción</option>
                         <option>Fase 2: Estrategia</option>
                         <option>Fase 3: Implementación</option>
                     </select>
                 </div>
                 <div className="col-span-full space-y-2">
                     <label className="text-xs text-gray-500">Resumen IA</label>
                     <textarea 
                        className="w-full h-20 bg-black/20 border border-white/10 rounded-xl p-3 text-white"
                        value={formData.aiSummary}
                        onChange={e => setFormData({...formData, aiSummary: e.target.value})}
                     />
                 </div>
             </div>
             
             {/* QUIZ PREVIEW */}
             {formData.quiz && formData.quiz.length > 0 && (
                 <div className="bg-white/5 rounded-xl p-4">
                     <h4 className="text-sm font-bold text-white mb-2">Quiz Generado ({formData.quiz.length} preguntas)</h4>
                     <div className="space-y-2">
                         {formData.quiz.map((q, i) => (
                             <div key={i} className="text-xs text-gray-400 border-l-2 border-purple-500 pl-2">
                                 {q.question}
                             </div>
                         ))}
                     </div>
                 </div>
             )}

             <div className="flex justify-end">
                <Button onClick={handleSubmit} className="flex items-center gap-2 px-8">
                    <Save className="w-4 h-4" /> Guardar Curso
                </Button>
             </div>
          </div>
        </GlassCard>
      )}

      {/* List */}
      <div className="grid grid-cols-1 gap-4">
        {courses.map((course) => (
            <GlassCard key={course.id} className="flex items-center justify-between p-4 group hover:bg-white/5">
                <div className="flex items-center gap-4">
                    <div className="w-16 h-10 rounded bg-gray-800 overflow-hidden relative">
                        <img src={course.thumbnailUrl} className="w-full h-full object-cover opacity-60" alt=""/>
                        <div className="absolute inset-0 flex items-center justify-center">
                            {course.videoSourceType === 'YOUTUBE' ? <Youtube className="w-4 h-4 text-white"/> : <HardDrive className="w-4 h-4 text-white"/>}
                        </div>
                    </div>
                    <div>
                        <h4 className="font-bold text-white text-sm">{course.title}</h4>
                        <div className="flex gap-2 text-xs text-gray-500 mt-1">
                            <span>{course.phase}</span>
                            <span>•</span>
                            <span>{course.week ? `Semana ${course.week}` : 'General'}</span>
                        </div>
                    </div>
                </div>
                <div className="flex items-center gap-4">
                    {course.aiSummary && (
                        <span className="px-2 py-1 rounded bg-teal-500/10 text-teal-500 text-[10px] border border-teal-500/20">
                            IA Processed
                        </span>
                    )}
                    <button onClick={() => handleDelete(course.id)} className="p-2 text-gray-600 hover:text-red-400 hover:bg-red-500/10 rounded transition-all">
                        <Trash2 className="w-4 h-4" />
                    </button>
                </div>
            </GlassCard>
        ))}
      </div>
    </div>
  );
};