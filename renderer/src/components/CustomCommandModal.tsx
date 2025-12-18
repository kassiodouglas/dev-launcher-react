import React, { useState, useRef, useEffect } from 'react';
import { X, Play, Terminal, Command as CommandIcon, Eraser } from 'lucide-react';
import { Project, Command } from '../../types';

interface CustomCommandModalProps {
  project: Project | null;
  onClose: () => void;
}

export const CustomCommandModal: React.FC<CustomCommandModalProps> = ({ project, onClose }) => {
  const [output, setOutput] = useState<string[]>([]);
  const [isExecuting, setIsExecuting] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (project) {
      setOutput([`> Console pronto para ${project.name}...`]);
    }
  }, [project]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [output]);

  if (!project) return null;

  const handleExecute = (cmd: Command) => {
    if (isExecuting) return;
    setIsExecuting(true);
    
    setOutput(prev => [...prev, '', `> Executando: ${cmd.label} (${cmd.script})...`]);

    // Simulação de execução assíncrona
    setTimeout(() => {
      setOutput(prev => [
        ...prev, 
        `> ${cmd.script}`,
        `[stdout] Process started...`,
        `[stdout] Performing task defined in ${cmd.label}...`,
        `[stdout] Task completed successfully within 1.2s`,
        `> Exit code: 0`
      ]);
      setIsExecuting(false);
    }, 1500);
  };

  const handleClear = () => setOutput([]);

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-white dark:bg-dark-card w-full max-w-4xl h-[600px] rounded-xl shadow-2xl border border-gray-200 dark:border-gray-800 flex flex-col overflow-hidden transform transition-all scale-100">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-[#151515]">
            <div className="flex items-center gap-3">
                <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg text-purple-600 dark:text-purple-400">
                    <CommandIcon size={20} />
                </div>
                <div>
                    <h3 className="text-lg font-bold text-gray-800 dark:text-white">Comandos Avulsos</h3>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{project.name}</p>
                </div>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-gray-200 dark:hover:bg-white/10 rounded-lg transition-colors text-gray-500">
                <X size={20} />
            </button>
        </div>

        {/* Content */}
        <div className="flex-1 flex overflow-hidden">
            {/* Sidebar List */}
            <div className="w-1/3 border-r border-gray-200 dark:border-gray-800 p-4 overflow-y-auto bg-gray-50/50 dark:bg-[#111]/50">
                <h4 className="text-xs font-semibold text-gray-500 uppercase mb-3 px-2">Comandos Disponíveis</h4>
                <div className="space-y-2">
                    {(!project.customCommands || project.customCommands.length === 0) ? (
                        <p className="text-sm text-gray-400 italic px-2">Nenhum comando configurado.</p>
                    ) : (
                        project.customCommands.map(cmd => (
                            <button
                                key={cmd.id}
                                onClick={() => handleExecute(cmd)}
                                disabled={isExecuting}
                                className="w-full text-left p-3 rounded-lg border border-gray-200 dark:border-gray-700 hover:border-primary-500 dark:hover:border-primary-500 hover:shadow-md bg-white dark:bg-[#1a1a1a] transition-all group disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                <div className="flex justify-between items-center mb-1">
                                    <span className="font-medium text-gray-800 dark:text-gray-200 text-sm">{cmd.label}</span>
                                    <Play size={12} className="text-gray-400 group-hover:text-primary-500" />
                                </div>
                                <code className="text-xs text-gray-500 dark:text-gray-400 font-mono block truncate bg-gray-100 dark:bg-black/30 p-1 rounded">
                                    {cmd.script}
                                </code>
                            </button>
                        ))
                    )}
                </div>
            </div>

            {/* Console Output */}
            <div className="flex-1 flex flex-col bg-[#0c0c0c] text-gray-300 font-mono text-sm">
                <div className="flex items-center justify-between px-4 py-2 bg-[#1a1a1a] border-b border-gray-800">
                    <span className="flex items-center gap-2 text-xs text-gray-400">
                        <Terminal size={14} /> Terminal Output
                    </span>
                    <button 
                        onClick={handleClear}
                        className="text-xs flex items-center gap-1 text-gray-500 hover:text-white transition-colors"
                    >
                        <Eraser size={12} /> Limpar
                    </button>
                </div>
                <div 
                    ref={scrollRef}
                    className="flex-1 overflow-y-auto p-4 space-y-1"
                >
                    {output.map((line, i) => (
                        <div key={i} className="break-words leading-tight">
                            {line.startsWith('>') ? (
                                <span className="text-yellow-500">{line}</span>
                            ) : line.includes('Error') ? (
                                <span className="text-red-400">{line}</span>
                            ) : (
                                <span className="text-gray-300">{line}</span>
                            )}
                        </div>
                    ))}
                    {isExecuting && (
                        <div className="animate-pulse text-primary-400 mt-2">_</div>
                    )}
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};
