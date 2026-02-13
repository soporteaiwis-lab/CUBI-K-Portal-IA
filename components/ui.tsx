import React from 'react';

// Glass Card Component
export const GlassCard: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => (
  <div className={`glass-card rounded-2xl p-6 ${className}`}>
    {children}
  </div>
);

// Primary Button
export const Button: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'danger' }> = ({ 
  children, 
  variant = 'primary', 
  className = '',
  ...props 
}) => {
  const variants = {
    primary: 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white shadow-lg shadow-purple-900/40',
    secondary: 'bg-white/10 hover:bg-white/20 text-white border border-white/10',
    danger: 'bg-red-500/20 hover:bg-red-500/30 text-red-200 border border-red-500/30'
  };

  return (
    <button 
      className={`px-5 py-2.5 rounded-xl font-medium transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};

// Input
export const Input: React.FC<React.InputHTMLAttributes<HTMLInputElement>> = (props) => (
  <input 
    className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-purple-500/50 focus:ring-1 focus:ring-purple-500/50 transition-all"
    {...props}
  />
);

// Badge
export const Badge: React.FC<{ status: string }> = ({ status }) => {
  const styles: Record<string, string> = {
    'completed': 'bg-green-500/20 text-green-300 border-green-500/30',
    'in-progress': 'bg-blue-500/20 text-blue-300 border-blue-500/30',
    'locked': 'bg-gray-500/20 text-gray-400 border-gray-500/30',
    'available': 'bg-purple-500/20 text-purple-300 border-purple-500/30',
  };

  return (
    <span className={`px-2.5 py-1 rounded-full text-xs font-semibold uppercase tracking-wide border ${styles[status] || styles['locked']}`}>
      {status === 'in-progress' ? 'En Curso' : status === 'completed' ? 'Completado' : status === 'locked' ? 'Bloqueado' : status}
    </span>
  );
};