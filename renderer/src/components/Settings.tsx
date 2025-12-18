import React, { useState, useRef } from 'react';
import { UserSettings, Project } from '../../types';
import { Shield, Moon, Sun, User, Mail, Save, Download, Upload, CheckSquare, Square } from 'lucide-react';

interface SettingsProps {
  settings: UserSettings;
  projects: Project[];
  onUpdate: (settings: UserSettings) => void;
  onImport: (importedProjects: Project[]) => void;
}

export const Settings: React.FC<SettingsProps> = ({ settings, projects, onUpdate, onImport }) => {
  const [formData, setFormData] = useState<UserSettings>(settings);
  const [selectedProjects, setSelectedProjects] = useState<Set<string>>(new Set());
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSave = () => {
    onUpdate(formData);
    alert('Configurações salvas com sucesso!');
  };

  // --- Export Logic ---
  const toggleProjectSelection = (id: string) => {
      const newSet = new Set(selectedProjects);
      if (newSet.has(id)) {
          newSet.delete(id);
      } else {
          newSet.add(id);
      }
      setSelectedProjects(newSet);
  };

  const toggleSelectAll = () => {
      if (selectedProjects.size === projects.length) {
          setSelectedProjects(new Set());
      } else {
          setSelectedProjects(new Set(projects.map(p => p.id)));
      }
  };

  const handleExport = () => {
      if (selectedProjects.size === 0) {
          return alert("Selecione pelo menos um projeto para exportar.");
      }
      
      const projectsToExport = projects.filter(p => selectedProjects.has(p.id));
      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(projectsToExport, null, 2));
      const downloadAnchorNode = document.createElement('a');
      downloadAnchorNode.setAttribute("href", dataStr);
      downloadAnchorNode.setAttribute("download", `devlauncher_export_${new Date().toISOString().slice(0, 10)}.json`);
      document.body.appendChild(downloadAnchorNode);
      downloadAnchorNode.click();
      downloadAnchorNode.remove();
  };

  // --- Import Logic ---
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = (event) => {
          try {
              const json = JSON.parse(event.target?.result as string);
              if (Array.isArray(json)) {
                  onImport(json);
              } else {
                  alert("Arquivo JSON inválido. Esperado um array de projetos.");
              }
          } catch (error) {
              console.error(error);
              alert("Erro ao ler o arquivo JSON.");
          }
      };
      reader.readAsText(file);
      // Reset input
      if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-6">Configurações Gerais</h2>

      {/* Theme */}
      <div className="bg-white dark:bg-dark-card rounded-xl border border-gray-200 dark:border-gray-800 p-6">
        <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4 flex items-center gap-2">
            <Sun size={20} className="text-orange-500" /> Aparência
        </h3>
        <div className="flex items-center gap-4">
            <button 
                onClick={() => setFormData({...formData, theme: 'light'})}
                className={`flex-1 p-4 rounded-lg border-2 flex items-center justify-center gap-2 transition-all ${
                    formData.theme === 'light' 
                    ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/10 text-primary-600 dark:text-primary-400' 
                    : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                }`}
            >
                <Sun size={20} /> Light Mode
            </button>
            <button 
                onClick={() => setFormData({...formData, theme: 'dark'})}
                className={`flex-1 p-4 rounded-lg border-2 flex items-center justify-center gap-2 transition-all ${
                    formData.theme === 'dark' 
                    ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/10 text-primary-600 dark:text-primary-400' 
                    : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                }`}
            >
                <Moon size={20} /> Dark Mode
            </button>
        </div>
      </div>

      {/* Data Management (Import/Export) */}
      <div className="bg-white dark:bg-dark-card rounded-xl border border-gray-200 dark:border-gray-800 p-6">
           <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4 flex items-center gap-2">
                <Download size={20} className="text-green-500" /> Backup e Dados
           </h3>
           
           <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
               {/* Export Section */}
               <div>
                   <h4 className="font-medium text-gray-700 dark:text-gray-300 mb-2">Exportar Projetos</h4>
                   <p className="text-xs text-gray-500 mb-4">Selecione os projetos que deseja exportar para um arquivo JSON.</p>
                   
                   <div className="bg-gray-50 dark:bg-black/20 border border-gray-200 dark:border-gray-700 rounded-lg max-h-48 overflow-y-auto mb-4 p-2">
                       <button 
                         onClick={toggleSelectAll}
                         className="flex items-center gap-2 w-full px-2 py-1 text-xs font-bold text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-white/5 rounded mb-2"
                       >
                           {selectedProjects.size === projects.length ? <CheckSquare size={14} /> : <Square size={14} />}
                           Selecionar Todos
                       </button>
                       {projects.map(p => (
                           <button 
                                key={p.id}
                                onClick={() => toggleProjectSelection(p.id)}
                                className="flex items-center gap-2 w-full px-2 py-1.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-white/5 rounded text-left"
                           >
                               <div className={`w-4 h-4 rounded border flex items-center justify-center ${selectedProjects.has(p.id) ? 'bg-primary-600 border-primary-600' : 'border-gray-400'}`}>
                                   {selectedProjects.has(p.id) && <CheckSquare size={10} className="text-white" />}
                               </div>
                               <span className="truncate">{p.name}</span>
                           </button>
                       ))}
                       {projects.length === 0 && <p className="text-xs text-gray-400 p-2">Nenhum projeto disponível.</p>}
                   </div>

                   <button 
                        onClick={handleExport}
                        disabled={selectedProjects.size === 0}
                        className="w-full px-4 py-2 bg-primary-600 disabled:bg-gray-300 dark:disabled:bg-gray-700 text-white rounded-lg flex items-center justify-center gap-2 hover:bg-primary-500 transition-colors"
                   >
                       <Download size={16} /> Exportar JSON
                   </button>
               </div>

               {/* Import Section */}
               <div className="flex flex-col justify-between">
                   <div>
                       <h4 className="font-medium text-gray-700 dark:text-gray-300 mb-2">Importar Projetos</h4>
                       <p className="text-xs text-gray-500 mb-4">Importe projetos de um arquivo JSON. Os projetos serão adicionados automaticamente ao ambiente <span className="font-bold text-primary-500">Geral</span>.</p>
                       
                       <div className="border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-lg p-6 flex flex-col items-center justify-center text-center bg-gray-50 dark:bg-black/20 hover:bg-gray-100 dark:hover:bg-black/30 transition-colors cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                           <Upload size={32} className="text-gray-400 mb-2" />
                           <span className="text-sm text-gray-600 dark:text-gray-400 font-medium">Clique para upload</span>
                           <span className="text-xs text-gray-400">arquivos .json</span>
                           <input 
                                type="file" 
                                ref={fileInputRef}
                                className="hidden" 
                                accept=".json"
                                onChange={handleFileChange}
                            />
                       </div>
                   </div>
               </div>
           </div>
      </div>

      {/* Profile */}
      <div className="bg-white dark:bg-dark-card rounded-xl border border-gray-200 dark:border-gray-800 p-6">
        <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4 flex items-center gap-2">
            <User size={20} className="text-blue-500" /> Perfil
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
                <label className="block text-sm text-gray-500 mb-1">Nome de Usuário</label>
                <input 
                    type="text" 
                    value={formData.username}
                    onChange={(e) => setFormData({...formData, username: e.target.value})}
                    className="w-full bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg px-4 py-2 text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-primary-500"
                />
            </div>
            <div>
                <label className="block text-sm text-gray-500 mb-1">Função/Cargo</label>
                <input 
                    type="text" 
                    value={formData.role}
                    onChange={(e) => setFormData({...formData, role: e.target.value})}
                    className="w-full bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg px-4 py-2 text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-primary-500"
                />
            </div>
            <div className="md:col-span-2">
                <label className="block text-sm text-gray-500 mb-1">Avatar URL</label>
                <input 
                    type="text" 
                    value={formData.avatarUrl}
                    onChange={(e) => setFormData({...formData, avatarUrl: e.target.value})}
                    className="w-full bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg px-4 py-2 text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-primary-500 font-mono text-sm"
                />
            </div>
        </div>
      </div>

      {/* Security */}
      <div className="bg-white dark:bg-dark-card rounded-xl border border-gray-200 dark:border-gray-800 p-6">
        <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-800 dark:text-white flex items-center gap-2">
                <Shield size={20} className="text-red-500" /> Segurança
            </h3>
            <label className="relative inline-flex items-center cursor-pointer">
                <input 
                    type="checkbox" 
                    className="sr-only peer" 
                    checked={formData.securityEnabled}
                    onChange={(e) => setFormData({...formData, securityEnabled: e.target.checked})}
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-300 dark:peer-focus:ring-primary-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-primary-600"></div>
                <span className="ml-3 text-sm font-medium text-gray-900 dark:text-gray-300">Ativar Senha</span>
            </label>
        </div>

        {formData.securityEnabled && (
            <div className="space-y-4 animate-fadeIn">
                 <div>
                    <label className="block text-sm text-gray-500 mb-1">Senha de Acesso</label>
                    <input 
                        type="password" 
                        value={formData.password || ''}
                        onChange={(e) => setFormData({...formData, password: e.target.value})}
                        className="w-full bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg px-4 py-2 text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-primary-500"
                    />
                </div>
                <div>
                    <label className="block text-sm text-gray-500 mb-1">Email de Recuperação</label>
                    <div className="relative">
                        <Mail size={16} className="absolute left-3 top-3 text-gray-400" />
                        <input 
                            type="email" 
                            value={formData.recoveryEmail || ''}
                            onChange={(e) => setFormData({...formData, recoveryEmail: e.target.value})}
                            className="w-full pl-10 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg px-4 py-2 text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-primary-500"
                        />
                    </div>
                </div>
            </div>
        )}
      </div>

      <div className="flex justify-end">
          <button 
            onClick={handleSave}
            className="px-8 py-3 bg-primary-600 hover:bg-primary-500 text-white rounded-lg shadow-lg shadow-primary-600/30 font-semibold transition-all flex items-center gap-2"
          >
              <Save size={20} /> Salvar Alterações
          </button>
      </div>
    </div>
  );
};
