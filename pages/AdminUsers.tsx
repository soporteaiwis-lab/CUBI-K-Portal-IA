import React from 'react';
import { GlassCard, Button, Badge } from '../components/ui';
import { User, ClassModule, Progress, UserRole } from '../types';
import { db } from '../services/googleSheetService';
import { Search } from 'lucide-react';

interface AdminUsersProps {
  users: User[];
  progress: Progress[];
  classes: ClassModule[];
  onRefresh: () => void;
  currentUser: User | null;
}

export const AdminUsers: React.FC<AdminUsersProps> = ({ users, progress, classes, onRefresh, currentUser }) => {
  
  const calculateProgress = (userId: string) => {
    if (classes.length === 0) return 0;
    const completed = progress.filter(p => p.userId === userId && p.status === 'completed').length;
    return Math.round((completed / classes.length) * 100);
  };

  // --- SECURITY CHECK FUNCTION ---
  const verifyAdmin = (): boolean => {
    if (!currentUser || currentUser.role !== UserRole.ADMIN) {
      alert("SEGURIDAD: Acceso denegado. No tienes permisos de Administrador.");
      return false;
    }
    return true;
  };

  const handleDelete = async (userId: string) => {
    // 1. SECURITY CHECK
    if (!verifyAdmin()) return;

    if (confirm('¿Eliminar usuario del sistema? Esta acción no se puede deshacer.')) {
        await db.deleteUser(userId);
        onRefresh();
    }
  };

  const handleReset = async (userId: string) => {
      // 1. SECURITY CHECK
      if (!verifyAdmin()) return;
      
      if(confirm('¿Restablecer contraseña de este usuario?')) {
        await db.resetUserPassword(userId);
      }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold">Gestión de Usuarios</h2>
          <p className="text-gray-400">Base de datos de empleados CUBI-K</p>
        </div>
        <div className="flex gap-2">
            <Button variant="secondary" onClick={onRefresh}><i className="fa-solid fa-arrows-rotate mr-2"></i>Actualizar</Button>
            {/* <Button variant="primary"><i className="fa-solid fa-user-plus mr-2"></i>Invitar Usuario</Button> */}
        </div>
      </div>

      <GlassCard className="p-0 overflow-hidden">
          {/* Table Header / Toolbar */}
          <div className="p-4 border-b border-white/10 flex items-center justify-between bg-white/5">
              <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input 
                    type="text" 
                    placeholder="Buscar empleado..." 
                    className="pl-9 pr-4 py-2 bg-black/20 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-purple-500 transition-colors"
                  />
              </div>
              <div className="text-xs text-gray-400">
                  Mostrando {users.length} usuarios
              </div>
          </div>

          {/* Table Content */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
                <thead>
                    <tr className="bg-white/5 text-xs uppercase text-gray-400 font-semibold tracking-wider">
                        <th className="px-6 py-4">Usuario</th>
                        <th className="px-6 py-4">Rol</th>
                        <th className="px-6 py-4">Progreso</th>
                        <th className="px-6 py-4">Estado</th>
                        <th className="px-6 py-4 text-right">Acciones</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-sm">
                    {users.map((user) => {
                        const progPercent = calculateProgress(user.id);
                        return (
                            <tr key={user.id} className="hover:bg-white/5 transition-colors group">
                                <td className="px-6 py-4">
                                    <div className="flex items-center gap-3">
                                        <img src={user.avatarUrl} alt="" className="w-8 h-8 rounded-full border border-white/10" />
                                        <div>
                                            <p className="font-semibold text-white">{user.name}</p>
                                            <p className="text-xs text-gray-400">{user.email}</p>
                                        </div>
                                    </div>
                                </td>
                                <td className="px-6 py-4">
                                    <span className={`px-2 py-1 rounded text-xs font-medium ${user.role === UserRole.ADMIN ? 'bg-purple-500/20 text-purple-300' : 'bg-blue-500/20 text-blue-300'}`}>
                                        {user.role === UserRole.ADMIN ? 'Admin' : 'Alumno'}
                                    </span>
                                </td>
                                <td className="px-6 py-4">
                                    <div className="flex items-center gap-3">
                                        <div className="flex-1 h-1.5 w-24 bg-gray-700 rounded-full overflow-hidden">
                                            <div className="h-full bg-gradient-to-r from-blue-500 to-purple-500" style={{ width: `${progPercent}%` }}></div>
                                        </div>
                                        <span className="text-xs text-gray-300 w-8">{progPercent}%</span>
                                    </div>
                                </td>
                                <td className="px-6 py-4">
                                    <span className="flex items-center gap-1.5 text-xs text-green-400">
                                        <span className="w-1.5 h-1.5 rounded-full bg-green-500"></span>
                                        Activo
                                    </span>
                                </td>
                                <td className="px-6 py-4 text-right">
                                    <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <button 
                                            onClick={() => handleReset(user.id)}
                                            className="p-1.5 text-gray-400 hover:text-white hover:bg-white/10 rounded transition-colors" 
                                            title="Resetear Password"
                                        >
                                            <i className="fa-solid fa-key"></i>
                                        </button>
                                        <button 
                                            onClick={() => handleDelete(user.id)}
                                            className="p-1.5 text-gray-400 hover:text-red-400 hover:bg-red-500/10 rounded transition-colors" 
                                            title="Eliminar Usuario"
                                        >
                                            <i className="fa-solid fa-trash"></i>
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
          </div>
      </GlassCard>
    </div>
  );
};