export interface Note {
  id: string;
  userId: string;
  content: string;
  summary?: string;
  tags: string[];
  color: string;
  isPinned: boolean;
  groupId: string;
  createdAt: string;
  updatedAt: string;
}

export interface User {
  id: string;
  username: string;
  email: string;
  groupId: string;
  isAdmin: boolean;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
}

export interface NoteFormData {
  content: string;
  color: string;
}

export const COLORS = [
  '#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', 
  '#10b981', '#06b6d4', '#6366f1', '#ef4444',
];
