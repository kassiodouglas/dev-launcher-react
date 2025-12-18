import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { ProjectList } from './components/ProjectList';
import { ManageProjects } from './components/ManageProjects';
import { BoilerplateManager } from './components/BoilerplateManager';
import { Settings } from './components/Settings';
import { NotesManager } from './components/NotesManager';
import { TerminalDrawer } from './components/TerminalDrawer';
import { CustomCommandModal } from './components/CustomCommandModal';
import { EnvironmentModal } from './components/EnvironmentModal';
import { Login } from './components/Login';
import { OnboardingWizard } from './components/OnboardingWizard';
import { ToastContainer } from './components/ui/Toast';
import { ConfirmModal } from './components/ui/ConfirmModal';
import { db } from './services/db';
import { AppRoute, Project, UserSettings, ViewMode, Environment, Boilerplate, ToastMessage, Note, ProjectStatus } from '../types';
import { INITIAL_SETTINGS } from '../constants';
import { LayoutGrid, List } from 'lucide-react';

const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentRoute, setCurrentRoute] = useState<AppRoute>('dashboard');
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [activeTerminalId, setActiveTerminalId] = useState<string | null>(null);
  const [activeCustomCommandProject, setActiveCustomCommandProject] = useState<Project | null>(null);

  // Data State
  const [settings, setSettings] = useState<UserSettings>(INITIAL_SETTINGS);
  const [environments, setEnvironments] = useState<Environment[]>([]);
  const [currentEnvId, setCurrentEnvId] = useState<string>('');
  const [projects, setProjects] = useState<Project[]>([]);
  const [boilerplates, setBoilerplates] = useState<Boilerplate[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [showWizard, setShowWizard] = useState(false);
  const [showEnvModal, setShowEnvModal] = useState(false);
  const [dataLoaded, setDataLoaded] = useState(false);

  // UI State
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [modalConfig, setModalConfig] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    action: () => void;
    isDestructive?: boolean;
  }>({ isOpen: false, title: '', message: '', action: () => {} });

  // --- Helper Functions ---

  const addToast = (type: 'success' | 'error' | 'info', message: string) => {
    const id = crypto.randomUUID();
    setToasts(prev => [...prev, { id, type, message }]);
  };

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  const hasRunningProjects = () => {
    return Array.isArray(projects) && projects.some(p => p.status === 'running');
  };

  const stopAllProjects = async () => {
    const running = Array.isArray(projects) ? projects.filter(p => p.status === 'running') : [];
    for (const p of running) {
       if (window.electronAPI) {
           await window.electronAPI.stopProject(p.id);
       }
    }
    addToast('info', 'Todos os projetos ativos foram encerrados.');
  };

  const loadData = async () => {
      try {
          const s = await db.getSettings();
          setSettings(s);

          const e = await db.getEnvironments();
          // Ensure e is an array
          const validEnvs = Array.isArray(e) ? e : [];
          setEnvironments(validEnvs);
          
          if (validEnvs.length > 0 && !currentEnvId) {
              setCurrentEnvId(validEnvs[0].id);
          }

          const b = await db.getBoilerplates();
          setBoilerplates(Array.isArray(b) ? b : []);

          const n = await db.getNotes();
          setNotes(Array.isArray(n) ? n : []);
          
          setDataLoaded(true);
      } catch (error) {
          console.error("Failed to load initial data", error);
      }
  };

  // --- Effects ---
  
  useEffect(() => {
      loadData();
  }, []);

  useEffect(() => {
    if (currentEnvId) {
        db.getProjects(currentEnvId).then(p => {
            if (Array.isArray(p)) {
                setProjects(p);
            } else {
                console.error("Ignored non-array value from getProjects:", p);
                setProjects([]);
            }
        });
    } else {
        setProjects([]);
    }
  }, [currentEnvId]);

  useEffect(() => {
    if (dataLoaded && !settings.hasCompletedOnboarding && projects.length === 0) {
        setShowWizard(true);
    }
  }, [dataLoaded, settings.hasCompletedOnboarding, projects.length]);

  useEffect(() => {
    if (settings.theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [settings.theme]);

  useEffect(() => {
    if (!settings.securityEnabled) {
      setIsAuthenticated(true);
    }
  }, [settings.securityEnabled]);

  // Listeners
  useEffect(() => {
      if (window.electronAPI) {
          window.electronAPI.onProjectLog((projectId, log) => {
              setProjects(prev => prev.map(p => {
                  if (p.id === projectId) {
                      return { ...p, logs: [...(p.logs || []), log].slice(-500) };
                  }
                  return p;
              }));
          });

          window.electronAPI.onProjectStatusChange((projectId, status) => {
               setProjects(prev => prev.map(p => {
                  if (p.id === projectId) {
                      return { ...p, status };
                  }
                  return p;
              }));
          });
      }
  }, []);


  // --- Handlers: Settings & Auth ---

  const handleUpdateSettings = async (newSettings: UserSettings) => {
      await db.saveSettings(newSettings);
      setSettings(newSettings);
      addToast('success', 'Configurações salvas com sucesso.');
  };

  const handleImportProjects = async (importedProjects: Project[]) => {
      // Find or create 'Geral' environment
      let geralEnv = environments.find(e => e.name === 'Geral');
      if (!geralEnv) {
          geralEnv = { id: crypto.randomUUID(), name: 'Geral', description: 'Ambiente padrão importado.' };
          await db.addEnvironment(geralEnv);
          setEnvironments(await db.getEnvironments());
      }

      // Process projects
      let count = 0;
      for (const p of importedProjects) {
          const newProject: Project = {
              ...p,
              id: crypto.randomUUID(),
              environmentIds: [geralEnv!.id], // Force to Geral
              status: 'stopped',
              logs: []
          };
          await db.addProject(newProject);
          count++;
      }

      // Refresh data
      if (currentEnvId === geralEnv?.id) {
          setProjects(await db.getProjects(currentEnvId));
      }
      
      addToast('success', `${count} projetos importados para o ambiente 'Geral'.`);
  };

  const handleLogoutRequest = () => {
      if (hasRunningProjects()) {
          setModalConfig({
              isOpen: true,
              title: 'Encerrar Sessão',
              message: 'Existem projetos em execução. Deseja parar todos os projetos e sair?',
              isDestructive: true,
              action: () => {
                  stopAllProjects();
                  setIsAuthenticated(false);
                  addToast('info', 'Você saiu do sistema.');
              }
          });
      } else {
          setIsAuthenticated(false);
          addToast('info', 'Você saiu do sistema.');
      }
  };

  // --- Handlers: Environment ---

  const handleEnvironmentChangeRequest = (newEnvId: string) => {
      if (currentEnvId === newEnvId) return;

      if (hasRunningProjects()) {
        setModalConfig({
            isOpen: true,
            title: 'Trocar de Ambiente',
            message: 'A troca de ambiente encerrará todos os projetos ativos do ambiente atual. Deseja continuar?',
            isDestructive: true,
            action: () => {
                stopAllProjects();
                setCurrentEnvId(newEnvId);
                addToast('success', 'Ambiente alterado.');
            }
        });
      } else {
          setCurrentEnvId(newEnvId);
      }
  };

  const handleAddEnvironmentClick = () => {
      setShowEnvModal(true);
  };

  const handleSaveEnvironment = async (name: string, description: string) => {
      const newEnv = { id: crypto.randomUUID(), name, description };
      await db.addEnvironment(newEnv);
      setEnvironments(await db.getEnvironments());
      setCurrentEnvId(newEnv.id);
      setShowEnvModal(false);
      addToast('success', `Ambiente "${name}" criado.`);
  };

  const handleDeleteEnvironment = (id: string) => {
      const envToDelete = environments.find(e => e.id === id);
      if (envToDelete && envToDelete.name === 'Geral') {
          return addToast('error', 'O ambiente "Geral" não pode ser excluído.');
      }

      setModalConfig({
          isOpen: true,
          title: 'Excluir Ambiente',
          message: 'Tem certeza que deseja excluir este ambiente? Projetos associados apenas a este ambiente podem ficar órfãos.',
          isDestructive: true,
          action: async () => {
              await db.deleteEnvironment(id);
              setEnvironments(await db.getEnvironments());
              if (currentEnvId === id) {
                  const fallback = environments.find(e => e.id !== id);
                  if (fallback) setCurrentEnvId(fallback.id);
              }
              addToast('success', 'Ambiente removido.');
          }
      });
  };

  // --- Handlers: Projects ---

  const handleStartProject = async (id: string) => {
    const project = projects.find(p => p.id === id);
    if (!project) return;
    
    if (window.electronAPI) {
        await window.electronAPI.startProject(id, project.initCommand, project.path);
    } else {
        alert("Comando não disponível no modo browser.");
    }
  };

  const handleStopProject = async (id: string) => {
    if (window.electronAPI) {
        await window.electronAPI.stopProject(id);
    }
  };

  const handleRestartProject = async (id: string) => {
    await handleStopProject(id);
    setTimeout(() => handleStartProject(id), 1000);
  };

  const handleOpenVSCode = async (path: string) => {
    if (window.electronAPI) {
        await window.electronAPI.openVSCode(path);
        addToast('info', `Abrindo VS Code: ${path}`);
    } else {
        alert("VS Code integration not available in browser.");
    }
  };

  const handleOpenBrowser = (port: number) => {
    if (window.electronAPI) {
        window.electronAPI.openExternal(`http://localhost:${port}`);
    } else {
        window.open(`http://localhost:${port}`, '_blank');
    }
  };

  const handleAddProject = async (newProject: Project) => {
      await db.addProject(newProject);
      const p = await db.getProjects(currentEnvId);
      setProjects(Array.isArray(p) ? p : []);
      setCurrentRoute('dashboard');
      addToast('success', 'Projeto criado com sucesso.');
  };

  const handleUpdateProject = async (updatedProject: Project) => {
      await db.updateProject(updatedProject);
      const p = await db.getProjects(currentEnvId);
      setProjects(Array.isArray(p) ? p : []);
      addToast('success', 'Projeto atualizado.');
  };

  const handleDeleteProject = (id: string) => {
      setModalConfig({
          isOpen: true,
          title: 'Excluir Projeto',
          message: 'Tem certeza que deseja excluir este projeto? Esta ação não pode ser desfeita.',
          isDestructive: true,
          action: async () => {
              await db.deleteProject(id);
              setProjects(await db.getProjects(currentEnvId));
              addToast('success', 'Projeto excluído.');
          }
      });
  };
  
  const handleChangeBranch = async (id: string, branch: string) => {
       const p = projects.find(proj => proj.id === id);
       if (p) {
           const updated = { ...p, currentBranch: branch };
           await db.updateProject(updated);
           const projs = await db.getProjects(currentEnvId);
           setProjects(Array.isArray(projs) ? projs : []);
           
           if (window.electronAPI) {
               window.electronAPI.executeCommand(id, `git checkout ${branch}`, p.path);
           }
       }
       addToast('info', `Branch alterada para ${branch}`);
  }

  // --- Handlers: Boilerplates ---

  const handleAddBoilerplate = async (bp: Boilerplate) => {
      await db.addBoilerplate(bp);
      setBoilerplates(await db.getBoilerplates());
      addToast('success', 'Boilerplate adicionado.');
  };

  const handleUpdateBoilerplate = async (bp: Boilerplate) => {
      await db.updateBoilerplate(bp);
      setBoilerplates(await db.getBoilerplates());
      addToast('success', 'Boilerplate atualizado.');
  };

  const handleDeleteBoilerplate = (id: string) => {
      setModalConfig({
          isOpen: true,
          title: 'Excluir Boilerplate',
          message: 'Deseja remover este template da lista?',
          isDestructive: true,
          action: async () => {
              await db.deleteBoilerplate(id);
              setBoilerplates(await db.getBoilerplates());
              addToast('success', 'Boilerplate removido.');
          }
      });
  };

  // --- Handlers: Notes ---
  
  const handleAddNote = async (note: Note) => {
      await db.addNote(note);
      setNotes(await db.getNotes());
  };

  const handleUpdateNote = async (note: Note) => {
      await db.updateNote(note);
      setNotes(await db.getNotes());
  };

  const handleDeleteNote = async (id: string) => {
      await db.deleteNote(id);
      setNotes(await db.getNotes());
      addToast('success', 'Nota removida.');
  };


  // --- Wizard ---

  const handleWizardComplete = async (env: Environment, project: Project) => {
      await db.addEnvironment(env);
      await db.addProject(project);
      
      const newSettings = { ...settings, hasCompletedOnboarding: true };
      setSettings(newSettings);
      await db.saveSettings(newSettings);

      setEnvironments(await db.getEnvironments());
      setCurrentEnvId(env.id);
      setShowWizard(false);
      addToast('success', 'Ambiente configurado!');
  };

  // Render Logic
  if (!isAuthenticated && settings.securityEnabled) {
    return <Login user={settings} onLogin={() => setIsAuthenticated(true)} />;
  }

  return (
    <div className="flex h-screen w-screen bg-gray-50 dark:bg-dark-bg transition-colors duration-200">
      
      <ToastContainer toasts={toasts} onRemove={removeToast} />
      
      <ConfirmModal 
        isOpen={modalConfig.isOpen}
        title={modalConfig.title}
        message={modalConfig.message}
        isDestructive={modalConfig.isDestructive}
        onConfirm={() => {
            modalConfig.action();
            setModalConfig({ ...modalConfig, isOpen: false });
        }}
        onCancel={() => setModalConfig({ ...modalConfig, isOpen: false })}
      />

      <CustomCommandModal 
        project={activeCustomCommandProject}
        onClose={() => setActiveCustomCommandProject(null)}
      />

      <EnvironmentModal
        isOpen={showEnvModal}
        onClose={() => setShowEnvModal(false)}
        onSave={handleSaveEnvironment}
      />

      {showWizard && <OnboardingWizard onComplete={handleWizardComplete} />}

      <Sidebar 
        currentRoute={currentRoute} 
        onNavigate={setCurrentRoute} 
        user={settings}
        onLogout={handleLogoutRequest} 
        environments={environments}
        currentEnvironmentId={currentEnvId}
        onChangeEnvironment={handleEnvironmentChangeRequest}
        onAddEnvironment={handleAddEnvironmentClick}
        onDeleteEnvironment={handleDeleteEnvironment}
      />

      <main className="flex-1 flex flex-col h-full overflow-hidden relative">
        {/* Header */}
        <header className="px-8 py-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-800 dark:text-white flex items-center gap-3 animate-fade-up">
               {currentRoute === 'dashboard' && 'Dashboard'}
               {currentRoute === 'projects' && 'Gerenciar Projetos'}
               {currentRoute === 'notes' && 'Anotações'}
               {currentRoute === 'boilerplates' && 'Boilerplates'}
               {currentRoute === 'settings' && 'Configurações'}
               
               {currentRoute === 'dashboard' && (
                 <span className="px-3 py-1 bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 text-xs rounded-full font-medium">
                     {(Array.isArray(projects) ? projects.filter(p => p.status === 'running') : []).length} ativos
                 </span>
               )}
            </h1>
            <p className="text-gray-500 dark:text-gray-400 text-sm mt-1 animate-fade-up" style={{ animationDelay: '0.1s' }}>
                {currentRoute === 'dashboard' && 'Visão geral do ambiente de desenvolvimento'}
                {currentRoute === 'projects' && 'Adicione ou edite seus projetos locais'}
                {currentRoute === 'notes' && 'Gerencie seus documentos e anotações técnicas'}
                {currentRoute === 'boilerplates' && 'Gerencie seus templates iniciais (zips)'}
                {currentRoute === 'settings' && 'Preferências, Backup e Dados'}
            </p>
          </div>

          {currentRoute === 'dashboard' && (
             <div className="bg-white dark:bg-dark-card border border-gray-200 dark:border-gray-800 p-1 rounded-lg flex items-center">
                 <button 
                    onClick={() => setViewMode('list')}
                    className={`p-2 rounded ${viewMode === 'list' ? 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-white shadow-sm' : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'}`}
                 >
                     <List size={20} />
                 </button>
                 <button 
                    onClick={() => setViewMode('grid')}
                    className={`p-2 rounded ${viewMode === 'grid' ? 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-white shadow-sm' : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'}`}
                 >
                     <LayoutGrid size={20} />
                 </button>
             </div>
          )}
        </header>

        {/* Content Area - Wrapped for Animation */}
        <div key={currentRoute} className="flex-1 overflow-y-auto px-8 pb-32 animate-fade-up">
          {currentRoute === 'dashboard' && (
            <ProjectList 
              projects={projects}
              viewMode={viewMode}
              onStart={handleStartProject}
              onStop={handleStopProject}
              onRestart={handleRestartProject}
              onOpenTerminal={setActiveTerminalId}
              onOpenVSCode={handleOpenVSCode}
              onOpenBrowser={handleOpenBrowser}
              onChangeBranch={handleChangeBranch}
              onOpenCustomCommands={setActiveCustomCommandProject}
            />
          )}

          {currentRoute === 'projects' && (
            <ManageProjects 
                projects={projects}
                environments={environments}
                onAdd={handleAddProject}
                onUpdate={handleUpdateProject}
                onDelete={handleDeleteProject}
            />
          )}

          {currentRoute === 'notes' && (
            <NotesManager 
                notes={notes}
                onAdd={handleAddNote}
                onUpdate={handleUpdateNote}
                onDelete={handleDeleteNote}
            />
          )}

          {currentRoute === 'boilerplates' && (
            <BoilerplateManager 
                boilerplates={boilerplates}
                onAdd={handleAddBoilerplate}
                onUpdate={handleUpdateBoilerplate}
                onDelete={handleDeleteBoilerplate}
            />
          )}

          {currentRoute === 'settings' && (
            <Settings 
                settings={settings} 
                projects={projects} // Pass the already loaded projects
                onUpdate={handleUpdateSettings} 
                onImport={handleImportProjects}
            />
          )}
        </div>
      </main>

      {/* Terminal Overlay */}
      <TerminalDrawer 
        isOpen={!!activeTerminalId}
        onClose={() => setActiveTerminalId(null)}
        projectName={projects.find(p => p.id === activeTerminalId)?.name || ''}
        logs={projects.find(p => p.id === activeTerminalId)?.logs || []}
        onClear={() => {
            if(activeTerminalId) {
                setProjects(projects.map(p => p.id === activeTerminalId ? {...p, logs: []} : p));
            }
        }}
      />
    </div>
  );
};

export default App;
