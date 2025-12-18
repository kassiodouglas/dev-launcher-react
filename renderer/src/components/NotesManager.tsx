import React, { useState, useRef } from 'react';
import { Note } from '../../types';
import { Plus, Trash2, Search, FileText, Bot, Download, Upload, Bold, Italic, List, Heading, Eye, EyeOff, Mic, Square, FileAudio } from 'lucide-react';
import { ConfirmModal } from './ui/ConfirmModal';

interface NotesManagerProps {
  notes: Note[];
  onAdd: (note: Note) => void;
  onUpdate: (note: Note) => void;
  onDelete: (id: string) => void;
}

export const NotesManager: React.FC<NotesManagerProps> = ({ notes, onAdd, onUpdate, onDelete }) => {
  const [selectedNoteId, setSelectedNoteId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [isPreviewMode, setIsPreviewMode] = useState(false);
  const [isAiProcessing, setIsAiProcessing] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  
  // State for Delete Modal
  const [deleteModalState, setDeleteModalState] = useState<{isOpen: boolean; noteId: string | null}>({
      isOpen: false,
      noteId: null
  });
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const selectedNote = notes.find(n => n.id === selectedNoteId);

  // --- Handlers ---
  const handleCreateNote = () => {
      const newNote: Note = {
          id: crypto.randomUUID(),
          title: 'Nova Nota',
          content: '# Minha Nova Nota\n\nComece a escrever aqui...',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
      };
      onAdd(newNote);
      setSelectedNoteId(newNote.id);
      setIsPreviewMode(false);
  };

  const handleUpdateContent = (content: string) => {
      if (selectedNote) {
          onUpdate({ ...selectedNote, content, updatedAt: new Date().toISOString() });
      }
  };

  const handleUpdateTitle = (title: string) => {
      if (selectedNote) {
           onUpdate({ ...selectedNote, title, updatedAt: new Date().toISOString() });
      }
  };

  // Trigger Modal
  const requestDelete = (id: string, e?: React.MouseEvent) => {
      e?.stopPropagation();
      setDeleteModalState({ isOpen: true, noteId: id });
  };

  // Actual Delete Action
  const confirmDelete = () => {
      const idToDelete = deleteModalState.noteId;
      if (idToDelete) {
          onDelete(idToDelete);
          if (selectedNoteId === idToDelete) setSelectedNoteId(null);
      }
      setDeleteModalState({ isOpen: false, noteId: null });
  };

  // --- Voice Recording Handlers ---
  const startRecording = async () => {
    try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const mediaRecorder = new MediaRecorder(stream);
        mediaRecorderRef.current = mediaRecorder;
        audioChunksRef.current = [];

        mediaRecorder.ondataavailable = (event) => {
            if (event.data.size > 0) {
                audioChunksRef.current.push(event.data);
            }
        };

        mediaRecorder.onstop = () => {
            const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
            const reader = new FileReader();
            reader.onloadend = () => {
                const base64Audio = reader.result as string;
                // Append HTML Audio tag to markdown
                const audioTag = `\n\n<div class="my-4 p-3 bg-gray-100 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">\n<div class="flex items-center gap-2 mb-2"><Mic size={14} className="text-red-500" /><span class="text-xs text-gray-500 font-bold">Nota de Voz (${new Date().toLocaleTimeString()})</span></div>\n<audio controls src="${base64Audio}" class="w-full"></audio>\n</div>\n\n`;
                
                if (selectedNote) {
                    handleUpdateContent(selectedNote.content + audioTag);
                }
            };
            reader.readAsDataURL(audioBlob);
            
            // Stop all tracks to release microphone
            stream.getTracks().forEach(track => track.stop());
        };

        mediaRecorder.start();
        setIsRecording(true);
    } catch (err) {
        console.error("Error accessing microphone:", err);
        alert("Erro ao acessar o microfone. Verifique as permissões do navegador.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
        mediaRecorderRef.current.stop();
        setIsRecording(false);
    }
  };

  const toggleRecording = () => {
      if (isRecording) {
          stopRecording();
      } else {
          startRecording();
      }
  };

  // --- AI Features ---
  
  const handleAiTranscribe = () => {
      if (!selectedNote || isAiProcessing) return;

      // Verificação simples se existe áudio para transcrever
      if (!selectedNote.content.includes('<audio')) {
          alert("Nenhum áudio encontrado nesta nota para transcrever.");
          return;
      }

      setIsAiProcessing(true);

      // Simulação de processamento de IA
      setTimeout(() => {
          const transcriptionText = `\n> 🤖 **Transcrição (IA):**\n> _"Esta é uma transcrição simulada do áudio gravado acima. O sistema identificou pontos chaves sobre a reunião de deploy: verificar as variáveis de ambiente e rodar as migrações antes do build."_\n\n`;
          handleUpdateContent(selectedNote.content + transcriptionText);
          setIsAiProcessing(false);
      }, 2500);
  };

  const handleAiAdjust = () => {
      if (!selectedNote || isAiProcessing) return;
      setIsAiProcessing(true);
      
      // Simulação de chamada de API
      setTimeout(() => {
          const improvedContent = selectedNote.content + "\n\n> ✨ *Conteúdo revisado e formatado pela IA.*";
          handleUpdateContent(improvedContent);
          setIsAiProcessing(false);
      }, 1500);
  };

  // --- Toolbar Actions ---
  const insertText = (prefix: string, suffix: string = '') => {
      const textarea = document.getElementById('note-editor') as HTMLTextAreaElement;
      if (!textarea || !selectedNote) return;

      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      const text = textarea.value;
      const selection = text.substring(start, end);
      
      const newText = text.substring(0, start) + prefix + selection + suffix + text.substring(end);
      handleUpdateContent(newText);
      
      // Restore focus (simplified)
      setTimeout(() => textarea.focus(), 0);
  };

  const handleExportNote = () => {
      if (!selectedNote) return;
      const element = document.createElement("a");
      const file = new Blob([selectedNote.content], {type: 'text/markdown'});
      element.href = URL.createObjectURL(file);
      element.download = `${selectedNote.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.md`;
      document.body.appendChild(element);
      element.click();
      document.body.removeChild(element);
  };

  const handleImportNote = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      
      const reader = new FileReader();
      reader.onload = (event) => {
          const content = event.target?.result as string;
          const newNote: Note = {
              id: crypto.randomUUID(),
              title: file.name.replace('.md', ''),
              content: content,
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString()
          };
          onAdd(newNote);
          setSelectedNoteId(newNote.id);
      };
      reader.readAsText(file);
      if(fileInputRef.current) fileInputRef.current.value = '';
  };

  // --- Helper to Render Markdown (Very Basic) ---
  const renderMarkdown = (text: string) => {
      // Basic replacements for preview only
      let html = text
        .replace(/^# (.*$)/gim, '<h1 class="text-2xl font-bold mb-4">$1</h1>')
        .replace(/^## (.*$)/gim, '<h2 class="text-xl font-bold mb-3">$1</h2>')
        .replace(/^### (.*$)/gim, '<h3 class="text-lg font-bold mb-2">$1</h3>')
        .replace(/\*\*(.*)\*\*/gim, '<b>$1</b>')
        .replace(/\*(.*)\*/gim, '<i>$1</i>')
        .replace(/^- (.*$)/gim, '<li class="ml-4 list-disc">$1</li>')
        .replace(/^> (.*$)/gim, '<blockquote class="border-l-4 border-gray-300 dark:border-gray-600 pl-4 italic text-gray-600 dark:text-gray-400 my-2">$1</blockquote>')
        // Preserve audio/div tags but replace newlines elsewhere if not inside tags (simple approach)
        .replace(/\n/gim, '<br />');
      return { __html: html };
  };

  const filteredNotes = notes.filter(n => n.title.toLowerCase().includes(searchTerm.toLowerCase()));

  return (
    <>
    <ConfirmModal 
        isOpen={deleteModalState.isOpen}
        title="Excluir Nota"
        message="Tem certeza que deseja excluir esta anotação permanentemente? Esta ação não pode ser desfeita."
        isDestructive={true}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteModalState({ isOpen: false, noteId: null })}
    />

    <div className="flex h-[calc(100vh-8rem)] bg-white dark:bg-dark-card border border-gray-200 dark:border-gray-800 rounded-xl overflow-hidden shadow-sm animate-fade-up">
        {/* Sidebar List */}
        <div className="w-1/3 border-r border-gray-200 dark:border-gray-800 flex flex-col bg-gray-50 dark:bg-[#151515]">
            <div className="p-4 border-b border-gray-200 dark:border-gray-800 space-y-3">
                <div className="flex justify-between items-center">
                    <h2 className="font-bold text-gray-800 dark:text-white">Minhas Anotações</h2>
                    <button onClick={handleCreateNote} className="p-2 bg-primary-600 text-white rounded-lg hover:bg-primary-500 transition-colors shadow-sm">
                        <Plus size={16} />
                    </button>
                </div>
                <div className="relative">
                    <Search size={14} className="absolute left-3 top-2.5 text-gray-400" />
                    <input 
                        type="text" 
                        placeholder="Buscar notas..." 
                        className="w-full pl-9 pr-3 py-2 text-sm bg-white dark:bg-black/20 border border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                    />
                </div>
                {/* Import Button */}
                <button 
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full text-xs flex items-center justify-center gap-2 py-2 text-gray-500 hover:bg-gray-200 dark:hover:bg-white/5 rounded-lg border border-dashed border-gray-300 dark:border-gray-700"
                >
                    <Upload size={12} /> Importar .md
                </button>
                <input type="file" ref={fileInputRef} className="hidden" accept=".md" onChange={handleImportNote} />
            </div>
            
            <div className="flex-1 overflow-y-auto">
                {filteredNotes.length === 0 && (
                    <div className="p-8 text-center text-gray-400 text-sm italic">
                        Nenhuma nota encontrada.
                    </div>
                )}
                {filteredNotes.map(note => (
                    <div 
                        key={note.id}
                        onClick={() => setSelectedNoteId(note.id)}
                        className={`p-4 border-b border-gray-100 dark:border-gray-800 cursor-pointer group hover:bg-white dark:hover:bg-white/5 transition-all ${selectedNoteId === note.id ? 'bg-white dark:bg-black/30 border-l-4 border-l-primary-500' : 'border-l-4 border-l-transparent'}`}
                    >
                        <div className="flex justify-between items-start mb-1">
                            <h4 className={`font-medium truncate ${selectedNoteId === note.id ? 'text-primary-600 dark:text-primary-400' : 'text-gray-700 dark:text-gray-300'}`}>
                                {note.title}
                            </h4>
                            <button onClick={(e) => requestDelete(note.id, e)} className="text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity">
                                <Trash2 size={14} />
                            </button>
                        </div>
                        <p className="text-xs text-gray-400 truncate mb-2">{note.content.substring(0, 50).replace(/[#*]/g, '')}...</p>
                        <span className="text-[10px] text-gray-300 dark:text-gray-600">
                            {new Date(note.updatedAt).toLocaleDateString()}
                        </span>
                    </div>
                ))}
            </div>
        </div>

        {/* Editor Area */}
        <div className="flex-1 flex flex-col bg-white dark:bg-[#111]">
            {selectedNote ? (
                <>
                    {/* Editor Header */}
                    <div className="p-4 border-b border-gray-200 dark:border-gray-800 flex justify-between items-center bg-white dark:bg-[#151515]">
                        <input 
                            type="text" 
                            value={selectedNote.title}
                            onChange={(e) => handleUpdateTitle(e.target.value)}
                            className="text-lg font-bold bg-transparent text-gray-800 dark:text-white outline-none placeholder-gray-400 w-full mr-4"
                            placeholder="Título da Nota"
                        />
                        <div className="flex items-center gap-2">
                             <button onClick={() => setIsPreviewMode(!isPreviewMode)} className="p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-white/10 rounded-lg" title={isPreviewMode ? "Editar" : "Visualizar"}>
                                 {isPreviewMode ? <EyeOff size={18} /> : <Eye size={18} />}
                             </button>
                             <button onClick={handleExportNote} className="p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-white/10 rounded-lg" title="Exportar">
                                 <Download size={18} />
                             </button>
                             <button onClick={(e) => requestDelete(selectedNote.id, e)} className="p-2 text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg" title="Excluir Nota">
                                 <Trash2 size={18} />
                             </button>
                        </div>
                    </div>

                    {/* Formatting Toolbar (Only in Edit Mode) */}
                    {!isPreviewMode && (
                        <div className="px-4 py-2 border-b border-gray-200 dark:border-gray-800 flex items-center gap-2 bg-gray-50/50 dark:bg-black/20 overflow-x-auto">
                            <button onClick={() => insertText('**', '**')} className="p-1.5 hover:bg-gray-200 dark:hover:bg-white/10 rounded text-gray-600 dark:text-gray-400"><Bold size={16} /></button>
                            <button onClick={() => insertText('*', '*')} className="p-1.5 hover:bg-gray-200 dark:hover:bg-white/10 rounded text-gray-600 dark:text-gray-400"><Italic size={16} /></button>
                            <button onClick={() => insertText('# ', '')} className="p-1.5 hover:bg-gray-200 dark:hover:bg-white/10 rounded text-gray-600 dark:text-gray-400"><Heading size={16} /></button>
                            <button onClick={() => insertText('- ', '')} className="p-1.5 hover:bg-gray-200 dark:hover:bg-white/10 rounded text-gray-600 dark:text-gray-400"><List size={16} /></button>
                            
                            <div className="w-px h-6 bg-gray-300 dark:bg-gray-700 mx-2" />
                            
                            {/* Recording Button */}
                            <button 
                                onClick={toggleRecording}
                                className={`flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-medium transition-all ${
                                    isRecording 
                                    ? 'bg-red-500 text-white animate-pulse' 
                                    : 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 hover:bg-red-200 dark:hover:bg-red-900/50'
                                }`}
                            >
                                {isRecording ? <Square size={14} fill="currentColor" /> : <Mic size={14} />}
                                {isRecording ? 'Parar' : 'Gravar'}
                            </button>

                            <button 
                                onClick={handleAiTranscribe}
                                disabled={isAiProcessing}
                                className="flex items-center gap-1.5 px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-300 rounded-md text-xs font-medium hover:bg-blue-200 dark:hover:bg-blue-900/50 transition-colors"
                                title="Simular Transcrição de Áudio"
                            >
                                <FileAudio size={14} /> Transcrever
                            </button>

                            <div className="w-px h-6 bg-gray-300 dark:bg-gray-700 mx-2" />
                            
                            <button 
                                onClick={handleAiAdjust} 
                                disabled={isAiProcessing}
                                className="flex items-center gap-1.5 px-3 py-1 bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-300 rounded-md text-xs font-medium hover:bg-purple-200 dark:hover:bg-purple-900/50 transition-colors"
                            >
                                <Bot size={14} /> 
                                {isAiProcessing ? 'Processando...' : 'Revisar c/ IA'}
                            </button>
                        </div>
                    )}

                    {/* Content Area */}
                    <div className="flex-1 overflow-y-auto relative">
                        {isPreviewMode ? (
                            <div 
                                className="prose dark:prose-invert max-w-none p-8"
                                dangerouslySetInnerHTML={renderMarkdown(selectedNote.content)}
                            />
                        ) : (
                            <textarea 
                                id="note-editor"
                                className="w-full h-full resize-none p-8 bg-transparent text-gray-800 dark:text-gray-200 outline-none font-mono text-sm leading-relaxed"
                                value={selectedNote.content}
                                onChange={(e) => handleUpdateContent(e.target.value)}
                                placeholder="Comece a escrever aqui... (Suporta Markdown simples)"
                            />
                        )}
                    </div>
                    
                    {/* Footer Status */}
                    <div className="px-4 py-2 border-t border-gray-200 dark:border-gray-800 text-xs text-gray-400 flex justify-between bg-white dark:bg-[#151515]">
                        <span>{selectedNote.content.length} caracteres</span>
                        <span>Última edição: {new Date(selectedNote.updatedAt).toLocaleTimeString()}</span>
                    </div>
                </>
            ) : (
                <div className="flex-1 flex flex-col items-center justify-center text-gray-400">
                    <FileText size={64} className="mb-4 opacity-20" />
                    <p>Selecione ou crie uma nota para começar.</p>
                </div>
            )}
        </div>
    </div>
    </>
  );
};
