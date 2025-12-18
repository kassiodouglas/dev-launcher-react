const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  // Projects
  getProjects: (envId) => ipcRenderer.invoke('db:get-projects', envId),
  addProject: (project) => ipcRenderer.invoke('db:add-project', project),
  updateProject: (project) => ipcRenderer.invoke('db:update-project', project),
  deleteProject: (id) => ipcRenderer.invoke('db:delete-project', id),

  // Environments
  getEnvironments: () => ipcRenderer.invoke('db:get-environments'),
  addEnvironment: (env) => ipcRenderer.invoke('db:add-environment', env),
  deleteEnvironment: (id) => ipcRenderer.invoke('db:delete-environment', id),

  // Settings
  getSettings: () => ipcRenderer.invoke('db:get-settings'),
  saveSettings: (settings) => ipcRenderer.invoke('db:save-settings', settings),

  // Boilerplates
  getBoilerplates: () => ipcRenderer.invoke('db:get-boilerplates'),
  addBoilerplate: (bp) => ipcRenderer.invoke('db:add-boilerplate', bp),
  updateBoilerplate: (bp) => ipcRenderer.invoke('db:update-boilerplate', bp),
  deleteBoilerplate: (id) => ipcRenderer.invoke('db:delete-boilerplate', id),

  // Notes
  getNotes: () => ipcRenderer.invoke('db:get-notes'),
  addNote: (note) => ipcRenderer.invoke('db:add-note', note),
  updateNote: (note) => ipcRenderer.invoke('db:update-note', note),
  deleteNote: (id) => ipcRenderer.invoke('db:delete-note', id),

  // System
  selectDirectory: () => ipcRenderer.invoke('dialog:select-directory'),
  openVSCode: (path) => ipcRenderer.invoke('system:open-vscode', path),
  openExternal: (url) => ipcRenderer.invoke('system:open-external', url),

  // Commands
  startProject: (id, command, cwd) => ipcRenderer.invoke('project:start', id, command, cwd),
  stopProject: (id) => ipcRenderer.invoke('project:stop', id),
  executeCommand: (id, command, cwd) => ipcRenderer.invoke('project:execute-command', id, command, cwd),

  // Listeners
  onProjectLog: (callback) => ipcRenderer.on('project:log', (event, id, log) => callback(id, log)),
  onProjectStatusChange: (callback) => ipcRenderer.on('project:status', (event, id, status) => callback(id, status)),
});
