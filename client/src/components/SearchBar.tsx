import React from 'react';
import { Search } from 'lucide-react';

interface SearchBarProps { value: string; onChange: (val: string) => void; }

export const SearchBar: React.FC<SearchBarProps> = ({ value, onChange }) => (
  <div className="relative max-w-xl mx-auto mb-8">
    <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
      <Search className="h-5 w-5 text-white/40" />
    </div>
    <input
      type="text" value={value} onChange={(e) => onChange(e.target.value)}
      placeholder="Search notes..."
      className="w-full glass-panel bg-white/5 border-white/10 rounded-xl py-3 pl-12 pr-4 text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-primary/50"
    />
  </div>
);
