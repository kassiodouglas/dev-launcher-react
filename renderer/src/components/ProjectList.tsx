import React from 'react';
import { Project, ProjectStatus, ViewMode } from '../../types';
import { Play, Square, Terminal, Globe, Code, RefreshCw, MoreVertical, GitBranch, Command } from 'lucide-react';

interface ProjectActions {
  viewMode: ViewMode;
  onStart: (id: string) => void;
  onStop: (id: string) => void;
  onRestart: (id: string) => void;
  onOpenTerminal: (id: string) => void;
  onOpenVSCode: (path: string) => void;
  onOpenBrowser: (port: number) => void;
  onChangeBranch: (id: string, branch: string) => void;
  onOpenCustomCommands: (project: Project) => void;
}

interface ProjectListProps extends ProjectActions {
  projects: Project[];
}

interface ProjectCardProps extends ProjectActions {
  project: Project;
}

const ProjectCard: React.FC<ProjectCardProps> = ({ 
  project,
  viewMode,
  onStart,
  onStop,
  onRestart,
  onOpenTerminal,
  onOpenVSCode,
  onOpenBrowser,
  onChangeBranch,
  onOpenCustomCommands
}) => {
  const isRunning = project.status === 'running';

  const StatusIndicator = () => (
    <div className={`absolute left-0 top-1/2 -translate-y-1/2 w-1.5 h-12 rounded-r-md ${
      isRunning ? 'bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.5)]' : 'bg-gray-300 dark:bg-gray-700'
    }`} />
  );

  const Badge = () => (
       <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${
          isRunning 
          ? 'bg-green-500/10 border-green-500/30 text-green-500' 
          : 'bg-gray-200 dark:bg-gray-800 border-gray-300 dark:border-gray-700 text-gray-500 dark:text-gray-400'
       }`}>
          {isRunning ? 'RUNNING' : 'OFFLINE'}
       </span>
  );

  if (viewMode === 'list') {
    return (
      <div className="group relative bg-white dark:bg-dark-card border border-gray-200 dark:border-gray-800 rounded-xl p-4 flex items-center justify-between shadow-sm hover:shadow-md transition-all">
        <StatusIndicator />
        
        <div className="flex-1 ml-6">
          <div className="flex items-center gap-3 mb-1">
             <h3 className="text-lg font-bold text-gray-800 dark:text-white tracking-tight">{project.name}</h3>
             <Badge />
          </div>
          <p className="text-xs text-gray-500 dark:text-gray-400 font-mono truncate max-w-md opacity-70 group-hover:opacity-100 transition-opacity">
            {project.path}
          </p>
        </div>

         {/* Branch Selector */}
         <div className="hidden xl:flex items-center gap-2 mr-6 bg-gray-50 dark:bg-black/20 px-3 py-1.5 rounded-lg border border-gray-200 dark:border-gray-700/50">
           <GitBranch size={14} className="text-purple-500" />
           <select 
              value={project.currentBranch}
              onChange={(e) => onChangeBranch(project.id, e.target.value)}
              className="bg-transparent text-sm text-gray-600 dark:text-gray-300 border-none focus:ring-0 cursor-pointer outline-none"
           >
              {project.branches.map(b => <option key={b} value={b}>{b}</option>)}
           </select>
         </div>

        <div className="flex items-center gap-2">
           {/* Action Buttons */}
          {isRunning ? (
               <>
                  <button onClick={() => onOpenTerminal(project.id)} className="p-2 text-gray-500 hover:text-white hover:bg-gray-600 rounded-lg transition-colors" title="Logs">
                      <Terminal size={18} />
                  </button>
                  <button onClick={() => onRestart(project.id)} className="p-2 text-yellow-500 hover:bg-yellow-500/10 rounded-lg transition-colors" title="Restart">
                      <RefreshCw size={18} />
                  </button>
                  <button onClick={() => onStop(project.id)} className="p-2 text-red-500 hover:bg-red-500/10 rounded-lg transition-colors" title="Stop">
                      <Square size={18} fill="currentColor" className="scale-75" />
                  </button>
               </>
          ) : (
              <button 
              onClick={() => onStart(project.id)}
              className="flex items-center gap-2 px-4 py-2 bg-primary-600 hover:bg-primary-500 text-white rounded-lg shadow-lg shadow-primary-600/20 active:scale-95 transition-all"
              >
                  <Play size={16} fill="currentColor" />
                  <span className="text-sm font-semibold">Iniciar</span>
              </button>
          )}

          <div className="w-px h-8 bg-gray-200 dark:bg-gray-700 mx-2"></div>
          
          <button onClick={() => onOpenCustomCommands(project)} className="p-2 text-purple-500 hover:bg-purple-500/10 rounded-lg transition-colors" title="Comandos Avulsos">
              <Command size={18} />
          </button>
          <button onClick={() => onOpenVSCode(project.path)} className="p-2 text-blue-500 hover:bg-blue-500/10 rounded-lg transition-colors" title="Open VS Code">
              <Code size={18} />
          </button>
          <button onClick={() => onOpenBrowser(project.port)} className="p-2 text-emerald-500 hover:bg-emerald-500/10 rounded-lg transition-colors" title="Open Browser">
              <Globe size={18} />
          </button>
        </div>
      </div>
    );
  }

  // Grid View
  return (
    <div className="bg-white dark:bg-dark-card border border-gray-200 dark:border-gray-800 rounded-xl p-6 shadow-sm hover:shadow-lg transition-all flex flex-col justify-between h-[300px]">
      
      <div>
          <div className="flex justify-between items-start mb-4">
              <div className={`p-3 rounded-lg ${isRunning ? 'bg-green-100 dark:bg-green-900/30' : 'bg-gray-100 dark:bg-gray-800'}`}>
                  {/* Icon placeholder based on type usually, simplified here */}
                  <div className="w-6 h-6 rounded bg-gradient-to-br from-orange-400 to-red-500" />
              </div>
              <div className="flex flex-col items-end gap-1">
                 <Badge />
                 <button onClick={() => onOpenCustomCommands(project)} className="text-[10px] text-purple-500 hover:underline flex items-center gap-1">
                    <Command size={10} /> Comandos
                 </button>
              </div>
          </div>

          <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-2">{project.name}</h3>
          <div className="bg-gray-50 dark:bg-[#111] p-2 rounded text-xs text-gray-500 font-mono truncate border border-gray-100 dark:border-gray-700 mb-4">
              {project.path}
          </div>
          
           <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 mb-4">
              <GitBranch size={14} />
              <span>{project.currentBranch}</span>
           </div>
      </div>

      <div className="space-y-3">
           <div className="grid grid-cols-2 gap-2">
              {isRunning ? (
                   <>
                      <button onClick={() => onRestart(project.id)} className="px-3 py-2 text-sm font-medium text-yellow-600 bg-yellow-50 dark:bg-yellow-900/10 dark:text-yellow-400 rounded-lg hover:bg-yellow-100 transition-colors">
                          Reiniciar
                      </button>
                      <button onClick={() => onStop(project.id)} className="px-3 py-2 text-sm font-medium text-red-600 bg-red-50 dark:bg-red-900/10 dark:text-red-400 rounded-lg hover:bg-red-100 transition-colors flex items-center justify-center gap-2">
                          <Square size={14} fill="currentColor"/> Parar
                      </button>
                   </>
              ) : (
                  <button onClick={() => onStart(project.id)} className="col-span-2 w-full py-2 bg-primary-600 hover:bg-primary-500 text-white rounded-lg font-medium shadow-lg shadow-primary-600/20 transition-all flex justify-center items-center gap-2">
                      <Play size={16} fill="currentColor" /> Iniciar
                  </button>
              )}
           </div>
           
           <div className="flex gap-2">
              <button onClick={() => onOpenTerminal(project.id)} className="flex-1 py-2 text-xs flex items-center justify-center gap-2 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 rounded text-gray-600 dark:text-gray-300 transition-colors">
                  <Terminal size={14} /> Logs
              </button>
              <button onClick={() => onOpenVSCode(project.path)} className="flex-1 py-2 text-xs flex items-center justify-center gap-2 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 rounded text-gray-600 dark:text-gray-300 transition-colors">
                  <Code size={14} /> Code
              </button>
              <button onClick={() => onOpenBrowser(project.port)} className="flex-1 py-2 text-xs flex items-center justify-center gap-2 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 rounded text-gray-600 dark:text-gray-300 transition-colors">
                  <Globe size={14} /> Abrir
              </button>
           </div>
      </div>
    </div>
  );
};

export const ProjectList: React.FC<ProjectListProps> = ({ projects, ...rest }) => {
  return (
    <div className={`w-full ${rest.viewMode === 'list' ? 'space-y-4' : 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-6'}`}>
      {projects.map(project => (
        <ProjectCard key={project.id} project={project} {...rest} />
      ))}
    </div>
  );
};
