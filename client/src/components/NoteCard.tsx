import React from 'react';
import { Pin, Trash2, Hash, Edit3 } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import type { Note } from '../types';

interface NoteCardProps {
  note: Note;
  onEdit: (note: Note) => void;
  onDelete: (id: string) => void;
  onPin: (id: string, currentStatus: boolean) => void;
}

export const NoteCard: React.FC<NoteCardProps> = ({ note, onEdit, onDelete, onPin }) => {
  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onEdit(note);
  };

  return (
    <div 
      onClick={handleClick} 
      className="glass-panel p-5 rounded-2xl hover:scale-[1.02] transition-all cursor-pointer group relative overflow-hidden animate-fade-in border-l-4 flex flex-col h-full" 
      style={{ borderLeftColor: note.color }}
    >
      <div className="flex justify-between items-start mb-3 pl-2">
        <span className="text-xs font-medium text-white/40 bg-white/5 px-2 py-1 rounded-md">
          {new Date(note.createdAt).toLocaleDateString()}
        </span>
        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button 
            onClick={(e) => { e.stopPropagation(); onPin(note.id, note.isPinned); }} 
            className={`p-1.5 rounded-lg ${note.isPinned ? 'text-yellow-400' : 'text-white/60 hover:text-white'}`}
            title={note.isPinned ? "Unpin Note" : "Pin Note"}
          >
            <Pin size={16} className={note.isPinned ? 'fill-yellow-400' : ''} />
          </button>
          <button 
            onClick={(e) => { e.stopPropagation(); onDelete(note.id); }} 
            className="p-1.5 hover:bg-white/10 rounded-lg transition-colors text-white/60 hover:text-red-400"
            title="Delete Note"
          >
            <Trash2 size={16} />
          </button>
        </div>
        {note.isPinned && (
          <div className="absolute top-6 right-6 text-yellow-400 group-hover:hidden">
            <Pin size={16} className="fill-yellow-400" />
          </div>
        )}
      </div>
      
      <div className="pl-2 flex-grow">
        <div className="text-white/90 line-clamp-4 mb-4 text-sm prose prose-invert prose-sm max-w-none">
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            components={{
              h1: ({...props}) => <h1 className="text-xl font-bold text-white mb-2" {...props} />,
              h2: ({...props}) => <h2 className="text-lg font-bold text-white mb-2" {...props} />,
              h3: ({...props}) => <h3 className="text-base font-bold text-white mb-1" {...props} />,
              ul: ({...props}) => <ul className="list-disc pl-5 space-y-1" {...props} />,
              ol: ({...props}) => <ol className="list-decimal pl-5 space-y-1" {...props} />,
              li: ({...props}) => <li className="text-white/90" {...props} />,
              blockquote: ({...props}) => <blockquote className="border-l-4 border-white/30 pl-4 italic text-white/70" {...props} />,
              code: ({inline, ...props}: any) => 
                inline 
                  ? <code className="bg-white/10 px-1.5 py-0.5 rounded text-xs font-mono text-primary" {...props} />
                  : <code className="block bg-white/10 p-3 rounded-lg text-xs font-mono overflow-x-auto" {...props} />,
              p: ({...props}) => <p className="mb-2" {...props} />,
              strong: ({...props}) => <strong className="font-bold text-white" {...props} />,
              em: ({...props}) => <em className="italic text-white/80" {...props} />,
              table: ({...props}) => <table className="border-collapse w-full my-4 text-xs" {...props} />,
              th: ({...props}) => <th className="border border-white/20 px-4 py-2 bg-white/10 font-bold text-white" {...props} />,
              td: ({...props}) => <td className="border border-white/20 px-4 py-2 text-white/90" {...props} />,
              input: ({...props}) => <input className="mr-2" {...props} />,
              del: ({...props}) => <del className="text-white/50 line-through" {...props} />,
              img: ({...props}) => <img className="max-w-full h-auto rounded-lg my-2" {...props} />,
            }}
          >
            {note.content}
          </ReactMarkdown>
        </div>
        {note.summary && (
          <div className="bg-white/5 rounded-xl p-3 mb-4">
            <div className="text-xs font-semibold text-primary mb-1">✨ AI Summary</div>
            <p className="text-xs text-white/70 italic">{note.summary}</p>
          </div>
        )}
      </div>
      
      <div className="pl-2 mt-auto flex flex-wrap gap-2">
        {note.tags.map((tag, i) => (
          <span 
            key={i} 
            className="inline-flex items-center gap-1 text-[10px] px-2.5 py-1 rounded-full" 
            style={{ backgroundColor: `${note.color}20`, color: note.color, border: `1px solid ${note.color}40` }}
          >
            <Hash size={10} />{tag}
          </span>
        ))}
      </div>
    </div>
  );
};
