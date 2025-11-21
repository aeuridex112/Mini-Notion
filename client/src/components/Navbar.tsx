import React from 'react';
import { LogOut, Sparkles } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

export const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  return (
    <nav className="glass-panel sticky top-4 mx-4 sm:mx-auto max-w-7xl rounded-2xl px-6 py-4 mb-8 flex justify-between items-center z-40">
      <div className="flex items-center gap-2">
        <div className="bg-gradient-to-br from-primary to-secondary p-2 rounded-lg"><Sparkles className="w-5 h-5 text-white" /></div>
        <div><h1 className="text-xl font-bold text-white">AI Notes</h1><p className="text-xs text-white/40 hidden sm:block">Powered by Gemini 2.0</p></div>
      </div>
      <div className="flex items-center gap-4">
        <span className="text-sm text-white/60 hidden sm:block">Hello, <span className="text-white font-medium">{user?.username}</span></span>
        <button onClick={logout} className="flex items-center gap-2 px-3 py-2 hover:bg-white/10 rounded-lg text-sm text-red-400"><LogOut size={18} /> Logout</button>
      </div>
    </nav>
  );
};
