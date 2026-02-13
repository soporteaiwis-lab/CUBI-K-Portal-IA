import React from 'react';
import { LogOut, LayoutDashboard, BookOpen, Users, Settings, Menu } from 'lucide-react';
import { User, UserRole } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  currentUser: User | null;
  onLogout: () => void;
  activePage: string;
  onNavigate: (page: string) => void;
}

export const Layout: React.FC<LayoutProps> = ({ 
  children, 
  currentUser, 
  onLogout, 
  activePage, 
  onNavigate 
}) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);

  if (!currentUser) return <>{children}</>;

  const isAdmin = currentUser.role === UserRole.ADMIN;

  const NavItem = ({ page, icon: Icon, label }: { page: string; icon: any; label: string }) => (
    <button
      onClick={() => {
        onNavigate(page);
        setIsMobileMenuOpen(false);
      }}
      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group ${
        activePage === page 
          ? 'bg-aiwis-accent/20 text-white border border-aiwis-accent/30' 
          : 'text-gray-400 hover:text-white hover:bg-white/5'
      }`}
    >
      <Icon className={`w-5 h-5 ${activePage === page ? 'text-purple-400' : 'text-gray-500 group-hover:text-purple-300'}`} />
      <span className="font-medium">{label}</span>
    </button>
  );

  return (
    <div className="min-h-screen relative overflow-hidden bg-[#0f172a] text-white">
      {/* Ambient Background Effects */}
      <div className="fixed top-[-20%] left-[-10%] w-[500px] h-[500px] bg-purple-600/20 rounded-full blur-[120px] pointer-events-none" />
      <div className="fixed bottom-[-10%] right-[-10%] w-[600px] h-[600px] bg-blue-600/10 rounded-full blur-[120px] pointer-events-none" />

      {/* Mobile Header */}
      <div className="lg:hidden flex items-center justify-between p-4 glass-panel sticky top-0 z-50">
        <div className="flex items-center gap-2">
           <div className="w-8 h-8 rounded bg-gradient-to-tr from-blue-500 to-purple-600 flex items-center justify-center font-bold">A</div>
           <span className="font-bold tracking-wider">AIWIS</span>
        </div>
        <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
          <Menu className="text-white" />
        </button>
      </div>

      <div className="flex relative z-10 min-h-screen">
        {/* Sidebar */}
        <aside className={`
          fixed lg:sticky lg:top-0 h-screen w-72 glass-panel border-r border-white/5 flex flex-col
          transition-transform duration-300 z-40
          ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}>
          <div className="p-8 pb-4">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-purple-600 flex items-center justify-center shadow-lg shadow-purple-900/20">
                <span className="font-bold text-xl">C</span>
              </div>
              <div>
                <h1 className="font-bold text-xl tracking-tight">CUBI-K</h1>
                <p className="text-xs text-gray-400 uppercase tracking-widest">Portal IA</p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/5 mb-6">
              <img 
                src={currentUser.avatarUrl} 
                alt={currentUser.name} 
                className="w-10 h-10 rounded-full border-2 border-purple-500/30"
              />
              <div className="overflow-hidden">
                <p className="text-sm font-semibold truncate">{currentUser.name}</p>
                <p className="text-xs text-purple-400 font-medium uppercase">{currentUser.role === UserRole.ADMIN ? 'Administrador' : 'Estudiante'}</p>
              </div>
            </div>
          </div>

          <nav className="flex-1 px-4 space-y-2 overflow-y-auto">
            <p className="px-4 text-xs font-bold text-gray-500 uppercase mb-2">Menu Principal</p>
            <NavItem page="dashboard" icon={LayoutDashboard} label="Dashboard" />
            <NavItem page="classes" icon={BookOpen} label="Mis Clases" />
            
            {/* --- ADMIN ONLY SECTION --- */}
            {isAdmin && (
              <>
                <p className="px-4 text-xs font-bold text-gray-500 uppercase mt-6 mb-2">Administración</p>
                <NavItem page="admin-users" icon={Users} label="Usuarios" />
                <NavItem page="admin-classes" icon={Settings} label="Gestión Cursos" />
              </>
            )}
          </nav>

          <div className="p-4 border-t border-white/5">
            <button 
              onClick={onLogout}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-gray-400 hover:bg-red-500/10 hover:text-red-400 transition-colors"
            >
              <LogOut className="w-5 h-5" />
              <span className="font-medium">Cerrar Sesión</span>
            </button>
            <div className="mt-4 text-center">
              <p className="text-[10px] text-gray-600">Powered by <span className="text-gray-400 font-bold">AIWIS</span></p>
            </div>
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 min-w-0 p-4 lg:p-8 overflow-y-auto h-screen">
          <div className="max-w-6xl mx-auto pb-20">
            {children}
          </div>
        </main>
      </div>
      
      {/* Overlay for mobile */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-30 lg:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}
    </div>
  );
};