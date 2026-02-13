import React, { useState, useMemo } from 'react';
import { GlassCard, Button } from '../components/ui';
import { Course, Enrollment, User } from '../types';
import { Play, CheckCircle, Award, X, FileText, BrainCircuit, Send, Youtube, HardDrive, Link as LinkIcon, Lock } from 'lucide-react';
import { db } from '../services/database';
import { aiService } from '../services/ai';

interface ClassListProps {
  courses: Course[];
  enrollments: Enrollment[];
  currentUser: User | null;
  onDataChange?: () => void;
}

export const ClassList: React.FC<ClassListProps> = ({ courses, enrollments, currentUser, onDataChange }) => {
  const [activePhase, setActivePhase] = useState<string>('Fase 1: Adopción');
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  
  // Learning Hub State
  const [activeTab, setActiveTab] = useState<'overview' | 'chat' | 'quiz'>('overview');
  const [chatHistory, setChatHistory] = useState<{role: string, text: string}[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  
  // Quiz State
  const [quizAnswers, setQuizAnswers] = useState<number[]>([]);
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [quizScore, setQuizScore] = useState(0);

  // Stats
  const phases = useMemo(() => {
      const p = Array.from(new Set(courses.map(c => c.phase))).sort();
      return p.length > 0 ? p : ['Fase 1: Adopción'];
  }, [courses]);
  
  const filteredCourses = courses.filter(c => c.phase === activePhase);
  const completedCount = enrollments.filter(e => e.status === 'COMPLETED').length;
  const progressPercent = courses.length > 0 ? Math.round((completedCount / courses.length) * 100) : 0;

  // --- HANDLERS ---
  
  const handleSendMessage = async () => {
    if (!chatInput.trim() || !selectedCourse) return;
    
    const userMsg = chatInput;
    setChatHistory(prev => [...prev, { role: 'user', text: userMsg }]);
    setChatInput('');
    setIsTyping(true);

    try {
        const response = await aiService.chatWithContext(chatHistory, selectedCourse.transcriptText, userMsg);
        setChatHistory(prev => [...prev, { role: 'ai', text: response }]);
    } catch (e) {
        setChatHistory(prev => [...prev, { role: 'ai', text: "Lo siento, tuve un error de conexión." }]);
    } finally {
        setIsTyping(false);
    }
  };

  const handleSubmitQuiz = async () => {
    if (!selectedCourse?.quiz) return;
    
    let correct = 0;
    selectedCourse.quiz.forEach((q, idx) => {
        if (quizAnswers[idx] === q.correctAnswerIndex) correct++;
    });
    
    const score = Math.round((correct / selectedCourse.quiz.length) * 100);
    setQuizScore(score);
    setQuizSubmitted(true);

    if (score >= 80 && currentUser) {
        // Update Progress
        const enrollment: Enrollment = {
            userId: currentUser.id,
            courseId: selectedCourse.id,
            status: 'COMPLETED',
            progressPercent: 100,
            quizScore: score,
            lastAccessedAt: new Date().toISOString()
        };
        await db.updateProgress(enrollment);
        if (onDataChange) onDataChange();
    }
  };

  return (
    <div className="space-y-8 animate-fade-in pb-24">
      
      {/* Gamification Header */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-purple-900/60 to-blue-900/60 border border-white/10 p-8 flex items-center justify-between">
         <div className="flex items-center gap-6 relative z-10">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-yellow-400 to-orange-500 flex items-center justify-center shadow-lg shadow-orange-500/20">
                <Award className="w-8 h-8 text-white" />
            </div>
            <div>
                <h2 className="text-2xl font-bold text-white mb-1">Certificación IA</h2>
                <div className="flex items-center gap-3">
                    <div className="h-2 w-32 bg-gray-700 rounded-full overflow-hidden">
                        <div className="h-full bg-white transition-all duration-1000" style={{ width: `${progressPercent}%` }}></div>
                    </div>
                    <span className="text-sm font-mono text-blue-200">{progressPercent}% Completado</span>
                </div>
            </div>
         </div>
         {/* Background Decoration */}
         <div className="absolute right-0 top-0 h-full w-1/3 bg-gradient-to-l from-blue-500/10 to-transparent pointer-events-none"></div>
      </div>

      {/* Phases Navigation */}
      <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
        {phases.map(phase => (
            <button
                key={phase}
                onClick={() => setActivePhase(phase)}
                className={`px-6 py-3 rounded-xl text-sm font-bold whitespace-nowrap transition-all ${
                    activePhase === phase 
                    ? 'bg-white text-black shadow-lg shadow-white/10' 
                    : 'bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white'
                }`}
            >
                {phase}
            </button>
        ))}
      </div>

      {/* Courses Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredCourses.map(course => {
            const status = enrollments.find(e => e.courseId === course.id)?.status || 'AVAILABLE';
            const isCompleted = status === 'COMPLETED';

            return (
                <div 
                    key={course.id} 
                    onClick={() => { setSelectedCourse(course); setActiveTab('overview'); setChatHistory([]); setQuizSubmitted(false); }}
                    className="group relative cursor-pointer flex flex-col gap-3"
                >
                    <div className="relative aspect-video rounded-xl overflow-hidden bg-gray-900 border border-white/10 group-hover:border-purple-500/50 group-hover:shadow-[0_0_30px_rgba(139,92,246,0.3)] transition-all duration-300">
                        <img src={course.thumbnailUrl} alt="" className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" />
                        
                        <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 flex items-center justify-center transition-all">
                            <div className="w-12 h-12 rounded-full bg-white/20 backdrop-blur-sm border border-white/40 flex items-center justify-center transform scale-90 group-hover:scale-105 transition-transform">
                                <Play className="w-5 h-5 text-white fill-white" />
                            </div>
                        </div>

                        {/* Badges */}
                        <div className="absolute top-2 left-2 flex gap-1">
                            {course.videoSourceType === 'DRIVE' && <span className="p-1 rounded bg-black/60 text-white"><HardDrive className="w-3 h-3"/></span>}
                            {course.videoSourceType === 'YOUTUBE' && <span className="p-1 rounded bg-red-600 text-white"><Youtube className="w-3 h-3"/></span>}
                        </div>

                        {isCompleted && (
                            <div className="absolute bottom-2 right-2 bg-green-500 text-black text-[10px] font-bold px-2 py-1 rounded flex items-center gap-1">
                                <CheckCircle className="w-3 h-3" /> COMPLETADO
                            </div>
                        )}
                    </div>
                    
                    <div>
                        <h3 className="font-bold text-white group-hover:text-purple-300 transition-colors line-clamp-1">{course.title}</h3>
                        <p className="text-xs text-gray-400 mt-1 line-clamp-2">{course.description}</p>
                        <div className="flex flex-wrap gap-2 mt-2">
                            {course.tags?.map(tag => (
                                <span key={tag} className="text-[10px] bg-white/5 px-2 py-0.5 rounded text-gray-500">#{tag}</span>
                            ))}
                        </div>
                    </div>
                </div>
            );
        })}
      </div>

      {/* --- LEARNING HUB MODAL --- */}
      {selectedCourse && (
        <div className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-xl flex items-center justify-center p-0 md:p-6 animate-fade-in">
            <div className="w-full h-full md:max-w-7xl md:h-[90vh] bg-[#0f172a] md:rounded-3xl border border-white/10 flex flex-col lg:flex-row overflow-hidden shadow-2xl relative">
                
                {/* Close Button Mobile */}
                <button onClick={() => setSelectedCourse(null)} className="absolute top-4 right-4 z-50 p-2 bg-black/50 rounded-full lg:hidden text-white">
                    <X className="w-6 h-6" />
                </button>

                {/* LEFT: MEDIA PLAYER */}
                <div className="w-full lg:w-2/3 bg-black flex flex-col border-r border-white/10">
                    <div className="relative w-full aspect-video bg-black">
                        {selectedCourse.videoSourceType === 'DRIVE' ? (
                            <div className="absolute inset-0 flex items-center justify-center text-gray-500 bg-gray-900">
                                <p>Cargando Meet Player...</p>
                                {/* In production, fetch Drive video stream URL */}
                                <iframe src={selectedCourse.videoUrl} className="w-full h-full" allowFullScreen></iframe>
                            </div>
                        ) : (
                            <iframe 
                                src={`${selectedCourse.videoUrl}?autoplay=1&modestbranding=1&rel=0`} 
                                className="w-full h-full border-0" 
                                allow="autoplay; encrypted-media; fullscreen"
                            ></iframe>
                        )}
                    </div>
                    <div className="p-6 md:p-8 overflow-y-auto flex-1 bg-[#0f172a]">
                        <div className="flex items-center gap-3 mb-4">
                            <span className="px-3 py-1 rounded-full bg-purple-500/20 text-purple-300 text-xs font-bold uppercase tracking-wider">{selectedCourse.phase}</span>
                            <span className="text-gray-500 text-xs">• Semana {selectedCourse.week}</span>
                        </div>
                        <h1 className="text-2xl md:text-3xl font-bold text-white mb-4">{selectedCourse.title}</h1>
                        <p className="text-gray-400 leading-relaxed text-sm md:text-base">{selectedCourse.description}</p>
                    </div>
                </div>

                {/* RIGHT: NOTEBOOK LM (AI TOOLS) */}
                <div className="w-full lg:w-1/3 flex flex-col bg-[#1e293b]">
                    {/* Navigation Tabs */}
                    <div className="flex border-b border-white/10">
                        <button onClick={() => setActiveTab('overview')} className={`flex-1 py-4 text-xs font-bold uppercase flex flex-col items-center gap-2 transition-all ${activeTab === 'overview' ? 'text-white bg-white/5 border-b-2 border-purple-500' : 'text-gray-500 hover:text-gray-300'}`}>
                            <FileText className="w-4 h-4" /> Resumen
                        </button>
                        <button onClick={() => setActiveTab('chat')} className={`flex-1 py-4 text-xs font-bold uppercase flex flex-col items-center gap-2 transition-all ${activeTab === 'chat' ? 'text-white bg-white/5 border-b-2 border-blue-500' : 'text-gray-500 hover:text-gray-300'}`}>
                            <BrainCircuit className="w-4 h-4" /> Chat IA
                        </button>
                        <button onClick={() => setActiveTab('quiz')} className={`flex-1 py-4 text-xs font-bold uppercase flex flex-col items-center gap-2 transition-all ${activeTab === 'quiz' ? 'text-white bg-white/5 border-b-2 border-green-500' : 'text-gray-500 hover:text-gray-300'}`}>
                            <CheckCircle className="w-4 h-4" /> Quiz
                        </button>
                    </div>

                    <div className="flex-1 overflow-hidden relative bg-[#0f172a]/50">
                        {/* TAB: OVERVIEW */}
                        {activeTab === 'overview' && (
                            <div className="p-6 h-full overflow-y-auto animate-fade-in space-y-6">
                                <div className="bg-purple-900/20 border border-purple-500/20 p-5 rounded-2xl">
                                    <h3 className="text-purple-300 font-bold text-sm uppercase mb-3 flex items-center gap-2">
                                        <Award className="w-4 h-4" /> Resumen Ejecutivo
                                    </h3>
                                    <p className="text-sm text-gray-300 leading-relaxed">{selectedCourse.aiSummary}</p>
                                </div>
                                
                                <div>
                                    <h3 className="text-white font-bold text-sm uppercase mb-3">Puntos Clave</h3>
                                    <ul className="space-y-3">
                                        {selectedCourse.aiKeyTakeaways?.map((point, i) => (
                                            <li key={i} className="flex gap-3 text-sm text-gray-400">
                                                <span className="w-5 h-5 rounded-full bg-gray-800 flex items-center justify-center text-xs font-bold shrink-0">{i+1}</span>
                                                {point}
                                            </li>
                                        ))}
                                    </ul>
                                </div>

                                {selectedCourse.transcriptUrl && (
                                    <a href={selectedCourse.transcriptUrl} target="_blank" rel="noreferrer" className="flex items-center gap-3 p-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 transition-colors group">
                                        <FileText className="w-5 h-5 text-gray-500 group-hover:text-white" />
                                        <span className="text-sm text-gray-400 group-hover:text-white">Ver Transcripción Completa</span>
                                        <LinkIcon className="w-4 h-4 text-gray-600 ml-auto" />
                                    </a>
                                )}
                            </div>
                        )}

                        {/* TAB: CHAT */}
                        {activeTab === 'chat' && (
                            <div className="flex flex-col h-full animate-fade-in">
                                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                                    <div className="p-4 rounded-2xl bg-white/5 border border-white/5 text-sm text-gray-400 text-center mx-4 mt-4">
                                        <p>🤖 Soy el asistente de este documento.</p>
                                        <p>Pregúntame cualquier cosa sobre la clase.</p>
                                    </div>
                                    {chatHistory.map((msg, i) => (
                                        <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                            <div className={`max-w-[85%] p-3 rounded-2xl text-sm ${msg.role === 'user' ? 'bg-blue-600 text-white rounded-br-sm' : 'bg-gray-800 text-gray-200 rounded-bl-sm border border-white/10'}`}>
                                                {msg.text}
                                            </div>
                                        </div>
                                    ))}
                                    {isTyping && (
                                        <div className="flex gap-2 ml-4">
                                            <span className="w-2 h-2 rounded-full bg-gray-600 animate-bounce"></span>
                                            <span className="w-2 h-2 rounded-full bg-gray-600 animate-bounce delay-100"></span>
                                            <span className="w-2 h-2 rounded-full bg-gray-600 animate-bounce delay-200"></span>
                                        </div>
                                    )}
                                </div>
                                <div className="p-4 border-t border-white/10 bg-black/20 backdrop-blur">
                                    <div className="relative">
                                        <input 
                                            value={chatInput}
                                            onChange={(e) => setChatInput(e.target.value)}
                                            onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                                            placeholder="Ej: ¿Cuál es el riesgo principal?"
                                            className="w-full bg-black/50 border border-white/20 rounded-full pl-5 pr-12 py-3 text-sm text-white focus:outline-none focus:border-blue-500 transition-colors"
                                        />
                                        <button 
                                            onClick={handleSendMessage}
                                            disabled={!chatInput.trim()}
                                            className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-blue-600 rounded-full text-white hover:bg-blue-500 disabled:opacity-50 disabled:bg-gray-700 transition-all"
                                        >
                                            <Send className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* TAB: QUIZ */}
                        {activeTab === 'quiz' && (
                            <div className="p-6 h-full overflow-y-auto animate-fade-in flex flex-col">
                                {quizSubmitted ? (
                                    <div className="flex-1 flex flex-col items-center justify-center text-center">
                                        <div className={`w-24 h-24 rounded-full flex items-center justify-center text-3xl font-bold mb-6 ${quizScore >= 80 ? 'bg-green-500 text-black shadow-[0_0_30px_rgba(34,197,94,0.4)]' : 'bg-red-500 text-white shadow-[0_0_30px_rgba(239,68,68,0.4)]'}`}>
                                            {quizScore}%
                                        </div>
                                        <h3 className="text-2xl font-bold text-white mb-2">{quizScore >= 80 ? '¡Certificado!' : 'Sigue Intentando'}</h3>
                                        <p className="text-gray-400 mb-8 max-w-xs">{quizScore >= 80 ? 'Has dominado los conceptos de esta clase.' : 'Repasa el video y vuelve a intentarlo para aprobar.'}</p>
                                        <Button onClick={() => { setQuizSubmitted(false); setQuizAnswers([]); }} variant="secondary" className="w-full max-w-xs">Intentar de Nuevo</Button>
                                    </div>
                                ) : (
                                    <div className="space-y-8 pb-8">
                                        {selectedCourse.quiz?.map((q, idx) => (
                                            <div key={q.id} className="space-y-3">
                                                <p className="text-sm font-bold text-white leading-relaxed"><span className="text-purple-400 mr-2">Q{idx+1}.</span>{q.question}</p>
                                                <div className="space-y-2 pl-4">
                                                    {q.options.map((opt, optIdx) => (
                                                        <label key={optIdx} className={`flex items-center gap-3 p-3 rounded-xl border border-white/5 cursor-pointer transition-all ${quizAnswers[idx] === optIdx ? 'bg-purple-600/20 border-purple-500' : 'hover:bg-white/5'}`}>
                                                            <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${quizAnswers[idx] === optIdx ? 'border-purple-500' : 'border-gray-600'}`}>
                                                                {quizAnswers[idx] === optIdx && <div className="w-2 h-2 rounded-full bg-purple-500"></div>}
                                                            </div>
                                                            <span className="text-sm text-gray-300">{opt}</span>
                                                            <input 
                                                                type="radio" 
                                                                name={`question-${q.id}`} 
                                                                className="hidden"
                                                                onChange={() => {
                                                                    const newAns = [...quizAnswers];
                                                                    newAns[idx] = optIdx;
                                                                    setQuizAnswers(newAns);
                                                                }}
                                                            />
                                                        </label>
                                                    ))}
                                                </div>
                                            </div>
                                        ))}
                                        <Button onClick={handleSubmitQuiz} className="w-full py-4 text-lg font-bold shadow-xl">Enviar Respuestas</Button>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>

                {/* Desktop Close Button */}
                <button 
                    onClick={() => setSelectedCourse(null)}
                    className="hidden lg:flex absolute top-6 right-6 z-50 p-2 bg-black/40 hover:bg-black/80 rounded-full text-white/50 hover:text-white transition-all"
                >
                    <X className="w-6 h-6" />
                </button>
            </div>
        </div>
      )}

    </div>
  );
};