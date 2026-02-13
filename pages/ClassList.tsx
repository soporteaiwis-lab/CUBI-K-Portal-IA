import React, { useState, useMemo, useRef, useEffect } from 'react';
import { GlassCard, Button } from '../components/ui';
import { ClassModule, Progress, User, QuizQuestion } from '../types';
import { Play, CheckCircle, Award, X, MessageSquare, FileText, BrainCircuit, Send, Youtube, HardDrive } from 'lucide-react';
import { db } from '../services/googleSheetService';

interface ClassListProps {
  classes: ClassModule[];
  progress: Progress[];
  currentUser: User | null;
  onDataChange?: () => void;
}

export const ClassList: React.FC<ClassListProps> = ({ classes, progress, currentUser, onDataChange }) => {
  const [activePhase, setActivePhase] = useState<string>('Fase 1: Adopción');
  const [selectedModule, setSelectedModule] = useState<ClassModule | null>(null);
  
  // NotebookLM State
  const [activeTab, setActiveTab] = useState<'overview' | 'chat' | 'quiz'>('overview');
  const [chatHistory, setChatHistory] = useState<{role: 'user'|'ai', text: string}[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  
  // Quiz State
  const [quizAnswers, setQuizAnswers] = useState<number[]>([]);
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [quizScore, setQuizScore] = useState(0);

  // Derived State
  const phases = useMemo(() => Array.from(new Set(classes.map(c => c.phase))).sort(), [classes]);
  const filteredClasses = classes.filter(c => c.phase === activePhase);
  const completionPercent = Math.round((progress.filter(p => p.status === 'completed').length / (classes.length || 1)) * 100);

  // --- CHAT LOGIC (RAG-lite) ---
  const handleSendMessage = async () => {
    if (!chatInput.trim()) return;
    
    const userMsg = chatInput;
    setChatHistory(prev => [...prev, { role: 'user', text: userMsg }]);
    setChatInput('');
    setIsTyping(true);

    // Mock Gemini RAG response based on transcript
    setTimeout(() => {
        let response = "No encontré esa información específica en la transcripción de esta clase.";
        const transcript = selectedModule?.transcript?.toLowerCase() || "";
        
        if (transcript.includes("reemplaza") && userMsg.toLowerCase().includes("reemplaza")) {
            response = "Según la clase, la IA no viene a reemplazar a los humanos, sino a reemplazar las tareas repetitivas que realizan.";
        } else if (userMsg.toLowerCase().includes("resumen") || userMsg.toLowerCase().includes("puntos")) {
            response = selectedModule?.aiSummary || "La clase cubre los fundamentos de la IA.";
        } else if (userMsg.toLowerCase().includes("prompt")) {
            response = "El instructor mencionó que el Prompt Engineering se convertirá en una habilidad blanda esencial para el 2025.";
        }

        setChatHistory(prev => [...prev, { role: 'ai', text: response }]);
        setIsTyping(false);
    }, 1500);
  };

  // --- QUIZ LOGIC ---
  const handleSubmitQuiz = async () => {
    if (!selectedModule?.quiz) return;
    
    let correct = 0;
    selectedModule.quiz.forEach((q, idx) => {
        if (quizAnswers[idx] === q.correctAnswer) correct++;
    });
    
    const score = Math.round((correct / selectedModule.quiz.length) * 100);
    setQuizScore(score);
    setQuizSubmitted(true);

    if (score >= 80) {
        // Mark class as completed
        if (currentUser) {
            const currentProg = progress.find(p => p.classId === selectedModule.id);
            const entry: Progress = {
                id: currentProg?.id || crypto.randomUUID(),
                userId: currentUser.id,
                classId: selectedModule.id,
                status: 'completed',
                score: score,
                quizScore: score,
                lastAccessed: new Date().toISOString()
            };
            await db.updateProgress(entry);
            if(onDataChange) onDataChange();
        }
    }
  };

  return (
    <div className="space-y-8 animate-fade-in pb-20">
      
      {/* Header Gamification */}
      <GlassCard className="flex items-center justify-between bg-gradient-to-r from-purple-900/40 to-blue-900/40 border-purple-500/20">
        <div className="flex items-center gap-4">
            <div className="p-3 bg-yellow-500/20 rounded-full border border-yellow-500/30">
                <Award className="w-8 h-8 text-yellow-400" />
            </div>
            <div>
                <h2 className="text-xl font-bold text-white">Tu Progreso</h2>
                <p className="text-sm text-gray-300">Has completado el <span className="text-purple-300 font-bold">{completionPercent}%</span> del programa.</p>
            </div>
        </div>
      </GlassCard>

      {/* Tabs */}
      <div className="flex gap-4 border-b border-white/10 pb-1 overflow-x-auto">
        {phases.map(phase => (
            <button key={phase} onClick={() => setActivePhase(phase)} className={`px-4 py-2 text-sm font-bold uppercase transition-colors ${activePhase === phase ? 'text-white border-b-2 border-purple-500' : 'text-gray-500'}`}>
                {phase}
            </button>
        ))}
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredClasses.map(cls => {
            const isCompleted = progress.find(p => p.classId === cls.id)?.status === 'completed';
            return (
                <div key={cls.id} onClick={() => { setSelectedModule(cls); setActiveTab('overview'); setChatHistory([]); setQuizSubmitted(false); }} className="group cursor-pointer">
                    <div className="relative aspect-video bg-gray-900 rounded-xl overflow-hidden border border-white/10 group-hover:border-purple-500/50 transition-all shadow-lg">
                        <img src={cls.thumbnailUrl} className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" />
                        <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity">
                            <Play className="w-12 h-12 text-white fill-white/20" />
                        </div>
                        {isCompleted && <div className="absolute top-2 right-2 bg-green-500 text-white text-[10px] font-bold px-2 py-1 rounded flex items-center gap-1"><CheckCircle className="w-3 h-3"/> VISTO</div>}
                        <div className="absolute bottom-2 left-2 px-2 py-1 bg-black/60 backdrop-blur rounded text-[10px] text-gray-300 flex items-center gap-1">
                            {cls.videoSource === 'drive' ? <HardDrive className="w-3 h-3"/> : <Youtube className="w-3 h-3"/>}
                            {cls.videoSource === 'drive' ? 'Meet Recording' : 'YouTube'}
                        </div>
                    </div>
                    <h3 className="mt-3 font-bold text-gray-200 group-hover:text-purple-300 transition-colors">{cls.title}</h3>
                    <p className="text-xs text-gray-500 line-clamp-2 mt-1">{cls.description}</p>
                </div>
            );
        })}
      </div>

      {/* --- NOTEBOOK LM MODAL --- */}
      {selectedModule && (
        <div className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-xl flex items-center justify-center p-4">
            <div className="w-full max-w-6xl h-[85vh] bg-[#0f172a] border border-white/10 rounded-2xl flex flex-col md:flex-row overflow-hidden shadow-2xl">
                
                {/* Left: Video Player (Hybrid) */}
                <div className="flex-1 flex flex-col border-r border-white/10 bg-black">
                     <div className="relative w-full aspect-video bg-black">
                        {selectedModule.videoSource === 'drive' ? (
                            <iframe 
                                src={`https://drive.google.com/file/d/${selectedModule.fileId}/preview`} 
                                width="100%" height="100%" className="border-0" allow="autoplay"
                            ></iframe>
                        ) : (
                            <iframe 
                                src={`https://www.youtube.com/embed/${selectedModule.fileId}?autoplay=1`} 
                                width="100%" height="100%" className="border-0" allow="autoplay; fullscreen"
                            ></iframe>
                        )}
                     </div>
                     <div className="p-6 overflow-y-auto flex-1">
                        <h2 className="text-2xl font-bold text-white mb-2">{selectedModule.title}</h2>
                        <p className="text-gray-400 text-sm leading-relaxed">{selectedModule.description}</p>
                     </div>
                </div>

                {/* Right: NotebookLM Tools */}
                <div className="w-full md:w-[400px] flex flex-col bg-[#1e293b]">
                    {/* Tool Tabs */}
                    <div className="flex border-b border-white/10">
                        <button onClick={() => setActiveTab('overview')} className={`flex-1 py-4 text-xs font-bold uppercase flex flex-col items-center gap-1 ${activeTab === 'overview' ? 'text-purple-400 bg-white/5 border-b-2 border-purple-400' : 'text-gray-500 hover:text-white'}`}>
                            <FileText className="w-4 h-4" /> Resumen
                        </button>
                        <button onClick={() => setActiveTab('chat')} className={`flex-1 py-4 text-xs font-bold uppercase flex flex-col items-center gap-1 ${activeTab === 'chat' ? 'text-blue-400 bg-white/5 border-b-2 border-blue-400' : 'text-gray-500 hover:text-white'}`}>
                            <BrainCircuit className="w-4 h-4" /> Chat IA
                        </button>
                        <button onClick={() => setActiveTab('quiz')} className={`flex-1 py-4 text-xs font-bold uppercase flex flex-col items-center gap-1 ${activeTab === 'quiz' ? 'text-green-400 bg-white/5 border-b-2 border-green-400' : 'text-gray-500 hover:text-white'}`}>
                            <CheckCircle className="w-4 h-4" /> Quiz
                        </button>
                    </div>

                    <div className="flex-1 overflow-hidden relative">
                        {/* Tab: Overview */}
                        {activeTab === 'overview' && (
                            <div className="p-6 h-full overflow-y-auto animate-fade-in">
                                <h3 className="text-sm font-bold text-purple-300 uppercase mb-4">Análisis de IA</h3>
                                <div className="p-4 rounded-xl bg-purple-900/20 border border-purple-500/20 text-sm text-gray-300 leading-relaxed">
                                    {selectedModule.aiSummary || "No hay resumen disponible para esta clase."}
                                </div>
                                
                                <h3 className="text-sm font-bold text-gray-400 uppercase mt-8 mb-4">Recursos</h3>
                                <div className="space-y-2">
                                    {selectedModule.resources.map((res, i) => (
                                        <a key={i} href={res.url} target="_blank" className="block p-3 rounded bg-white/5 hover:bg-white/10 text-sm text-blue-300 truncate">
                                            {res.label}
                                        </a>
                                    ))}
                                    {selectedModule.resources.length === 0 && <p className="text-xs text-gray-500">Sin recursos adjuntos.</p>}
                                </div>
                            </div>
                        )}

                        {/* Tab: Chat (RAG) */}
                        {activeTab === 'chat' && (
                            <div className="flex flex-col h-full animate-fade-in">
                                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                                    <div className="p-3 rounded-lg bg-white/5 text-xs text-gray-400 text-center">
                                        Soy tu asistente de clase. Pregúntame sobre el contenido del video.
                                    </div>
                                    {chatHistory.map((msg, i) => (
                                        <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                            <div className={`max-w-[85%] p-3 rounded-xl text-sm ${msg.role === 'user' ? 'bg-blue-600 text-white rounded-br-none' : 'bg-gray-700 text-gray-200 rounded-bl-none'}`}>
                                                {msg.text}
                                            </div>
                                        </div>
                                    ))}
                                    {isTyping && <div className="text-xs text-gray-500 ml-2">Escribiendo...</div>}
                                </div>
                                <div className="p-4 border-t border-white/10 bg-black/20">
                                    <div className="relative">
                                        <input 
                                            value={chatInput}
                                            onChange={(e) => setChatInput(e.target.value)}
                                            onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                                            placeholder="Ej: ¿Qué dijo Armin sobre...?"
                                            className="w-full bg-black/50 border border-white/20 rounded-full pl-4 pr-10 py-3 text-sm text-white focus:outline-none focus:border-blue-500"
                                        />
                                        <button onClick={handleSendMessage} className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-blue-400 hover:text-white transition-colors">
                                            <Send className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Tab: Quiz */}
                        {activeTab === 'quiz' && (
                            <div className="p-6 h-full overflow-y-auto animate-fade-in">
                                {!selectedModule.quiz || selectedModule.quiz.length === 0 ? (
                                    <div className="text-center text-gray-500 mt-10">No hay quiz disponible.</div>
                                ) : quizSubmitted ? (
                                    <div className="text-center mt-10">
                                        <div className={`w-20 h-20 mx-auto rounded-full flex items-center justify-center text-2xl font-bold mb-4 ${quizScore >= 80 ? 'bg-green-500 text-black' : 'bg-red-500 text-white'}`}>
                                            {quizScore}%
                                        </div>
                                        <h3 className="text-xl font-bold text-white mb-2">{quizScore >= 80 ? '¡Aprobado!' : 'Intenta de nuevo'}</h3>
                                        <p className="text-sm text-gray-400 mb-6">Necesitas 80% para aprobar.</p>
                                        <Button onClick={() => { setQuizSubmitted(false); setQuizAnswers([]); }} variant="secondary">Reintentar</Button>
                                    </div>
                                ) : (
                                    <div className="space-y-6">
                                        {selectedModule.quiz.map((q, idx) => (
                                            <div key={idx} className="space-y-2">
                                                <p className="text-sm font-bold text-white">{idx + 1}. {q.question}</p>
                                                <div className="space-y-1">
                                                    {q.options.map((opt, optIdx) => (
                                                        <label key={optIdx} className="flex items-center gap-3 p-3 rounded-lg border border-white/10 hover:bg-white/5 cursor-pointer transition-colors">
                                                            <input 
                                                                type="radio" 
                                                                name={`q-${idx}`} 
                                                                checked={quizAnswers[idx] === optIdx}
                                                                onChange={() => {
                                                                    const newAns = [...quizAnswers];
                                                                    newAns[idx] = optIdx;
                                                                    setQuizAnswers(newAns);
                                                                }}
                                                                className="text-purple-500 focus:ring-purple-500"
                                                            />
                                                            <span className="text-sm text-gray-300">{opt}</span>
                                                        </label>
                                                    ))}
                                                </div>
                                            </div>
                                        ))}
                                        <Button onClick={handleSubmitQuiz} className="w-full mt-4">Enviar Respuestas</Button>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>

                {/* Close Button */}
                <button onClick={() => setSelectedModule(null)} className="absolute top-4 right-4 md:right-auto md:left-4 z-50 p-2 bg-black/50 rounded-full hover:bg-white/20 text-white">
                    <X className="w-6 h-6" />
                </button>
            </div>
        </div>
      )}
    </div>
  );
};