import React, { useState } from 'react';
import { Environment, Project, GitConfig } from '../../types';
import { ArrowRight, Check, Rocket, Server, Code, GitBranch } from 'lucide-react';

interface OnboardingWizardProps {
  onComplete: (env: Environment, project: Project) => void;
}

type Step = 'welcome' | 'environment' | 'project' | 'git' | 'finish';

export const OnboardingWizard: React.FC<OnboardingWizardProps> = ({ onComplete }) => {
  const [step, setStep] = useState<Step>('welcome');
  
  // State for form
  const [envName, setEnvName] = useState('Geral');
  const [projectName, setProjectName] = useState('');
  const [projectPath, setProjectPath] = useState('');
  const [initCommand, setInitCommand] = useState('');
  const [port, setPort] = useState('3000');
  const [useGit, setUseGit] = useState(false);
  const [gitConfig, setGitConfig] = useState<GitConfig>({ shouldInit: true });

  const handleFinish = () => {
    const newEnv: Environment = {
        id: crypto.randomUUID(),
        name: envName || 'Geral',
        description: 'Ambiente criado via Wizard'
    };

    const newProject: Project = {
        id: crypto.randomUUID(),
        environmentIds: [newEnv.id],
        name: projectName,
        type: 'other', // Default generic type
        path: projectPath,
        port: parseInt(port) || 3000,
        initCommand: initCommand,
        customCommands: [],
        status: 'stopped',
        currentBranch: gitConfig.mainBranch || 'main',
        branches: [gitConfig.mainBranch || 'main'],
        logs: [],
        gitConfig: useGit ? { ...gitConfig, shouldInit: true } : undefined
    };

    onComplete(newEnv, newProject);
  };

  const StepIndicator: React.FC<{ current: Step; id: Step }> = ({ current, id }) => {
      const steps: Step[] = ['welcome', 'environment', 'project', 'git', 'finish'];
      const currentIndex = steps.indexOf(current);
      const idIndex = steps.indexOf(id);
      
      let statusClass = 'bg-gray-200 text-gray-500 dark:bg-gray-800 dark:text-gray-500';
      if (idIndex < currentIndex) statusClass = 'bg-green-500 text-white';
      if (idIndex === currentIndex) statusClass = 'bg-primary-600 text-white ring-4 ring-primary-100 dark:ring-primary-900/30';

      return (
          <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300 ${statusClass}`}>
              {idIndex + 1}
          </div>
      );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/50 backdrop-blur-sm p-4">
      <div className="bg-white dark:bg-dark-card w-full max-w-2xl rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-800 overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="bg-gray-50 dark:bg-[#111] px-8 py-6 border-b border-gray-200 dark:border-gray-800 flex justify-between items-center">
            <div>
                <h2 className="text-xl font-bold text-gray-800 dark:text-white">Bem-vindo ao DevLauncher</h2>
                <p className="text-sm text-gray-500 dark:text-gray-400">Vamos configurar seu primeiro ambiente.</p>
            </div>
            <div className="flex gap-2">
               {(['environment', 'project', 'git'] as Step[]).map(s => <StepIndicator key={s} current={step} id={s} />)}
            </div>
        </div>

        {/* Content */}
        <div className="p-8 overflow-y-auto flex-1">
            {step === 'welcome' && (
                <div className="text-center space-y-6 py-8">
                    <div className="w-20 h-20 bg-primary-100 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Rocket size={40} />
                    </div>
                    <h3 className="text-2xl font-bold text-gray-900 dark:text-white">Tudo pronto para decolar?</h3>
                    <p className="text-gray-600 dark:text-gray-300 max-w-md mx-auto">
                        O DevLauncher organiza seus projetos em "Ambientes". Vamos criar um ambiente e configurar seu primeiro projeto agora.
                    </p>
                    <button onClick={() => setStep('environment')} className="px-8 py-3 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-500 transition-colors inline-flex items-center gap-2">
                        Começar Configuração <ArrowRight size={18} />
                    </button>
                </div>
            )}

            {step === 'environment' && (
                <div className="space-y-6">
                    <h3 className="text-lg font-semibold text-gray-800 dark:text-white flex items-center gap-2">
                        <Server size={20} className="text-primary-500" /> Nome do Ambiente
                    </h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                        Ambientes agrupam projetos relacionados (ex: "Trabalho", "Freelance", "Estudos").
                    </p>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Nome do Ambiente</label>
                        <input 
                            type="text" 
                            className="w-full px-4 py-3 rounded-lg bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 outline-none"
                            placeholder="Ex: Geral"
                            value={envName}
                            onChange={(e) => setEnvName(e.target.value)}
                        />
                    </div>
                    <div className="flex justify-end pt-4">
                        <button onClick={() => setStep('project')} className="px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-500 transition-colors">
                            Próximo
                        </button>
                    </div>
                </div>
            )}

            {step === 'project' && (
                 <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-gray-800 dark:text-white flex items-center gap-2">
                        <Code size={20} className="text-blue-500" /> Detalhes do Primeiro Projeto
                    </h3>
                    
                    <div className="grid grid-cols-2 gap-4">
                        <div className="col-span-2">
                            <label className="block text-xs font-medium uppercase text-gray-500 mb-1">Nome do Projeto</label>
                            <input 
                                type="text" 
                                className="w-full px-4 py-2 rounded-lg bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-primary-500"
                                value={projectName}
                                onChange={(e) => setProjectName(e.target.value)}
                                placeholder="Minha API"
                            />
                        </div>
                        <div className="col-span-2">
                             <label className="block text-xs font-medium uppercase text-gray-500 mb-1">Caminho Local (Full Path)</label>
                             <input 
                                 type="text" 
                                 className="w-full px-4 py-2 rounded-lg bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-primary-500 font-mono text-sm"
                                 value={projectPath}
                                 onChange={(e) => setProjectPath(e.target.value)}
                                 placeholder="C:\Projects\my-api"
                             />
                        </div>
                        <div>
                             <label className="block text-xs font-medium uppercase text-gray-500 mb-1">Comando Init (Opcional)</label>
                             <input 
                                 type="text" 
                                 className="w-full px-4 py-2 rounded-lg bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-primary-500 font-mono text-sm"
                                 value={initCommand}
                                 onChange={(e) => setInitCommand(e.target.value)}
                                 placeholder="npm start"
                             />
                        </div>
                        <div>
                             <label className="block text-xs font-medium uppercase text-gray-500 mb-1">Porta (Opcional)</label>
                             <input 
                                 type="number" 
                                 className="w-full px-4 py-2 rounded-lg bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-primary-500 font-mono text-sm"
                                 value={port}
                                 onChange={(e) => setPort(e.target.value)}
                             />
                        </div>
                    </div>

                    <div className="flex justify-between pt-6">
                        <button onClick={() => setStep('environment')} className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300">Voltar</button>
                        <button 
                            disabled={!projectName || !projectPath}
                            onClick={() => setStep('git')} 
                            className="px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            Próximo
                        </button>
                    </div>
                 </div>
            )}

            {step === 'git' && (
                <div className="space-y-6">
                     <h3 className="text-lg font-semibold text-gray-800 dark:text-white flex items-center gap-2">
                        <GitBranch size={20} className="text-orange-500" /> Configuração Git (Opcional)
                    </h3>
                    
                    <label className="flex items-center gap-3 p-4 border border-gray-200 dark:border-gray-700 rounded-lg cursor-pointer bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 transition-colors">
                        <input 
                            type="checkbox" 
                            className="w-5 h-5 text-primary-600 rounded focus:ring-primary-500"
                            checked={useGit}
                            onChange={(e) => setUseGit(e.target.checked)}
                        />
                        <div>
                            <span className="block font-medium text-gray-900 dark:text-white">Inicializar Repositório Git</span>
                            <span className="block text-xs text-gray-500">Se marcado, tentaremos rodar 'git init' neste diretório.</span>
                        </div>
                    </label>

                    {useGit && (
                         <div className="space-y-3 pl-4 border-l-2 border-gray-200 dark:border-gray-700 animate-in slide-in-from-left-2">
                             <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs text-gray-500 mb-1">Branch Principal</label>
                                    <input 
                                        type="text" 
                                        className="w-full px-3 py-2 rounded bg-white dark:bg-[#111] border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white text-sm"
                                        placeholder="main"
                                        value={gitConfig.mainBranch || 'main'}
                                        onChange={e => setGitConfig({...gitConfig, mainBranch: e.target.value})}
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs text-gray-500 mb-1">Repo URL (Remote)</label>
                                    <input 
                                        type="text" 
                                        className="w-full px-3 py-2 rounded bg-white dark:bg-[#111] border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white text-sm"
                                        placeholder="https://github.com/..."
                                        value={gitConfig.repoUrl || ''}
                                        onChange={e => setGitConfig({...gitConfig, repoUrl: e.target.value})}
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs text-gray-500 mb-1">User Name</label>
                                    <input 
                                        type="text" 
                                        className="w-full px-3 py-2 rounded bg-white dark:bg-[#111] border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white text-sm"
                                        placeholder="Seu Nome"
                                        value={gitConfig.username || ''}
                                        onChange={e => setGitConfig({...gitConfig, username: e.target.value})}
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs text-gray-500 mb-1">User Email</label>
                                    <input 
                                        type="email" 
                                        className="w-full px-3 py-2 rounded bg-white dark:bg-[#111] border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white text-sm"
                                        placeholder="email@exemplo.com"
                                        value={gitConfig.email || ''}
                                        onChange={e => setGitConfig({...gitConfig, email: e.target.value})}
                                    />
                                </div>
                             </div>
                         </div>
                    )}

                    <div className="flex justify-between pt-6">
                        <button onClick={() => setStep('project')} className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300">Voltar</button>
                        <button onClick={handleFinish} className="px-8 py-2 bg-green-600 text-white rounded-lg hover:bg-green-500 transition-colors shadow-lg shadow-green-600/20 font-bold flex items-center gap-2">
                           <Check size={18} /> Finalizar
                        </button>
                    </div>
                </div>
            )}
        </div>
      </div>
    </div>
  );
};
