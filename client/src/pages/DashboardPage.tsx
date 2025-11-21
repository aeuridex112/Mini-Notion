import React, { useEffect, useState } from 'react';
import { Navbar } from '../components/Navbar';
import { SearchBar } from '../components/SearchBar';
import { NoteCard } from '../components/NoteCard';
import { NoteEditor } from '../components/NoteEditor';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { Plus } from 'lucide-react';
import type { Note, NoteFormData } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { storageService } from '../services/storageService';
import { geminiService } from '../services/geminiService';

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const [notes, setNotes] = useState<Note[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<Note | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const fetchNotes = React.useCallback(async () => { if(user) { const data = await storageService.getNotes(user.id); setNotes(data); setIsLoading(false); } }, [user]);
  useEffect(() => { fetchNotes(); }, [fetchNotes]);

  const handleSave = async (data: NoteFormData) => {
    if (!user || !user.groupId) return;
    setIsSaving(true);
    try {
      const now = new Date().toISOString();
      const noteData = { 
        ...editingNote, 
        userId: user.id, 
        groupId: user.groupId, 
        content: data.content, 
        color: data.color, 
        summary: "", // Will be updated by AI in background
        tags: [], // Will be updated by AI in background
        updatedAt: now 
      };

      // Save immediately without waiting for AI
      let savedNote: Note;
      if (editingNote) {
        await storageService.updateNote(noteData as Note);
        savedNote = noteData as Note;
      } else {
        savedNote = { ...noteData, id: Math.random().toString(36).substr(2,9), isPinned: false, createdAt: now } as Note;
        await storageService.createNote(savedNote);
      }

      // Close editor and refresh immediately
      await fetchNotes(); 
      setEditorOpen(false); 
      setEditingNote(null);
      setIsSaving(false);

      // Process AI in background (non-blocking)
      console.log('[DashboardPage] Starting background AI processing...');
      Promise.all([
        geminiService.summarize(data.content), 
        geminiService.generateTags(data.content)
      ]).then(async ([summary, tags]) => {
        console.log('[DashboardPage] AI processing complete, updating note...');
        const updatedNote = { ...savedNote, summary, tags, updatedAt: new Date().toISOString() };
        await storageService.updateNote(updatedNote);
        await fetchNotes(); // Refresh to show AI results
        console.log('[DashboardPage] Note updated with AI results');
      }).catch(aiError => {
        console.warn('[DashboardPage] Background AI processing failed:', aiError);
      });

    } catch (error) {
      console.error('[DashboardPage] Save failed:', error);
      setIsSaving(false);
      alert('Failed to save note: ' + (error instanceof Error ? error.message : 'Unknown error'));
    }
  };

  const filtered = notes.filter(n => n.content.toLowerCase().includes(search.toLowerCase()) || n.tags.some(t => t.includes(search.toLowerCase())));

  return (
    <div className="min-h-screen bg-darker pb-20 relative">
       <div className="fixed inset-0 pointer-events-none"><div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/10 rounded-full blur-[100px]" /><div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-secondary/10 rounded-full blur-[100px]" /></div>
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 relative z-10">
        <SearchBar value={search} onChange={setSearch} />
        {isLoading ? <LoadingSpinner /> : <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">{filtered.map(note => <NoteCard key={note.id} note={note} onEdit={(n) => { setEditingNote(n); setEditorOpen(true); }} onDelete={async (id) => { if(confirm('Delete?')) { await storageService.deleteNote(id); fetchNotes(); } }} onPin={async (id, status) => { const n = notes.find(x=>x.id===id); if(n) { await storageService.updateNote({...n, isPinned: !status}); fetchNotes(); } }} />)}</div>}
      </main>
      <button onClick={() => { setEditingNote(null); setEditorOpen(true); }} className="fixed bottom-8 right-8 bg-gradient-to-r from-primary to-secondary text-white p-4 rounded-full shadow-lg hover:scale-105 z-40" aria-label="Add Note"><Plus size={28} /></button>
      {editorOpen && <NoteEditor isOpen={editorOpen} onClose={() => setEditorOpen(false)} onSave={handleSave} initialNote={editingNote} isSaving={isSaving} />}
    </div>
  );
};
