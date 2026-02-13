import React from 'react';
import { GlassCard } from '../components/ui';
import { User, ClassModule, Progress, UserRole } from '../types';
import { Users, BookOpen, TrendingUp, Activity } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

interface AdminDashboardProps {
  users: User[];
  classes: ClassModule[];
  allProgress: Progress[];
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ users, classes, allProgress }) => {
  // Calculate Stats
  const studentCount = users.filter(u => u.role === UserRole.STUDENT).length;
  const classCount = classes.length;
  
  // Calculate Average Progress of CUBI-K Students
  const students = users.filter(u => u.role === UserRole.STUDENT);
  let totalCompletion = 0;
  
  students.forEach(student => {
    const studentProgress = allProgress.filter(p => p.userId === student.id && p.status === 'completed');
    if (classes.length > 0) {
        totalCompletion += (studentProgress.length / classes.length);
    }
  });
  
  const averageProgress = students.length > 0 
    ? Math.round((totalCompletion / students.length) * 100) 
    : 0;

  // Chart Data: Completion per Class
  const classPerformance = classes.map(cls => {
      const completedCount = allProgress.filter(p => p.classId === cls.id && p.status === 'completed').length;
      return {
          name: `Sem ${cls.week}`,
          completions: completedCount,
          title: cls.title
      };
  });

  const StatCard = ({ icon: Icon, label, value, color }: any) => (
    <GlassCard className="flex items-center gap-4 hover:bg-white/10 transition-colors cursor-default">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color}`}>
        <Icon className="w-6 h-6 text-white" />
      </div>
      <div>
        <p className="text-gray-400 text-xs uppercase tracking-wider font-semibold">{label}</p>
        <h3 className="text-2xl font-bold text-white">{value}</h3>
      </div>
    </GlassCard>
  );

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
           <h2 className="text-3xl font-bold">Dashboard Administrativo</h2>
           <p className="text-gray-400">Vista global de CUBI-K</p>
        </div>
        <div className="px-3 py-1 bg-green-500/20 border border-green-500/30 rounded-full flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
            <span className="text-xs text-green-400 font-bold uppercase">Sistema Online</span>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard 
            icon={Users} 
            label="Total Alumnos" 
            value={studentCount} 
            color="bg-gradient-to-br from-blue-500 to-blue-600 shadow-lg shadow-blue-900/40" 
        />
        <StatCard 
            icon={BookOpen} 
            label="Clases Activas" 
            value={classCount} 
            color="bg-gradient-to-br from-purple-500 to-purple-600 shadow-lg shadow-purple-900/40" 
        />
        <StatCard 
            icon={Activity} 
            label="Progreso Promedio" 
            value={`${averageProgress}%`} 
            color="bg-gradient-to-br from-emerald-500 to-emerald-600 shadow-lg shadow-emerald-900/40" 
        />
      </div>

      {/* Main Analytics Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
         {/* Chart */}
         <div className="lg:col-span-2">
            <GlassCard className="h-full min-h-[400px]">
                <div className="flex items-center justify-between mb-6">
                    <h3 className="font-bold text-lg"><i className="fa-solid fa-chart-simple mr-2 text-purple-400"></i>Retención por Clase</h3>
                </div>
                <div className="h-[300px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={classPerformance} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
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
                                contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', color: '#fff', borderRadius: '8px' }}
                                itemStyle={{ color: '#fff' }}
                            />
                            <Bar dataKey="completions" fill="#8b5cf6" radius={[4, 4, 0, 0]} barSize={40} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </GlassCard>
         </div>

         {/* Quick Actions / Notifications */}
         <div className="lg:col-span-1">
             <GlassCard className="h-full">
                <h3 className="font-bold text-lg mb-4"><i className="fa-solid fa-bell mr-2 text-yellow-400"></i>Novedades</h3>
                <div className="space-y-4">
                    {students.slice(0, 3).map(student => (
                        <div key={student.id} className="flex items-center gap-3 p-3 rounded-lg bg-white/5 border border-white/5">
                            <img src={student.avatarUrl} className="w-8 h-8 rounded-full" alt="" />
                            <div className="flex-1 overflow-hidden">
                                <p className="text-sm font-semibold truncate">{student.name}</p>
                                <p className="text-xs text-gray-400">Se unió recientemente</p>
                            </div>
                        </div>
                    ))}
                    <div className="p-3 rounded-lg border border-dashed border-white/20 text-center">
                        <p className="text-xs text-gray-400">No hay más alertas recientes</p>
                    </div>
                </div>
             </GlassCard>
         </div>
      </div>
    </div>
  );
};