import React, { useState } from 'react';
import { GlassCard, Button, Input } from '../components/ui';
import { ClassModule, User, UserRole, VideoSource, QuizQuestion } from '../types';
import { Plus, Trash2, Save, Video, Link, Sparkles, Youtube, HardDrive, Loader2, Check } from 'lucide-react';
import { db } from '../services/googleSheetService';

interface AdminManageProps {
  classes: ClassModule[];
  onRefresh: () => void;
  currentUser: User | null;
}

export const AdminManage: React.FC<AdminManageProps> = ({ classes, onRefresh, currentUser }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [isProcessingAI, setIsProcessingAI] = useState(false);
  
  // Form State
  const [videoLinkInput, setVideoLinkInput] = useState('');
  const [formData, setFormData] = useState<Partial<ClassModule>>({
    title: '',
    description: '',
    phase: 'Fase 1: Adopción',
    week: 1,
    videoSource: 'youtube',
    fileId: '',
    thumbnailUrl: 'https://picsum.photos/800/600',
    transcript: '',
    aiSummary: '',
    quiz: []
  });

  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>([]);

  // --- AI ENGINE (GEMINI SIMULATION) ---
  const handleProcessWithGemini = async () => {
    if (!videoLinkInput) return alert("Por favor ingresa un link primero.");
    
    setIsProcessingAI(true);

    // 1. Detect Source
    let source: VideoSource = 'youtube';
    let id = '';
    
    if (videoLinkInput.includes('drive.google.com')) {
        source = 'drive';
        // Mock extraction of ID from URL
        const match = videoLinkInput.match(/\/d\/(.+?)\//);
        id = match ? match[1] : '123_MOCK_DRIVE_ID';
    } else {
        // Assume Youtube
        const match = videoLinkInput.match(/(?:v=|\/)([\w-]{11})/);
        id = match ? match[1] : videoLinkInput;
    }

    // 2. Simulate API Call latency
    await new Promise(resolve => setTimeout(resolve, 2000));

    // 3. Mock AI Generation Result
    const generatedTitle = source === 'drive' ? "Workshop Meet: Automatización Avanzada" : "Tutorial: IA Generativa en 10 min";
    const generatedSummary = "Esta sesión cubre los aspectos clave de la implementación de IA. La IA analizó el video y detectó 3 temas principales: Automatización, Seguridad y Prompting.";
    const generatedTranscript = "Aquí iría la transcripción completa extraída del video o del archivo de subtítulos asociado...";
    
    const generatedQuiz: QuizQuestion[] = [
        { question: "¿Cuál es el foco principal?", options: ["Ventas", "Automatización", "RRHH", "Legal"], correctAnswer: 1 },
        { question: "¿Qué herramienta se mencionó?", options: ["Gemini", "GPT-3", "Llama", "Claude"], correctAnswer: 0 },
        { question: "¿Duración aproximada?", options: ["10 min", "30 min", "60 min", "2 horas"], correctAnswer: 1 },
        { question: "¿Nivel de dificultad?", options: ["Básico", "Intermedio", "Avanzado", "Experto"], correctAnswer: 1 },
        { question: "¿Próximo paso?", options: ["Dormir", "Practicar", "Comer", "Nada"], correctAnswer: 1 },
    ];

    setFormData(prev => ({
        ...prev,
        videoSource: source,
        fileId: id,
        title: generatedTitle,
        description: generatedSummary,
        aiSummary: generatedSummary,
        transcript: generatedTranscript
    }));
    setQuizQuestions(generatedQuiz);
    setIsProcessingAI(false);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleQuizChange = (idx: number, field: keyof QuizQuestion, value: any) => {
      const updated = [...quizQuestions];
      // @ts-ignore
      updated[idx][field] = value;
      setQuizQuestions(updated);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (currentUser?.role !== UserRole.ADMIN) return;

    const newClass: ClassModule = {
      id: crypto.randomUUID(),
      title: formData.title!,
      description: formData.description || '',
      phase: formData.phase || 'Fase 1: Adopción',
      week: Number(formData.week),
      videoSource: formData.videoSource || 'youtube',
      fileId: formData.fileId!,
      thumbnailUrl: formData.thumbnailUrl || 'https://picsum.photos/800/600',
      transcript: formData.transcript,
      aiSummary: formData.aiSummary,
      quiz: quizQuestions,
      resources: []
    };

    await db.addClass(newClass);
    setIsAdding(false);
    onRefresh();
  };

  const handleDelete = async (id: string) => {
    if (currentUser?.role !== UserRole.ADMIN) return;
    if (confirm('¿Eliminar clase?')) {
      await db.deleteClass(id);
      onRefresh();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-white">Motor de Ingesta IA</h2>
          <p className="text-gray-400">Pega un link y deja que Gemini haga el resto.</p>
        </div>
        <Button onClick={() => setIsAdding(!isAdding)} variant="primary" className="flex items-center gap-2">
          {isAdding ? 'Cancelar' : <><Plus className="w-4 h-4" /> Nueva Clase</>}
        </Button>
      </div>

      {isAdding && (
        <GlassCard className="animate-fade-in border-purple-500/30 bg-purple-900/10">
          <div className="mb-6 space-y-4">
             <label className="text-sm text-gray-400 font-bold uppercase tracking-wider">1. Fuente del Video</label>
             <div className="flex gap-2">
                 <div className="relative flex-1">
                    <Input 
                        placeholder="Pega aquí el link de YouTube o Google Drive/Meet..." 
                        value={videoLinkInput}
                        onChange={(e) => setVideoLinkInput(e.target.value)}
                        className="pr-4"
                    />
                 </div>
                 <Button 
                    onClick={handleProcessWithGemini} 
                    disabled={isProcessingAI}
                    className="bg-gradient-to-r from-teal-400 to-emerald-500 hover:from-teal-300 hover:to-emerald-400 text-black font-bold shadow-lg shadow-emerald-900/40"
                 >
                    {isProcessingAI ? (
                        <><Loader2 className="animate-spin w-4 h-4 mr-2"/> Procesando...</>
                    ) : (
                        <><Sparkles className="w-4 h-4 mr-2" /> Procesar con Gemini</>
                    )}
                 </Button>
             </div>
             <p className="text-xs text-gray-500">
                <i className="fa-brands fa-google mr-1"></i>
                Soporta grabaciones de Meet (Drive) y YouTube. La IA generará título, resumen y quiz automáticamente.
             </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6 border-t border-white/10 pt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Meta Fields */}
                <div className="space-y-2">
                    <label className="text-sm text-gray-400">Título Generado</label>
                    <Input name="title" value={formData.title} onChange={handleInputChange} required />
                </div>
                <div className="space-y-2">
                    <label className="text-sm text-gray-400">Fase</label>
                    <select name="phase" value={formData.phase} onChange={handleInputChange} className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-white">
                        <option value="Fase 1: Adopción">Fase 1: Adopción</option>
                        <option value="Fase 2: Proyecto">Fase 2: Proyecto</option>
                    </select>
                </div>
                
                {/* Summary & Transcript */}
                <div className="col-span-full space-y-2">
                    <label className="text-sm text-gray-400">Resumen IA (Editable)</label>
                    <textarea 
                        name="description" 
                        value={formData.description} 
                        onChange={handleInputChange}
                        className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-white h-20"
                    />
                </div>
            </div>

            {/* Quiz Editor */}
            <div className="space-y-4">
                <h3 className="text-lg font-bold text-white border-b border-white/10 pb-2">Quiz Generado (5 Preguntas)</h3>
                {quizQuestions.length === 0 && <p className="text-gray-500 text-sm">Procesa un video para generar el quiz.</p>}
                
                {quizQuestions.map((q, idx) => (
                    <div key={idx} className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-2">
                        <Input 
                            value={q.question} 
                            onChange={(e) => handleQuizChange(idx, 'question', e.target.value)}
                            className="font-bold text-sm bg-black/40 border-transparent focus:border-purple-500/50"
                        />
                        <div className="grid grid-cols-2 gap-2">
                            {q.options.map((opt, optIdx) => (
                                <div key={optIdx} className="flex items-center gap-2">
                                    <div className={`w-4 h-4 rounded-full border flex items-center justify-center cursor-pointer ${q.correctAnswer === optIdx ? 'border-green-500 bg-green-500/20' : 'border-gray-600'}`}
                                         onClick={() => handleQuizChange(idx, 'correctAnswer', optIdx)}
                                    >
                                        {q.correctAnswer === optIdx && <div className="w-2 h-2 bg-green-500 rounded-full"></div>}
                                    </div>
                                    <input 
                                        value={opt}
                                        onChange={(e) => {
                                            const newOpts = [...q.options];
                                            newOpts[optIdx] = e.target.value;
                                            handleQuizChange(idx, 'options', newOpts);
                                        }}
                                        className="bg-transparent text-xs text-gray-300 w-full focus:outline-none border-b border-transparent focus:border-white/20"
                                    />
                                </div>
                            ))}
                        </div>
                    </div>
                ))}
            </div>

            <div className="flex justify-end pt-4">
              <Button type="submit" className="flex items-center gap-2">
                <Save className="w-4 h-4" /> Guardar Todo en Sheets
              </Button>
            </div>
          </form>
        </GlassCard>
      )}

      {/* List */}
      <div className="grid grid-cols-1 gap-4">
        {classes.map((cls) => (
            <GlassCard key={cls.id} className="flex items-center justify-between p-4 group">
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-lg bg-gray-800 flex items-center justify-center text-gray-500">
                        {cls.videoSource === 'drive' ? <HardDrive className="w-6 h-6" /> : <Youtube className="w-6 h-6" />}
                    </div>
                    <div>
                        <h4 className="font-bold text-white">{cls.title}</h4>
                        <div className="flex gap-2 text-xs text-gray-400">
                            <span>{cls.phase}</span>
                            <span>•</span>
                            <span>{cls.quiz?.length || 0} Preguntas</span>
                            <span>•</span>
                            <span>{cls.transcript ? 'Transcrito' : 'Sin Transcripción'}</span>
                        </div>
                    </div>
                </div>
                <button onClick={() => handleDelete(cls.id)} className="p-2 text-gray-400 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all">
                    <Trash2 className="w-5 h-5" />
                </button>
            </GlassCard>
        ))}
      </div>
    </div>
  );
};