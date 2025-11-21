import React, { useState, useEffect, useRef, useCallback } from 'react';
import { X, Save, Loader2, Sparkles, Eye, Edit3, LayoutTemplate, Paperclip, Download } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { COLORS } from '../types';
import type { Note, NoteFormData } from '../types';
import { AVAILABLE_TEMPLATES } from '../templates';
// @ts-ignore
import html2pdf from 'html2pdf.js';

interface NoteEditorProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: NoteFormData) => Promise<void>;
  initialNote?: Note | null;
  isSaving: boolean;
}

export const NoteEditor: React.FC<NoteEditorProps> = ({ isOpen, onClose, onSave, initialNote, isSaving }) => {
  const [content, setContent] = useState(initialNote?.content || '');
  const [color, setColor] = useState(initialNote?.color || COLORS[0]);
  const [isPreview, setIsPreview] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [showTemplates, setShowTemplates] = useState(false);
  const [showSlashMenu, setShowSlashMenu] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<'idle' | 'uploading' | 'success' | 'error'>('idle');
  const autoSaveTimerRef = useRef<NodeJS.Timeout | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Handle Save Function
  const handleSave = useCallback(async (isAutoSave = false) => {
    if (!content.trim()) return;
    
    // Clear auto-save timer to prevent duplicate saves
    if (!isAutoSave && autoSaveTimerRef.current) {
      clearTimeout(autoSaveTimerRef.current);
      autoSaveTimerRef.current = null;
    }
    
    setSaveStatus('saving');
    try {
      await onSave({ content, color });
      setSaveStatus('saved');
      
      setTimeout(() => setSaveStatus('idle'), 2000);
      
      if (!isAutoSave) {
        setTimeout(() => onClose(), 500);
      }
    } catch (error) {
      console.error('[NoteEditor] Save failed:', error);
      setSaveStatus('idle');
    }
  }, [content, color, onSave, onClose]);

  // Keyboard Shortcuts
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        if (content.trim()) {
          handleSave();
        }
      }
      if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, content, handleSave, onClose]);

  // Auto-Save with Debounce
  useEffect(() => {
    if (!isOpen || !content.trim() || content === initialNote?.content) return;

    if (autoSaveTimerRef.current) {
      clearTimeout(autoSaveTimerRef.current);
    }

    autoSaveTimerRef.current = setTimeout(() => {
      console.log('[NoteEditor] Auto-saving...');
      handleSave(true);
    }, 3000);

    return () => {
      if (autoSaveTimerRef.current) {
        clearTimeout(autoSaveTimerRef.current);
      }
    };
  }, [content, isOpen, initialNote?.content, handleSave]);

  // Handle Template Selection
  const handleTemplateSelect = (templateContent: string) => {
    if (content.trim() && content !== initialNote?.content) {
      const confirmed = window.confirm('Ganti isi catatan dengan template ini?');
      if (!confirmed) {
        setShowTemplates(false);
        return;
      }
    }
    
    setContent(templateContent);
    setIsPreview(false);
    setShowTemplates(false);
  };

  // Handle File Upload
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadStatus('uploading');
    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) throw new Error('Upload failed');

      const data = await response.json();
      
      const isImage = file.type.startsWith('image/');
      const markdown = isImage 
        ? `\n![${data.filename}](${data.url})\n`
        : `\n[📄 Download ${data.filename}](${data.url})\n`;
      
      setContent(prev => prev + markdown);
      setUploadStatus('success');
      setTimeout(() => setUploadStatus('idle'), 2000);
    } catch (error) {
      console.error('Upload error:', error);
      setUploadStatus('error');
      setTimeout(() => setUploadStatus('idle'), 3000);
    }

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Handle PDF Export
  const handleExportPDF = () => {
    const element = document.createElement('div');
    element.innerHTML = `
      <div style="padding: 20px; font-family: Arial, sans-serif;">
        <h1 style="color: #333;">AI Notes Export</h1>
        <div id="markdown-content"></div>
      </div>
    `;
    
    const markdownContainer = element.querySelector('#markdown-content');
    if (markdownContainer) {
      markdownContainer.innerHTML = content
        .replace(/^### (.*$)/gim, '<h3>$1</h3>')
        .replace(/^## (.*$)/gim, '<h2>$1</h2>')
        .replace(/^# (.*$)/gim, '<h1>$1</h1>')
        .replace(/\*\*(.*)\*\*/gim, '<strong>$1</strong>')
        .replace(/\*(.*)\*/gim, '<em>$1</em>')
        .replace(/\n/gim, '<br>');
    }

    const opt = {
      margin: 10,
      filename: `note-${Date.now()}.pdf`,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2 },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };

    html2pdf().set(opt).from(element).save();
  };

  // Slash Commands
  const slashCommands = [
    { id: 'h1', label: 'Heading 1', syntax: '# ' },
    { id: 'h2', label: 'Heading 2', syntax: '## ' },
    { id: 'todo', label: 'To-Do List', syntax: '- [ ] ' },
    { id: 'table', label: 'Table', syntax: '\n| Header 1 | Header 2 | Header 3 |\n|----------|----------|----------|\n| Cell 1   | Cell 2   | Cell 3   |\n' },
    { id: 'code', label: 'Code Block', syntax: '\n```\ncode here\n```\n' },
  ];

  const handleSlashCommand = (syntax: string) => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const cursorPos = textarea.selectionStart;
    const textBefore = content.substring(0, cursorPos);
    const textAfter = content.substring(cursorPos);
    
    const newTextBefore = textBefore.slice(0, -1);
    const newContent = newTextBefore + syntax + textAfter;
    
    setContent(newContent);
    setShowSlashMenu(false);
    
    setTimeout(() => {
      if (textarea) {
        const newCursorPos = newTextBefore.length + syntax.length;
        textarea.focus();
        textarea.setSelectionRange(newCursorPos, newCursorPos);
      }
    }, 0);
  };

  // Handle Content Change (detect slash command)
  const handleContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newContent = e.target.value;
    setContent(newContent);

    const cursorPos = e.target.selectionStart;
    const textBeforeCursor = newContent.substring(0, cursorPos);
    const lastChar = textBeforeCursor[textBeforeCursor.length - 1];
    const charBeforeLast = textBeforeCursor[textBeforeCursor.length - 2];

    if (lastChar === '/' && (!charBeforeLast || charBeforeLast === '\n' || charBeforeLast === ' ')) {
      setShowSlashMenu(true);
    } else {
      setShowSlashMenu(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="glass-panel w-full max-w-2xl rounded-2xl shadow-2xl relative flex flex-col max-h-[90vh]">
        <div className="flex justify-between p-6 border-b border-white/10">
          <h2 className="text-xl font-semibold text-white">Note <span className="text-xs font-normal text-white/40">AI Enabled</span></h2>
          <div className="flex items-center gap-3">
            {/* Template Dropdown */}
            <div className="relative">
              <button
                onClick={() => setShowTemplates(!showTemplates)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-white/5 hover:bg-white/10 rounded-lg text-xs font-medium text-white/80 hover:text-white transition-all"
              >
                <LayoutTemplate size={14} /> Templates
              </button>
              
              {showTemplates && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setShowTemplates(false)} />
                  <div className="absolute right-0 mt-2 w-64 bg-gray-900 border border-white/20 rounded-lg shadow-2xl z-20 overflow-hidden">
                    <div className="p-2 border-b border-white/10">
                      <p className="text-xs text-white/60 px-2">Pilih Template:</p>
                    </div>
                    <div className="max-h-80 overflow-y-auto">
                      {AVAILABLE_TEMPLATES.map((template) => (
                        <button
                          key={template.id}
                          onClick={() => handleTemplateSelect(template.content)}
                          className="w-full text-left px-4 py-3 hover:bg-white/10 transition-colors text-sm text-white/90 hover:text-white border-b border-white/5 last:border-b-0"
                        >
                          {template.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>
            
            {/* File Upload Button */}
            <button
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-white/5 hover:bg-white/10 rounded-lg text-xs font-medium text-white/80 hover:text-white transition-all"
              title="Upload File"
            >
              <Paperclip size={14} />
              {uploadStatus === 'uploading' && <Loader2 size={12} className="animate-spin" />}
              {uploadStatus === 'success' && <span className="text-green-400">✓</span>}
              {uploadStatus === 'error' && <span className="text-red-400">✗</span>}
            </button>
            <input
              ref={fileInputRef}
              type="file"
              onChange={handleFileUpload}
              className="hidden"
              accept="image/*,.pdf,.doc,.docx"
              aria-label="Upload file"
            />
            
            {/* PDF Export Button */}
            <button
              onClick={handleExportPDF}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-white/5 hover:bg-white/10 rounded-lg text-xs font-medium text-white/80 hover:text-white transition-all"
              title="Export as PDF"
            >
              <Download size={14} /> PDF
            </button>
            
            {/* Write/Preview Toggle */}
            <div className="flex bg-white/5 rounded-lg p-1">
              <button
                onClick={() => setIsPreview(false)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium transition-all ${!isPreview ? 'bg-primary text-white' : 'text-white/60 hover:text-white'}`}
              >
                <Edit3 size={14} /> Write
              </button>
              <button
                onClick={() => setIsPreview(true)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium transition-all ${isPreview ? 'bg-primary text-white' : 'text-white/60 hover:text-white'}`}
              >
                <Eye size={14} /> Preview
              </button>
            </div>
            <button onClick={onClose} className="text-white/60 hover:text-white" aria-label="Close"><X size={20} /></button>
          </div>
        </div>
        
        <div className="p-6 flex-grow overflow-y-auto relative">
          {!isPreview ? (
            <>
              <textarea 
                ref={textareaRef}
                value={content} 
                onChange={handleContentChange} 
                placeholder="Write your thoughts... Use Markdown for formatting! Type / for commands" 
                className="w-full h-64 bg-transparent text-white resize-none focus:outline-none text-lg" 
                autoFocus 
              />
              
              {/* Slash Command Menu */}
              {showSlashMenu && (
                <div className="absolute left-6 top-20 bg-gray-900 border border-white/20 rounded-lg shadow-2xl z-30 overflow-hidden w-64">
                  <div className="p-2 border-b border-white/10">
                    <p className="text-xs text-white/60 px-2">Quick Commands:</p>
                  </div>
                  {slashCommands.map((cmd) => (
                    <button
                      key={cmd.id}
                      onClick={() => handleSlashCommand(cmd.syntax)}
                      className="w-full text-left px-4 py-2 hover:bg-white/10 transition-colors text-sm text-white/90 hover:text-white"
                    >
                      {cmd.label}
                    </button>
                  ))}
                </div>
              )}
              
              <div className="mt-2 text-xs text-white/40 flex gap-4 font-mono">
                <span># Judul Besar</span>
                <span>**Tebal**</span>
                <span>- List</span>
                <span>`Code`</span>
                <span className="text-primary">/ Commands</span>
              </div>
            </>
          ) : (
            <div className="prose prose-invert max-w-none">
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                  h1: ({...props}) => <h1 className="text-3xl font-bold text-white mb-4" {...props} />,
                  h2: ({...props}) => <h2 className="text-2xl font-bold text-white mb-3" {...props} />,
                  h3: ({...props}) => <h3 className="text-xl font-bold text-white mb-2" {...props} />,
                  ul: ({...props}) => <ul className="list-disc pl-6 space-y-2 mb-4" {...props} />,
                  ol: ({...props}) => <ol className="list-decimal pl-6 space-y-2 mb-4" {...props} />,
                  li: ({...props}) => <li className="text-white/90" {...props} />,
                  blockquote: ({...props}) => <blockquote className="border-l-4 border-primary pl-4 italic text-white/70 my-4" {...props} />,
                  code: ({inline, ...props}: React.HTMLAttributes<HTMLElement> & { inline?: boolean }) => 
                    inline 
                      ? <code className="bg-white/10 px-2 py-1 rounded text-sm font-mono text-primary" {...props} />
                      : <code className="block bg-white/10 p-4 rounded-lg text-sm font-mono overflow-x-auto my-4" {...props} />,
                  p: ({...props}) => <p className="mb-4 text-white/90 leading-relaxed" {...props} />,
                  strong: ({...props}) => <strong className="font-bold text-white" {...props} />,
                  em: ({...props}) => <em className="italic text-white/80" {...props} />,
                  table: ({...props}) => <table className="border-collapse w-full my-4" {...props} />,
                  th: ({...props}) => <th className="border border-white/20 px-4 py-2 bg-white/10 font-bold text-white" {...props} />,
                  td: ({...props}) => <td className="border border-white/20 px-4 py-2 text-white/90" {...props} />,
                  input: ({...props}) => <input className="mr-2" {...props} />,
                  del: ({...props}) => <del className="text-white/50 line-through" {...props} />,
                  hr: ({...props}) => <hr className="border-white/20 my-6" {...props} />,
                  img: ({...props}) => <img className="max-w-full h-auto rounded-lg my-4" {...props} />,
                }}
              >
                {content || '*No content to preview*'}
              </ReactMarkdown>
            </div>
          )}

          <div className="mt-8 flex gap-3">
            {COLORS.map(c => (
              <button 
                key={c} 
                onClick={() => setColor(c)} 
                className={`w-8 h-8 rounded-full ${color === c ? 'ring-2 ring-white scale-110' : 'opacity-70'} bg-[var(--btn-color)]`} 
                style={{ '--btn-color': c } as React.CSSProperties} 
                aria-label="Select color" 
              />
            ))}
          </div>
        </div>
        
        <div className="p-6 border-t border-white/10 bg-white/5 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <div className="text-xs text-white/40 flex items-center gap-1"><Sparkles size={12} /> AI processing on save</div>
            {saveStatus === 'saving' && (
              <div className="text-xs text-blue-400 flex items-center gap-1">
                <Loader2 size={12} className="animate-spin" /> Saving...
              </div>
            )}
            {saveStatus === 'saved' && (
              <div className="text-xs text-green-400 flex items-center gap-1">
                ✓ Saved
              </div>
            )}
          </div>
          <div className="flex items-center gap-3">
            <div className="text-xs text-white/30">Ctrl+S • Esc • / commands</div>
            <button onClick={() => handleSave()} disabled={!content.trim() || isSaving} className="flex items-center gap-2 px-6 py-2 bg-primary hover:bg-blue-600 text-white rounded-lg disabled:opacity-50">
              {isSaving ? <Loader2 size={16} className="animate-spin" /> : <Save size={18} />} Save
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
