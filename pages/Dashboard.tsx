import React from 'react';
import { GlassCard } from '../components/ui';
import { User, Course, Enrollment, UserRole } from '../types';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Clock, Award, TrendingUp, BookOpen } from 'lucide-react';

interface DashboardProps {
  user: User;
  progress: Enrollment[];
  classes: Course[];
}

export const Dashboard: React.FC<DashboardProps> = ({ user, progress, classes }) => {
  const completedCount = progress.filter(p => p.status === 'COMPLETED').length;
  const inProgressCount = progress.filter(p => p.status === 'IN_PROGRESS').length;
  const totalScore = progress.reduce((acc, curr) => acc + (curr.quizScore || 0), 0);
  const averageScore = completedCount > 0 ? Math.round(totalScore / completedCount) : 0;

  // Prepare Chart Data
  const chartData = classes.map(cls => {
    const prog = progress.find(p => p.courseId === cls.id);
    return {
      name: `Sem ${cls.week}`,
      score: prog?.quizScore || 0,
      status: prog?.status || 'LOCKED'
    };
  });

  const StatCard = ({ icon: Icon, label, value, subtext }: any) => (
    <GlassCard className="flex items-start justify-between">
      <div>
        <p className="text-gray-400 text-sm font-medium mb-1">{label}</p>
        <h3 className="text-3xl font-bold text-white mb-1">{value}</h3>
        <p className="text-xs text-purple-300">{subtext}</p>
      </div>
      <div className="p-3 bg-white/5 rounded-xl border border-white/10">
        <Icon className="w-6 h-6 text-purple-400" />
      </div>
    </GlassCard>
  );

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="mb-8">
        <h2 className="text-3xl font-bold mb-2">Hola, {user.name.split(' ')[0]} 👋</h2>
        <p className="text-gray-400">Bienvenido al Portal de Adopción de IA de {user.company}.</p>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          icon={Award} 
          label="Cursos Completados" 
          value={completedCount} 
          subtext={`${(completedCount / classes.length * 100).toFixed(0)}% del total`} 
        />
        <StatCard 
          icon={Clock} 
          label="En Progreso" 
          value={inProgressCount} 
          subtext="Sigue aprendiendo" 
        />
        <StatCard 
          icon={TrendingUp} 
          label="Puntaje Promedio" 
          value={`${averageScore}%`} 
          subtext="Rendimiento global" 
        />
        <StatCard 
          icon={BookOpen} 
          label="Total Módulos" 
          value={classes.length} 
          subtext="Asignados a ti" 
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-8">
        {/* Progress Chart */}
        <div className="lg:col-span-2">
          <GlassCard className="h-full min-h-[400px]">
            <h3 className="text-xl font-bold mb-6">Rendimiento por Módulo</h3>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <XAxis 
                    dataKey="name" 
                    stroke="#94a3b8" 
                    fontSize={12} 
                    tickLine={false} 
                    axisLine={false} 
                  />
                  <YAxis 
                    stroke="#94a3b8" 
                    fontSize={12} 
                    tickLine={false} 
                    axisLine={false} 
                  />
                  <Tooltip 
                    cursor={{fill: 'rgba(255,255,255,0.05)'}}
                    contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', color: '#fff' }}
                  />
                  <Bar dataKey="score" radius={[4, 4, 0, 0]}>
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.score > 70 ? '#8b5cf6' : '#3b82f6'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </GlassCard>
        </div>

        {/* Recent Activity / Next Class */}
        <div className="lg:col-span-1">
          <GlassCard className="h-full">
            <h3 className="text-xl font-bold mb-6">Próxima Clase</h3>
            {classes.filter(c => {
               const p = progress.find(pr => pr.courseId === c.id);
               return p?.status === 'IN_PROGRESS' || p?.status === 'AVAILABLE';
            }).slice(0, 1).map(nextClass => (
              <div key={nextClass.id} className="group cursor-pointer">
                <div className="relative overflow-hidden rounded-xl mb-4 aspect-video">
                  <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition-all z-10 flex items-center justify-center">
                    <div className="w-12 h-12 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center border border-white/30 group-hover:scale-110 transition-transform">
                      <div className="w-0 h-0 border-t-[8px] border-t-transparent border-l-[14px] border-l-white border-b-[8px] border-b-transparent ml-1"></div>
                    </div>
                  </div>
                  <img src={nextClass.thumbnailUrl} alt={nextClass.title} className="w-full h-full object-cover" />
                </div>
                <p className="text-xs font-bold text-blue-400 uppercase mb-1">{nextClass.phase}</p>
                <h4 className="font-bold text-lg leading-tight group-hover:text-purple-400 transition-colors">{nextClass.title}</h4>
                <p className="text-sm text-gray-400 mt-2 line-clamp-2">{nextClass.description}</p>
                <button className="mt-4 text-sm font-semibold text-white underline decoration-purple-500 decoration-2 underline-offset-4 hover:decoration-blue-500 transition-all">
                  Continuar Viendo
                </button>
              </div>
            ))}
            {classes.filter(c => {
               const p = progress.find(pr => pr.courseId === c.id);
               return p?.status === 'IN_PROGRESS' || p?.status === 'AVAILABLE';
            }).length === 0 && (
               <div className="flex flex-col items-center justify-center h-[200px] text-gray-500 text-center">
                 <Award className="w-12 h-12 mb-2 opacity-50" />
                 <p>¡Todo al día!</p>
                 <p className="text-sm">Has completado tus tareas pendientes.</p>
               </div>
            )}
          </GlassCard>
        </div>
      </div>
    </div>
  );
};