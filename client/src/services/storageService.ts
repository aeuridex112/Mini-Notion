import type { Note, User } from '../types';

const handleResponse = async (response: Response) => {
  if (!response.ok) {
    console.error('[handleResponse] Request failed:', response.status, response.statusText);
    const error = await response.json().catch(() => ({ message: 'An error occurred' }));
    console.error('[handleResponse] Error details:', error);
    throw new Error(error.message || 'Request failed');
  }
  return response.json();
};

export const storageService = {
  // Auth
  async login(username: string, groupName: string): Promise<User> {
    console.log('[storageService] Login request:', { username, groupName });
    
    const response = await fetch('/api/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ username, groupName }),
    });
    
    const user = await handleResponse(response);
    console.log('[storageService] Login successful, saving user to localStorage:', user);
    
    // Save user data to localStorage
    localStorage.setItem('ai_notes_user', JSON.stringify(user));
    localStorage.setItem('ai_notes_token', `token_${user.id}`);
    
    return user;
  },

  logout(): void {
    console.log('[storageService] Logging out, clearing localStorage');
    localStorage.removeItem('ai_notes_user');
    localStorage.removeItem('ai_notes_token');
  },

  getUser(): User | null {
    const u = localStorage.getItem('ai_notes_user');
    if (!u || u === 'undefined') return null;
    try {
      return JSON.parse(u);
    } catch (e) {
      console.error('Data user rusak, mereset login...', e);
      localStorage.removeItem('ai_notes_user');
      return null;
    }
  },

  // Notes
  async getNotes(userId: string): Promise<Note[]> {
    const token = localStorage.getItem('ai_notes_token');
    const user = this.getUser();
    if (!user || !user.groupId) return [];
    const response = await fetch(`/api/notes?userId=${userId}&groupId=${user.groupId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return handleResponse(response);
  },

  async createNote(note: Note): Promise<Note> {
    const token = localStorage.getItem('ai_notes_token');
    const response = await fetch('/api/notes', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(note),
    });
    return handleResponse(response);
  },

  async updateNote(note: Note): Promise<Note> {
    const token = localStorage.getItem('ai_notes_token');
    const response = await fetch(`/api/notes/${note.id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(note),
    });
    return handleResponse(response);
  },

  async deleteNote(noteId: string): Promise<void> {
    const token = localStorage.getItem('ai_notes_token');
    await fetch(`/api/notes/${noteId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
  },
};
