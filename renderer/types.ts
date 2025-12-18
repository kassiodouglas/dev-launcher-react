
export type ProjectStatus = 'stopped' | 'running' | 'starting';

export interface ElectronAPI {
  // Projects
  getProjects: (envId?: string) => Promise<Project[]>;
  addProject: (project: Project) => Promise<void>;
  updateProject: (project: Project) => Promise<void>;
  deleteProject: (id: string) => Promise<void>;

  // Environments
  getEnvironments: () => Promise<Environment[]>;
  addEnvironment: (env: Environment) => Promise<void>;
  deleteEnvironment: (id: string) => Promise<void>;

  // Settings
  getSettings: () => Promise<UserSettings>;
  saveSettings: (settings: UserSettings) => Promise<void>;

  // Boilerplates
  getBoilerplates: () => Promise<Boilerplate[]>;
  addBoilerplate: (bp: Boilerplate) => Promise<void>;
  updateBoilerplate: (bp: Boilerplate) => Promise<void>;
  deleteBoilerplate: (id: string) => Promise<void>;

  // Notes
  getNotes: () => Promise<Note[]>;
  addNote: (note: Note) => Promise<void>;
  updateNote: (note: Note) => Promise<void>;
  deleteNote: (id: string) => Promise<void>;

  // System
  selectDirectory: () => Promise<string | null>;
  openVSCode: (path: string) => Promise<void>;
  openExternal: (url: string) => Promise<void>;

  // Commands
  startProject: (id: string, command: string, cwd: string) => Promise<void>;
  stopProject: (id: string) => Promise<void>;
  executeCommand: (id: string, command: string, cwd: string) => Promise<void>;

  // Listeners
  onProjectLog: (callback: (projectId: string, log: string) => void) => void;
  onProjectStatusChange: (callback: (projectId: string, status: ProjectStatus) => void) => void;
}

declare global {
  interface Window {
    electronAPI: ElectronAPI;
  }
}

export interface Command {
  id: string;
  label: string;
  script: string;
}

export interface GitConfig {
  shouldInit: boolean;
  username?: string;
  email?: string;
  repoUrl?: string;
  mainBranch?: string;
}

export interface Environment {
  id: string;
  name: string;
  description?: string;
}

export interface Boilerplate {
  id: string;
  name: string;
  description: string;
  type: 'angular' | 'laravel' | 'java' | 'python' | 'react' | 'node' | 'other';
  path: string;
  installCommand: string;
}

export interface Project {
  id: string;
  environmentIds: string[]; // Alterado de environmentId para array
  name: string;
  type: 'angular' | 'laravel' | 'java' | 'python' | 'react' | 'node' | 'other';
  path: string;
  port: number;
  initCommand: string;
  customCommands: Command[];
  status: ProjectStatus;
  currentBranch: string;
  branches: string[];
  logs: string[];
  gitConfig?: GitConfig;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export interface UserSettings {
  username: string;
  role: string;
  avatarUrl: string;
  theme: 'light' | 'dark';
  securityEnabled: boolean;
  password?: string;
  recoveryEmail?: string;
  hasCompletedOnboarding: boolean;
}

export type ViewMode = 'list' | 'grid';
export type AppRoute = 'dashboard' | 'projects' | 'boilerplates' | 'settings' | 'notes';

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}
