import React, { useState } from 'react';
import { Boilerplate } from '../../types';
import { Package, Plus, Trash2, Save, X, Terminal, FileArchive } from 'lucide-react';

interface BoilerplateManagerProps {
  boilerplates: Boilerplate[];
  onAdd: (bp: Boilerplate) => void;
  onUpdate: (bp: Boilerplate) => void;
  onDelete: (id: string) => void;
}

export const BoilerplateManager: React.FC<BoilerplateManagerProps> = ({ boilerplates, onAdd, onUpdate, onDelete }) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<Partial<Boilerplate>>({});

  const startEdit = (bp?: Boilerplate) => {
    if (bp) {
      setEditingId(bp.id);
      setFormData({ ...bp });
    } else {
      setEditingId('new');
      setFormData({
        id: crypto.randomUUID(),
        name: '',
        description: '',
        type: 'react',
        path: '',
        installCommand: 'npm install'
      });
    }
  };

  const handleSave = () => {
    if (formData.name && formData.path && formData.type) {
        if (editingId === 'new') {
            onAdd(formData as Boilerplate);
        } else {
            onUpdate(formData as Boilerplate);
        }
        setEditingId(null);
        setFormData({});
    }
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Excluir este template?')) {
        onDelete(id);
    }
  };

  if (editingId) {
      return (
          <div className="bg-white dark:bg-dark-card p-8 rounded-xl border border-gray-200 dark:border-gray-800 max-w-3xl mx-auto shadow-lg animate-fade-up">
              <div className="flex justify-between items-center mb-6 border-b border-gray-200 dark:border-gray-800 pb-4">
                  <h2 className="text-xl font-bold text-gray-800 dark:text-white flex items-center gap-2">
                      <Package size={24} className="text-primary-500" />
                      {editingId === 'new' ? 'Novo Boilerplate' : 'Editar Boilerplate'}
                  </h2>
                  <button onClick={() => setEditingId(null)} className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300">
                      <X size={24}/>
                  </button>
              </div>

              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Nome</label>
                        <input 
                            type="text" 
                            className="w-full px-4 py-2 rounded-lg bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 outline-none"
                            value={formData.name || ''}
                            onChange={e => setFormData({...formData, name: e.target.value})}
                        />
                    </div>
                     <div>
                         <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Framework / Linguagem</label>
                         <select 
                            className="w-full px-4 py-2 rounded-lg bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 outline-none"
                            value={formData.type || 'other'}
                            onChange={e => setFormData({...formData, type: e.target.value as any})}
                         >
                             <option value="angular">Angular</option>
                             <option value="react">React</option>
                             <option value="laravel">Laravel (PHP)</option>
                             <option value="java">Java</option>
                             <option value="python">Python</option>
                             <option value="node">Node.js</option>
                             <option value="other">Outro</option>
                         </select>
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Descrição</label>
                    <textarea 
                        className="w-full px-4 py-2 rounded-lg bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 outline-none"
                        rows={2}
                        value={formData.description || ''}
                        onChange={e => setFormData({...formData, description: e.target.value})}
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        <FileArchive size={14} className="inline mr-1" /> Caminho do arquivo .zip (ou URL)
                    </label>
                    <input 
                        type="text" 
                        placeholder="C:\Templates\my-template.zip"
                        className="w-full px-4 py-2 rounded-lg bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 outline-none font-mono text-sm"
                        value={formData.path || ''}
                        onChange={e => setFormData({...formData, path: e.target.value})}
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                         <Terminal size={14} className="inline mr-1" /> Comando de Instalação (Pós-extração)
                    </label>
                    <input 
                        type="text" 
                        placeholder="npm install && npm run build"
                        className="w-full px-4 py-2 rounded-lg bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 outline-none font-mono text-sm"
                        value={formData.installCommand || ''}
                        onChange={e => setFormData({...formData, installCommand: e.target.value})}
                    />
                </div>

                <div className="flex justify-end gap-3 pt-4">
                    <button 
                        onClick={() => setEditingId(null)}
                        className="px-6 py-2 rounded-lg text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                    >
                        Cancelar
                    </button>
                    <button 
                        onClick={handleSave}
                        className="px-6 py-2 rounded-lg bg-primary-600 text-white hover:bg-primary-500 shadow-lg shadow-primary-600/20 transition-all flex items-center gap-2"
                    >
                        <Save size={18} /> Salvar Boilerplate
                    </button>
                </div>
              </div>
          </div>
      );
  }

  return (
    <div className="space-y-6">
       <div className="flex justify-between items-center">
            <h2 className="text-xl font-bold text-gray-800 dark:text-white">Meus Boilerplates</h2>
            <button 
                onClick={() => startEdit()}
                className="px-4 py-2 bg-primary-600 text-white rounded-lg shadow-lg hover:bg-primary-500 transition-all flex items-center gap-2"
            >
                <Plus size={18} /> Novo Boilerplate
            </button>
       </div>

       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
           {boilerplates.map(bp => (
               <div key={bp.id} className="bg-white dark:bg-dark-card border border-gray-200 dark:border-gray-800 rounded-xl p-6 shadow-sm hover:shadow-lg transition-all flex flex-col justify-between group">
                   <div>
                       <div className="flex justify-between items-start mb-4">
                            <div className="p-3 rounded-lg bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400">
                                <Package size={24} />
                            </div>
                            <span className="text-[10px] font-mono px-2 py-1 rounded bg-gray-100 dark:bg-gray-800 text-gray-500">{bp.type}</span>
                       </div>
                       
                       <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-2">{bp.name}</h3>
                       <p className="text-sm text-gray-500 dark:text-gray-400 mb-4 line-clamp-2">{bp.description}</p>
                       
                       <div className="space-y-2 mb-4">
                           <div className="bg-gray-50 dark:bg-[#111] p-2 rounded text-xs text-gray-500 font-mono truncate border border-gray-100 dark:border-gray-700 flex items-center gap-2">
                               <FileArchive size={12} /> {bp.path}
                           </div>
                           <div className="bg-gray-50 dark:bg-[#111] p-2 rounded text-xs text-gray-500 font-mono truncate border border-gray-100 dark:border-gray-700 flex items-center gap-2">
                               <Terminal size={12} /> {bp.installCommand}
                           </div>
                       </div>
                   </div>

                   <div className="flex gap-2 pt-4 border-t border-gray-100 dark:border-gray-800 opacity-80 group-hover:opacity-100 transition-opacity">
                        <button 
                            onClick={() => startEdit(bp)}
                            className="flex-1 py-2 text-sm text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
                        >
                            Editar
                        </button>
                        <button 
                            onClick={() => handleDelete(bp.id)}
                            className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                        >
                            <Trash2 size={18} />
                        </button>
                   </div>
               </div>
           ))}
           {boilerplates.length === 0 && (
                <div className="col-span-full text-center py-10 text-gray-400 italic">
                    Nenhum boilerplate cadastrado. Adicione um arquivo zip para começar.
                </div>
           )}
       </div>
    </div>
  );
};
