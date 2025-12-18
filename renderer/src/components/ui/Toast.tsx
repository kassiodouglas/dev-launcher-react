import React, { useEffect, useRef } from 'react';
import { X, CheckCircle, AlertCircle, Info } from 'lucide-react';
import { ToastMessage } from '../../types';

interface ToastProps {
  toasts: ToastMessage[];
  onRemove: (id: string) => void;
}

export const ToastContainer: React.FC<ToastProps> = ({ toasts, onRemove }) => {
  return (
    <div className="fixed top-4 right-4 z-[60] flex flex-col gap-2">
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} onRemove={onRemove} />
      ))}
    </div>
  );
};

const ToastItem: React.FC<{ toast: ToastMessage; onRemove: (id: string) => void }> = ({ toast, onRemove }) => {
  const onRemoveRef = useRef(onRemove);

  // Manter a referência do callback atualizada sem disparar o efeito do timer
  useEffect(() => {
    onRemoveRef.current = onRemove;
  }, [onRemove]);

  useEffect(() => {
    const timer = setTimeout(() => {
      onRemoveRef.current(toast.id);
    }, 8000);
    return () => clearTimeout(timer);
  }, [toast.id]); // Removido onRemove das dependências para evitar reset no re-render

  const icons = {
    success: <CheckCircle size={20} className="text-green-500" />,
    error: <AlertCircle size={20} className="text-red-500" />,
    info: <Info size={20} className="text-blue-500" />
  };

  const bgColors = {
    success: 'bg-white dark:bg-[#1a1a1a] border-l-4 border-green-500',
    error: 'bg-white dark:bg-[#1a1a1a] border-l-4 border-red-500',
    info: 'bg-white dark:bg-[#1a1a1a] border-l-4 border-blue-500',
  };

  return (
    <div className={`${bgColors[toast.type]} shadow-lg rounded-r-lg p-4 flex items-center gap-3 min-w-[300px] animate-fade-up border border-gray-100 dark:border-gray-800`}>
      {icons[toast.type]}
      <p className="flex-1 text-sm font-medium text-gray-800 dark:text-gray-200">{toast.message}</p>
      <button onClick={() => onRemove(toast.id)} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">
        <X size={16} />
      </button>
    </div>
  );
};