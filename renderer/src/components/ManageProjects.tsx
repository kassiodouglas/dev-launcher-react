import React, { useState } from 'react';
import { Project, Environment } from '../../types';
import { Plus, Trash2, Save, X, GitBranch, Folder, Play, Layers, Check, Filter, Terminal, Command } from 'lucide-react';

interface ManageProjectsProps {
  projects: Project[];
  environments: Environment[];
  onAdd: (project: Project) => void;
  onUpdate: (project: Project) => void;
  onDelete: (id: string) => void;
}

export const ManageProjects: React.FC<ManageProjectsProps> = ({ projects, environments, onAdd, onUpdate, onDelete }) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<Partial<Project>>({});
  const [typeFilter, setTypeFilter] = useState<string>('all');

  const startEdit = (project?: Project) => {
    if (project) {
      setEditingId(project.id);
      setFormData({ ...project });
    } else {
      setEditingId('new');
      setFormData({
        id: crypto.randomUUID(),
        environmentIds: [environments[0]?.id || ''],
        name: '',
        path: '',
        type: 'react',
        port: 3000,
        initCommand: 'npm start',
        customCommands: [],
        status: 'stopped',
        currentBranch: 'main',
        branches: ['main'],
        logs: []
      });
    }
  };

  const handleBrowsePath = async () => {
      const path = await window.electronAPI.selectDirectory();
      if (path) {
          setFormData({ ...formData, path });
      }
  };

  const handleSave = () => {
    if (formData.name && formData.path && formData.environmentIds && formData.environmentIds.length > 0) {
        if (editingId === 'new') {
            onAdd(formData as Project);
        } else {
            onUpdate(formData as Project);
        }
        setEditingId(null);
        setFormData({});
    } else {
        alert("Preencha todos os campos obrigatórios e selecione pelo menos um ambiente.");
    }
  };

  const toggleEnvironment = (envId: string) => {
      const currentIds = formData.environmentIds || [];
      if (currentIds.includes(envId)) {
          setFormData({ ...formData, environmentIds: currentIds.filter(id => id !== envId) });
      } else {
          setFormData({ ...formData, environmentIds: [...currentIds, envId] });
      }
  };

  // --- Custom Commands Handlers ---
  const addCommand = () => {
    const newCmd = { id: crypto.randomUUID(), label: '', script: '' };
    setFormData(prev => ({
        ...prev,
        customCommands: [...(prev.customCommands || []), newCmd]
    }));
  };

  const removeCommand = (cmdId: string) => {
    setFormData(prev => ({
        ...prev,
        customCommands: (prev.customCommands || []).filter(c => c.id !== cmdId)
    }));
  };

  const updateCommand = (cmdId: string, field: 'label' | 'script', value: string) => {
    setFormData(prev => ({
        ...prev,
        customCommands: (prev.customCommands || []).map(c => 
            c.id === cmdId ? { ...c, [field]: value } : c
        )
    }));
  };

  const filteredProjects = projects.filter(p => typeFilter === 'all' || p.type === typeFilter);

  // --- Render Edit Form ---
  if (editingId) {
      return (
          <div className="bg-white dark:bg-dark-card p-8 rounded-xl border border-gray-200 dark:border-gray-800 max-w-3xl mx-auto shadow-lg animate-fade-up">
              <div className="flex justify-between items-center mb-6 border-b border-gray-200 dark:border-gray-800 pb-4">
                  <h2 className="text-xl font-bold text-gray-800 dark:text-white">
                      {editingId === 'new' ? 'Novo Projeto' : 'Editar Projeto'}
                  </h2>
                  <button onClick={() => setEditingId(null)} className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300">
                      <X size={24}/>
                  </button>
              </div>

              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Nome do Projeto</label>
                        <input 
                            type="text" 
                            className="w-full px-4 py-2 rounded-lg bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 outline-none"
                            value={formData.name || ''}
                            onChange={e => setFormData({...formData, name: e.target.value})}
                        />
                    </div>
                    <div>
                         <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Tipo</label>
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
                     <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        <Layers size={14} className="inline mr-1" /> Ambientes (Selecione um ou mais)
                    </label>
                    <div className="flex flex-wrap gap-2">
                        {environments.map(env => {
                            const isSelected = formData.environmentIds?.includes(env.id);
                            return (
                                <button
                                    key={env.id}
                                    onClick={() => toggleEnvironment(env.id)}
                                    className={`px-3 py-1.5 rounded-full text-sm border flex items-center gap-2 transition-all ${
                                        isSelected 
                                        ? 'bg-primary-100 dark:bg-primary-900/30 border-primary-500 text-primary-700 dark:text-primary-300' 
                                        : 'bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:border-gray-300'
                                    }`}
                                >
                                    {isSelected && <Check size={14} />}
                                    {env.name}
                                </button>
                            );
                        })}
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        <Folder size={14} className="inline mr-1" /> Caminho Local (Absoluto)
                    </label>
                    <div className="flex gap-2">
                        <input 
                            type="text" 
                            placeholder="C:\Users\Name\Projects\App"
                            className="flex-1 px-4 py-2 rounded-lg bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 outline-none font-mono text-sm"
                            value={formData.path || ''}
                            onChange={e => setFormData({...formData, path: e.target.value})}
                        />
                        <button 
                            onClick={handleBrowsePath}
                            className="px-4 py-2 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 rounded-lg text-gray-700 dark:text-gray-200 transition-colors"
                            title="Buscar Pasta"
                            type="button"
                        >
                            <Folder size={18} />
                        </button>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                             <Play size={14} className="inline mr-1" /> Comando de Inicialização
                        </label>
                        <input 
                            type="text" 
                            placeholder="npm start"
                            className="w-full px-4 py-2 rounded-lg bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 outline-none font-mono text-sm"
                            value={formData.initCommand || ''}
                            onChange={e => setFormData({...formData, initCommand: e.target.value})}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Porta</label>
                        <input 
                            type="number" 
                            className="w-full px-4 py-2 rounded-lg bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 outline-none font-mono text-sm"
                            value={formData.port || 3000}
                            onChange={e => setFormData({...formData, port: parseInt(e.target.value)})}
                        />
                    </div>
                </div>
                
                 <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        <GitBranch size={14} className="inline mr-1" /> Branches (Separadas por vírgula)
                    </label>
                    <input 
                        type="text" 
                        placeholder="main, develop, feature/xyz"
                        className="w-full px-4 py-2 rounded-lg bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 outline-none font-mono text-sm"
                        value={formData.branches?.join(', ') || ''}
                        onChange={e => setFormData({...formData, branches: e.target.value.split(',').map(s => s.trim())})}
                    />
                </div>
                
                {/* Custom Commands Management */}
                <div className="border-t border-gray-200 dark:border-gray-800 pt-4">
                    <div className="flex justify-between items-center mb-3">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                             <Command size={14} className="inline mr-1" /> Comandos Avulsos
                        </label>
                        <button 
                            onClick={addCommand}
                            className="text-xs flex items-center gap-1 text-primary-600 dark:text-primary-400 hover:text-primary-700 hover:underline"
                        >
                            <Plus size={12} /> Adicionar Comando
                        </button>
                    </div>

                    <div className="space-y-3">
                        {(!formData.customCommands || formData.customCommands.length === 0) && (
                            <p className="text-sm text-gray-400 italic text-center py-2 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
                                Nenhum comando avulso configurado.
                            </p>
                        )}
                        {formData.customCommands?.map((cmd) => (
                            <div key={cmd.id} className="flex gap-2 items-start animate-fade-up">
                                <div className="flex-1">
                                    <input 
                                        type="text" 
                                        placeholder="Nome (ex: Build Prod)"
                                        className="w-full px-3 py-2 rounded-lg bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 outline-none text-sm"
                                        value={cmd.label}
                                        onChange={e => updateCommand(cmd.id, 'label', e.target.value)}
                                    />
                                </div>
                                <div className="flex-[2]">
                                     <input 
                                        type="text" 
                                        placeholder="Script (ex: npm run build:prod)"
                                        className="w-full px-3 py-2 rounded-lg bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 outline-none font-mono text-sm"
                                        value={cmd.script}
                                        onChange={e => updateCommand(cmd.id, 'script', e.target.value)}
                                    />
                                </div>
                                <button 
                                    onClick={() => removeCommand(cmd.id)}
                                    className="p-2 text-red-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                                    title="Remover comando"
                                >
                                    <Trash2 size={16} />
                                </button>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-800">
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
                        <Save size={18} /> Salvar Projeto
                    </button>
                </div>
              </div>
          </div>
      );
  }

  // --- Render List ---
  return (
    <div className="space-y-6">
       <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div className="flex items-center gap-4">
                <h2 className="text-xl font-bold text-gray-800 dark:text-white">Gerenciar Projetos</h2>
                
                {/* Type Filter */}
                <div className="relative">
                    <Filter size={16} className="absolute left-3 top-2.5 text-gray-400" />
                    <select
                        value={typeFilter}
                        onChange={(e) => setTypeFilter(e.target.value)}
                        className="pl-9 pr-4 py-2 bg-white dark:bg-dark-card border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-primary-500 cursor-pointer appearance-none min-w-[150px]"
                    >
                        <option value="all">Todos os Tipos</option>
                        <option value="angular">Angular</option>
                        <option value="react">React</option>
                        <option value="laravel">Laravel</option>
                        <option value="node">Node.js</option>
                        <option value="java">Java</option>
                        <option value="python">Python</option>
                        <option value="other">Outros</option>
                    </select>
                </div>
            </div>

            <button 
                onClick={() => startEdit()}
                className="px-4 py-2 bg-primary-600 text-white rounded-lg shadow-lg hover:bg-primary-500 transition-all flex items-center gap-2"
            >
                <Plus size={18} /> Novo Projeto
            </button>
       </div>

       <div className="grid grid-cols-1 gap-4">
           {filteredProjects.map(project => (
               <div key={project.id} className="bg-white dark:bg-dark-card border border-gray-200 dark:border-gray-800 rounded-lg p-4 flex items-center justify-between shadow-sm animate-fade-up">
                   <div>
                       <div className="flex items-center gap-2 flex-wrap mb-1">
                           <h3 className="font-bold text-gray-800 dark:text-white">{project.name}</h3>
                           <div className="flex gap-1">
                               {project.environmentIds?.map(id => (
                                   <span key={id} className="text-[10px] bg-gray-100 dark:bg-white/10 px-2 py-0.5 rounded text-gray-500 truncate max-w-[100px]">
                                       {environments.find(e => e.id === id)?.name}
                                   </span>
                               ))}
                           </div>
                       </div>
                       <p className="text-sm text-gray-500 dark:text-gray-400 font-mono mt-1">{project.path}</p>
                       <div className="flex gap-2 mt-2">
                           <span className="text-xs px-2 py-1 rounded bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300">Port: {project.port}</span>
                           <span className="text-xs px-2 py-1 rounded bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-300 border border-blue-100 dark:border-blue-900/30 uppercase">{project.type}</span>
                       </div>
                   </div>
                   <div className="flex items-center gap-2">
                        <button 
                            onClick={() => startEdit(project)}
                            className="p-2 text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
                        >
                            Editar
                        </button>
                        <button 
                            onClick={() => onDelete(project.id)}
                            className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                        >
                            <Trash2 size={18} />
                        </button>
                   </div>
               </div>
           ))}
           {filteredProjects.length === 0 && (
                <div className="text-center py-10 text-gray-400 italic">
                    {projects.length > 0 
                        ? 'Nenhum projeto encontrado com este filtro.' 
                        : 'Nenhum projeto encontrado neste ambiente.'}
                </div>
           )}
       </div>
    </div>
  );
};
