import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom'; // Tambahan penting
import { ArrowRight, Sparkles } from 'lucide-react';

export const LoginPage: React.FC = () => {
  const [username, setUsername] = useState('');
  const [groupName, setGroupName] = useState('');
  const { login, loading, user } = useAuth(); // Ambil status user
  const navigate = useNavigate(); // Alat navigasi

  // EFEK BARU: Jika user sudah login, tendang ke Dashboard
  useEffect(() => {
    if (user) {
      navigate('/');
    }
  }, [user, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (username.trim() && groupName.trim()) {
      await login(username.trim(), groupName.trim());
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden bg-darker">
      <div className="absolute top-0 -left-4 w-72 h-72 bg-primary rounded-full filter blur-3xl opacity-20 animate-blob"></div>
      <div className="glass-panel w-full max-w-md p-8 rounded-3xl relative z-10">
        <div className="text-center mb-8">
            <div className="inline-flex p-4 rounded-2xl bg-gradient-to-br from-primary to-secondary mb-6">
                <Sparkles className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-white">Welcome Back</h1>
            <p className="text-white/50">Join your group to collaborate on notes</p>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="username" className="block text-sm font-medium text-white/70 mb-2">Username</label>
            <input
              id="username"
              name="username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-primary/50"
              placeholder="johndoe"
              autoFocus
              required
            />
          </div>
          <div>
            <label htmlFor="groupName" className="block text-sm font-medium text-white/70 mb-2">Group Name</label>
            <input
              id="groupName"
              name="groupName"
              type="text"
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-primary/50"
              placeholder="Kelas 10A"
              required
            />
            <p className="mt-1 text-xs text-white/40">Students with the same group name can collaborate</p>
          </div>
          <button
            type="submit"
            disabled={loading || !username.trim() || !groupName.trim()}
            className="w-full bg-gradient-to-r from-primary to-secondary text-white py-3.5 rounded-xl flex justify-center gap-2"
          >
            {loading ? 'Signing in...' : <>Get Started <ArrowRight size={18} /></>}
          </button>
        </form>
        <div className="mt-6 text-center text-xs text-white/30"></div>
      </div>
    </div>
  );
};
