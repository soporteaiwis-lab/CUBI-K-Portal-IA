import React, { useState, useEffect } from 'react';
import { Layout } from './components/Layout';
import { Dashboard } from './pages/Dashboard';
import { AdminDashboard } from './pages/AdminDashboard';
import { AdminUsers } from './pages/AdminUsers';
import { ClassList } from './pages/ClassList';
import { AdminManage } from './pages/AdminManage';
import { GlassCard } from './components/ui';
import { db } from './services/googleSheetService';
import { User, ClassModule, Progress, UserRole } from './types';
import { Shield, User as UserIcon, Loader2, AlertCircle } from 'lucide-react';

export default function App() {
  // --- STATE MANAGEMENT ---
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [activePage, setActivePage] = useState('dashboard');
  
  // Data State
  const [classes, setClasses] = useState<ClassModule[]>([]);
  const [progress, setProgress] = useState<Progress[]>([]);
  
  // Admin Specific Data State
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [allProgress, setAllProgress] = useState<Progress[]>([]);
  
  const [loading, setLoading] = useState(false);

  // --- DATA SYNC LOGIC ---
  const refreshData = async () => {
    if (!currentUser) return;
    setLoading(true);
    try {
      if (currentUser.role === UserRole.ADMIN) {
         // Admin: Load Global Data
         const [clsData, allProgData, usersData] = await Promise.all([
             db.getClasses(),
             db.getProgress(),
             db.getUsers()
         ]);
         setClasses(clsData);
         setAllProgress(allProgData);
         setAllUsers(usersData);
      } else {
         // Student: Load Personal Data Only
         const [clsData, progData] = await Promise.all([
            db.getClasses(),
            db.getProgress(currentUser.id)
         ]);
         setClasses(clsData);
         setProgress(progData);
      }
    } catch (error) {
      console.error("Error loading data from sheet", error);
    } finally {
      setLoading(false);
    }
  };

  // Trigger data refresh when user changes
  useEffect(() => {
    if (currentUser) {
      refreshData();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser]);

  // --- SECURITY: ROUTE GUARD ---
  // If a student tries to navigate to an admin page, redirect them immediately.
  useEffect(() => {
    if (currentUser && currentUser.role === UserRole.STUDENT) {
      if (activePage.startsWith('admin-')) {
        console.warn(`Unauthorized access attempt by ${currentUser.name} to ${activePage}`);
        setActivePage('dashboard');
      }
    }
  }, [activePage, currentUser]);

  // --- LOGIN LOGIC ---
  const handleLogin = async (role: UserRole) => {
    setLoading(true);
    // Simulating API verification
    const users = await db.getUsers();
    const found = users.find(u => u.role === role);
    
    setTimeout(() => {
      if (found) {
        setCurrentUser(found);
        setActivePage('dashboard'); // Default landing page
      }
      setLoading(false);
    }, 800);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setClasses([]);
    setProgress([]);
    setActivePage('dashboard');
  };

  // --- RENDER: LOGIN SCREEN ---
  if (!currentUser) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0f172a] relative overflow-hidden font-sans">
        {/* Animated Background */}
        <div className="absolute top-[-20%] right-[-10%] w-[600px] h-[600px] bg-purple-600/20 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-20%] left-[-10%] w-[500px] h-[500px] bg-blue-600/10 rounded-full blur-[120px]" />

        <div className="w-full max-w-md p-6 relative z-10 animate-fade-in">
          <div className="text-center mb-10">
            <h1 className="text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500 mb-2">CUBI-K</h1>
            <p className="text-gray-400 text-sm tracking-[0.3em] uppercase">Portal de Adopción IA</p>
          </div>
          
          <GlassCard className="space-y-8 border-t border-white/20 shadow-2xl backdrop-blur-xl">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-white mb-2">Bienvenido</h2>
              <p className="text-gray-400 text-sm">Identifícate para ingresar al entorno seguro.</p>
            </div>

            <div className="space-y-4">
              <button 
                onClick={() => handleLogin(UserRole.ADMIN)}
                disabled={loading}
                className="w-full group flex items-center justify-between p-4 rounded-xl border border-white/10 hover:border-purple-500/50 hover:bg-purple-900/20 transition-all active:scale-[0.98]"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-purple-500/20 flex items-center justify-center text-purple-400 group-hover:scale-110 transition-transform shadow-lg shadow-purple-900/20">
                    {loading ? <Loader2 className="animate-spin w-5 h-5"/> : <Shield className="w-6 h-6" />}
                  </div>
                  <div className="text-left">
                    <p className="font-bold text-white text-lg">Administrador</p>
                    <p className="text-xs text-gray-400">Control total y Gestión</p>
                  </div>
                </div>
              </button>

              <button 
                onClick={() => handleLogin(UserRole.STUDENT)}
                disabled={loading}
                className="w-full group flex items-center justify-between p-4 rounded-xl border border-white/10 hover:border-blue-500/50 hover:bg-blue-900/20 transition-all active:scale-[0.98]"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-blue-500/20 flex items-center justify-center text-blue-400 group-hover:scale-110 transition-transform shadow-lg shadow-blue-900/20">
                    {loading ? <Loader2 className="animate-spin w-5 h-5"/> : <UserIcon className="w-6 h-6" />}
                  </div>
                  <div className="text-left">
                    <p className="font-bold text-white text-lg">Estudiante CUBI-K</p>
                    <p className="text-xs text-gray-500">Mi Progreso y Clases</p>
                  </div>
                </div>
              </button>
            </div>

            <div className="pt-6 border-t border-white/5 flex items-center justify-center gap-2 text-center text-[10px] text-gray-500 uppercase tracking-widest">
              <span>Powered by</span>
              <span className="font-bold text-blue-400">AIWIS</span>
            </div>
          </GlassCard>
        </div>
      </div>
    );
  }

  // Check Role for Conditional Rendering
  const isAdmin = currentUser.role === UserRole.ADMIN;

  return (
    <Layout 
      currentUser={currentUser} 
      onLogout={handleLogout} 
      activePage={activePage}
      onNavigate={setActivePage}
    >
      {/* --- DASHBOARD VIEW --- */}
      {activePage === 'dashboard' && (
         isAdmin ? (
            <AdminDashboard users={allUsers} classes={classes} allProgress={allProgress} />
         ) : (
            <Dashboard user={currentUser} progress={progress} classes={classes} />
         )
      )}
      
      {/* --- CLASSES VIEW (Netflix Style) --- */}
      {/* Both Admin and Student can see this, but Admin sees generic progress usually */}
      {activePage === 'classes' && (
        <ClassList 
          classes={classes} 
          progress={isAdmin ? [] : progress} 
          currentUser={currentUser}
          onDataChange={refreshData}
        />
      )}

      {/* --- ADMIN: CLASS MANAGEMENT --- */}
      {activePage === 'admin-classes' && isAdmin && (
        <AdminManage 
          classes={classes} 
          onRefresh={refreshData} 
          currentUser={currentUser} // Passing user for Security Check
        />
      )}

      {/* --- ADMIN: USER MANAGEMENT --- */}
      {activePage === 'admin-users' && isAdmin && (
        <AdminUsers 
          users={allUsers} 
          progress={allProgress} 
          classes={classes} 
          onRefresh={refreshData}
          currentUser={currentUser} // Passing user for Security Check
        />
      )}
      
      {/* --- FALLBACK FOR UNAUTHORIZED ROUTES --- */}
      {activePage.startsWith('admin-') && !isAdmin && (
         <div className="flex flex-col items-center justify-center h-full text-red-400">
           <AlertCircle className="w-16 h-16 mb-4" />
           <h2 className="text-2xl font-bold">Acceso Denegado</h2>
           <p className="text-gray-400">No tienes permisos para ver esta sección.</p>
         </div>
      )}
    </Layout>
  );
}