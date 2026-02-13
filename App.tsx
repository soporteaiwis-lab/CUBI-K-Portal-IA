import React, { useState, useEffect } from 'react';
import { Layout } from './components/Layout';
import { Dashboard } from './pages/Dashboard';
import { AdminDashboard } from './pages/AdminDashboard';
import { AdminUsers } from './pages/AdminUsers';
import { ClassList } from './pages/ClassList';
import { AdminManage } from './pages/AdminManage';
import { GlassCard, Button, Input } from './components/ui';
import { db } from './services/database'; // NEW DB SERVICE
import { User, Course, Enrollment, UserRole } from './types';
import { Shield, User as UserIcon, Loader2, AlertCircle, Settings } from 'lucide-react';

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [activePage, setActivePage] = useState('dashboard');
  
  // Data State
  const [courses, setCourses] = useState<Course[]>([]);
  const [myProgress, setMyProgress] = useState<Enrollment[]>([]);
  
  // Admin Global State
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [allEnrollments, setAllEnrollments] = useState<Enrollment[]>([]);
  
  const [loading, setLoading] = useState(false);
  const [apiKeyModalOpen, setApiKeyModalOpen] = useState(false);
  const [tempKey, setTempKey] = useState(localStorage.getItem('GEMINI_API_KEY') || '');

  // --- DATA LOADING ---
  const refreshData = async () => {
    if (!currentUser) return;
    setLoading(true);
    try {
      const coursesData = await db.getCourses();
      setCourses(coursesData);

      if (currentUser.role === UserRole.ADMIN) {
         const [usersData, enrollData] = await Promise.all([
             db.getUsers(),
             db.getAllEnrollments()
         ]);
         setAllUsers(usersData);
         setAllEnrollments(enrollData);
      } else {
         const progData = await db.getUserProgress(currentUser.id);
         setMyProgress(progData);
      }
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (currentUser) refreshData();
    // Check for API Key on mount
    if (!localStorage.getItem('GEMINI_API_KEY')) {
        // Optional: Prompt user? setApiKeyModalOpen(true); 
    }
  }, [currentUser]);

  // --- AUTH MOCK ---
  const handleLogin = async (role: UserRole) => {
    setLoading(true);
    const users = await db.getUsers();
    // Simple logic: grab the first user that matches the role
    const found = users.find(u => u.role === role) || users[0];
    
    // Mock user if not found in seed
    const userToSet = found?.role === role ? found : { ...found, role };
    
    setTimeout(() => {
      setCurrentUser(userToSet);
      setActivePage('dashboard');
      setLoading(false);
    }, 600);
  };

  // --- API KEY HANDLING ---
  const saveApiKey = () => {
      localStorage.setItem('GEMINI_API_KEY', tempKey);
      setApiKeyModalOpen(false);
      alert("API Key Guardada. El motor de IA ahora está activo.");
  };

  if (!currentUser) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0f172a] relative overflow-hidden font-sans">
        <div className="absolute top-[-20%] right-[-10%] w-[600px] h-[600px] bg-purple-600/20 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-20%] left-[-10%] w-[500px] h-[500px] bg-blue-600/10 rounded-full blur-[120px]" />

        <div className="w-full max-w-md p-6 relative z-10 animate-fade-in">
          <div className="text-center mb-10">
            <h1 className="text-6xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500 mb-2">CUBI-K</h1>
            <p className="text-gray-400 text-sm tracking-[0.4em] uppercase">Portal de Aprendizaje IA</p>
          </div>
          
          <GlassCard className="space-y-6 border-t border-white/20 shadow-2xl backdrop-blur-xl">
             <div className="flex flex-col gap-4">
                <button 
                    onClick={() => handleLogin(UserRole.ADMIN)}
                    className="flex items-center gap-4 p-4 rounded-xl border border-white/10 hover:bg-purple-500/10 hover:border-purple-500/50 transition-all group"
                >
                    <div className="w-12 h-12 rounded-full bg-purple-500/20 flex items-center justify-center text-purple-400 group-hover:scale-110 transition-transform">
                        <Shield className="w-6 h-6" />
                    </div>
                    <div className="text-left">
                        <p className="font-bold text-white text-lg">Acceso Admin</p>
                        <p className="text-xs text-gray-500">Gestión de Contenidos y Usuarios</p>
                    </div>
                </button>

                <button 
                    onClick={() => handleLogin(UserRole.STUDENT)}
                    className="flex items-center gap-4 p-4 rounded-xl border border-white/10 hover:bg-blue-500/10 hover:border-blue-500/50 transition-all group"
                >
                    <div className="w-12 h-12 rounded-full bg-blue-500/20 flex items-center justify-center text-blue-400 group-hover:scale-110 transition-transform">
                        <UserIcon className="w-6 h-6" />
                    </div>
                    <div className="text-left">
                        <p className="font-bold text-white text-lg">Acceso Alumno</p>
                        <p className="text-xs text-gray-500">Portal de Cursos y Progreso</p>
                    </div>
                </button>
             </div>
             
             <div className="pt-4 border-t border-white/5 flex justify-center">
                 <button onClick={() => setApiKeyModalOpen(true)} className="text-xs text-gray-500 hover:text-white flex items-center gap-2">
                     <Settings className="w-3 h-3" /> Configurar Gemini API Key
                 </button>
             </div>
          </GlassCard>
        </div>

        {apiKeyModalOpen && (
            <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                <GlassCard className="w-full max-w-md">
                    <h3 className="text-xl font-bold mb-4">Configurar Motor IA</h3>
                    <p className="text-sm text-gray-400 mb-4">Ingresa tu Google Gemini API Key para habilitar la generación automática de quizzes y el chat contextual.</p>
                    <Input 
                        value={tempKey} 
                        onChange={(e) => setTempKey(e.target.value)} 
                        type="password" 
                        placeholder="AIzaSy..." 
                    />
                    <div className="flex justify-end gap-2 mt-4">
                        <Button variant="secondary" onClick={() => setApiKeyModalOpen(false)}>Cancelar</Button>
                        <Button onClick={saveApiKey}>Guardar Key</Button>
                    </div>
                </GlassCard>
            </div>
        )}
      </div>
    );
  }

  const isAdmin = currentUser.role === UserRole.ADMIN;

  return (
    <Layout 
      currentUser={currentUser} 
      onLogout={() => setCurrentUser(null)} 
      activePage={activePage}
      onNavigate={setActivePage}
    >
      {activePage === 'dashboard' && (
         isAdmin ? (
            <AdminDashboard users={allUsers} classes={courses} allProgress={allEnrollments} />
         ) : (
            <Dashboard user={currentUser} progress={myProgress} classes={courses} />
         )
      )}
      
      {activePage === 'classes' && (
        <ClassList 
          courses={courses} 
          enrollments={isAdmin ? [] : myProgress} 
          currentUser={currentUser}
          onDataChange={refreshData}
        />
      )}

      {activePage === 'admin-classes' && isAdmin && (
        <AdminManage 
          courses={courses} 
          onRefresh={refreshData} 
          currentUser={currentUser}
        />
      )}

      {activePage === 'admin-users' && isAdmin && (
        <AdminUsers 
          users={allUsers} 
          progress={allEnrollments} 
          classes={courses} 
          onRefresh={refreshData}
          currentUser={currentUser}
        />
      )}
    </Layout>
  );
}