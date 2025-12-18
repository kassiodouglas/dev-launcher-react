import React, { useEffect, useRef } from 'react';
import { X, Terminal, Trash2 } from 'lucide-react';
import Convert from 'ansi-to-html';

interface TerminalDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  logs: string[];
  projectName: string;
  onClear: () => void;
}

const convert = new Convert();

export const TerminalDrawer: React.FC<TerminalDrawerProps> = ({
  isOpen,
  onClose,
  logs,
  projectName,
  onClear,
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs, isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 h-64 bg-white dark:bg-[#111] border-t border-gray-200 dark:border-gray-800 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)] z-50 flex flex-col transition-all duration-300">
      <div className="flex items-center justify-between px-4 py-2 bg-gray-50 dark:bg-[#1a1a1a] border-b border-gray-200 dark:border-gray-800">
        <div className="flex items-center gap-2">
            <span className="p-1 rounded bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400">
                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            </span>
          <span className="font-semibold text-sm text-gray-700 dark:text-gray-200">
             Output: {projectName}
          </span>
        </div>
        <div className="flex items-center gap-2">
            <button
            onClick={onClear}
            className="p-1 hover:bg-gray-200 dark:hover:bg-gray-700 rounded text-gray-500 dark:text-gray-400"
            title="Clear Logs"
            >
            <Trash2 size={16} />
            </button>
            <button
            onClick={onClose}
            className="p-1 hover:bg-gray-200 dark:hover:bg-gray-700 rounded text-gray-500 dark:text-gray-400"
            >
            <X size={18} />
            </button>
        </div>
      </div>
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 font-mono text-sm space-y-1 bg-white dark:bg-[#0c0c0c]"
      >
        {logs.length === 0 ? (
          <span className="text-gray-400 italic">Esperando output...</span>
        ) : (
          logs.map((log, index) => (
            <div 
              key={index} 
              className="text-gray-700 dark:text-gray-300 break-words" 
              dangerouslySetInnerHTML={{ __html: `<span class="text-blue-500 mr-2 opacity-50">></span>${convert.toHtml(log)}` }} 
            />
          ))
        )}
      </div>
    </div>
  );
};
