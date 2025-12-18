import React, { useState } from 'react';
import { LayoutDashboard, FolderOpen, Settings, LogOut, Code2, ChevronLeft, ChevronRight, ChevronsUpDown, Plus, Package, Trash2, StickyNote } from 'lucide-react';
import { AppRoute, UserSettings, Environment } from '../../types';

interface SidebarProps {
  currentRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
  user: UserSettings;
  onLogout: () => void;
  environments: Environment[];
  currentEnvironmentId: string;
  onChangeEnvironment: (id: string) => void;
  onAddEnvironment: () => void;
  onDeleteEnvironment: (id: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ 
  currentRoute, 
  onNavigate, 
  user, 
  onLogout,
  environments = [],
  currentEnvironmentId,
  onChangeEnvironment,
  onAddEnvironment,
  onDeleteEnvironment
}) => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isEnvMenuOpen, setIsEnvMenuOpen] = useState(false);

  const safeEnvironments = Array.isArray(environments) ? environments : [];

  // Fallback seguro se environments estiver vazio ou currentEnv não for encontrado
  const currentEnv = safeEnvironments.find(e => e.id === currentEnvironmentId) || safeEnvironments[0];
  const envName = currentEnv?.name || 'Geral';
  const envInitial = envName.charAt(0).toUpperCase();

  const NavItem = ({ route, icon: Icon, label }: { route: AppRoute; icon: any; label: string }) => {
    const isActive = currentRoute === route;
    return (
      <button
        onClick={() => onNavigate(route)}
        className={`w-full flex items-center gap-3 px-3 py-2 rounded-md transition-all duration-200 group relative ${
          isActive
            ? 'bg-gray-100 dark:bg-white/10 text-gray-900 dark:text-white'
            : 'text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-white/5'
        }`}
        title={isCollapsed ? label : undefined}
      >
        <Icon size={20} strokeWidth={2} className="flex-shrink-0" />
        {!isCollapsed && <span className="font-medium text-sm truncate">{label}</span>}
      </button>
    );
  };

  return (
    <div 
      className={`relative h-full bg-white dark:bg-dark-sidebar border-r border-gray-200 dark:border-gray-800 flex flex-col flex-shrink-0 transition-all duration-300 z-20 ${
        isCollapsed ? 'w-16' : 'w-64'
      }`}
    >
      {/* Environment Switcher (Top) */}
      <div className="p-3 border-b border-gray-200 dark:border-gray-800 relative">
        <button 
          onClick={() => !isCollapsed && setIsEnvMenuOpen(!isEnvMenuOpen)}
          className={`w-full flex items-center gap-2 p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-white/5 transition-colors ${isCollapsed ? 'justify-center' : 'justify-between'}`}
        >
          <div className="flex items-center gap-3 overflow-hidden">
             <div className="w-6 h-6 rounded bg-gradient-to-tr from-primary-500 to-purple-600 flex items-center justify-center text-[10px] font-bold text-white flex-shrink-0">
               {envInitial}
             </div>
             {!isCollapsed && (
               <div className="text-left overflow-hidden">
                 <p className="text-sm font-semibold text-gray-800 dark:text-gray-200 truncate leading-tight">{envName}</p>
                 <p className="text-[10px] text-gray-500 truncate">Ambiente</p>
               </div>
             )}
          </div>
          {!isCollapsed && <ChevronsUpDown size={14} className="text-gray-400" />}
        </button>
        
        {/* Environment Dropdown */}
        {isEnvMenuOpen && !isCollapsed && (
            <>
            <div className="fixed inset-0 z-10" onClick={() => setIsEnvMenuOpen(false)}></div>
            <div className="absolute top-full left-3 right-3 mt-1 bg-white dark:bg-[#1a1a1a] border border-gray-200 dark:border-gray-700 rounded-lg shadow-xl z-20 py-1 overflow-hidden animate-in fade-in zoom-in-95 duration-100">
                <div className="px-3 py-2 text-xs font-semibold text-gray-400 uppercase tracking-wider">Ambientes</div>
                {safeEnvironments.map(env => (
                    <div key={env.id} className="group flex items-center pr-2 hover:bg-gray-50 dark:hover:bg-white/5">
                        <button
                            onClick={() => {
                                onChangeEnvironment(env.id);
                                setIsEnvMenuOpen(false);
                            }}
                            className={`flex-1 text-left px-3 py-2 text-sm flex items-center gap-2 ${
                                env.id === currentEnvironmentId ? 'text-primary-600 dark:text-primary-400' : 'text-gray-700 dark:text-gray-300'
                            }`}
                        >
                            {env.id === currentEnvironmentId && <div className="w-1.5 h-1.5 rounded-full bg-primary-500" />}
                            {env.name}
                        </button>
                        {safeEnvironments.length > 1 && (
                            <button 
                                onClick={(e) => {
                                    e.stopPropagation();
                                    onDeleteEnvironment(env.id);
                                }}
                                className="p-1 text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                                title="Excluir ambiente"
                            >
                                <Trash2 size={14} />
                            </button>
                        )}
                    </div>
                ))}
                <div className="h-px bg-gray-200 dark:bg-gray-700 my-1"></div>
                <button 
                    onClick={() => {
                        onAddEnvironment();
                        setIsEnvMenuOpen(false);
                    }}
                    className="w-full text-left px-3 py-2 text-sm text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-white hover:bg-gray-50 dark:hover:bg-white/5 flex items-center gap-2"
                >
                    <Plus size={14} /> Novo Ambiente
                </button>
            </div>
            </>
        )}
      </div>

      {/* Navigation */}
      <div className="flex-1 px-3 py-4 space-y-1">
        <NavItem route="dashboard" icon={LayoutDashboard} label="Dashboard" />
        <NavItem route="projects" icon={FolderOpen} label="Projetos" />
        <NavItem route="notes" icon={StickyNote} label="Anotações" />
        <NavItem route="boilerplates" icon={Package} label="Boilerplates" />
        <NavItem route="settings" icon={Settings} label="Configurações" />
      </div>

      {/* Bottom Actions */}
      <div className="p-3 border-t border-gray-200 dark:border-gray-800 space-y-1">
         {user.securityEnabled && (
            <button
            onClick={onLogout}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-red-500 hover:bg-red-50 dark:hover:bg-red-900/10 transition-colors ${isCollapsed ? 'justify-center' : ''}`}
            title="Sair"
            >
            <LogOut size={20} />
            {!isCollapsed && <span className="font-medium text-sm">Sair</span>}
            </button>
        )}

         {/* User Profile Mini */}
         <div className={`flex items-center gap-3 p-2 rounded-lg ${isCollapsed ? 'justify-center' : ''}`}>
            <img src={user.avatarUrl} className="w-6 h-6 rounded-full border border-gray-200 dark:border-gray-700" alt="User" />
            {!isCollapsed && <span className="text-xs font-medium text-gray-700 dark:text-gray-300 truncate">{user.username}</span>}
         </div>

         <button 
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="w-full flex items-center justify-center p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-white/5 rounded-md transition-colors"
         >
           {isCollapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
         </button>
      </div>
    </div>
  );
};
