import { Injectable } from '@angular/core';
import { Project, Environment, UserSettings, Boilerplate, Note, ProjectStatus } from '../../types';
import { INITIAL_SETTINGS } from '../../constants';

@Injectable({
  providedIn: 'root'
})
export class ElectronService {

  private get isElectron(): boolean {
    return typeof window !== 'undefined' && window.electronAPI !== undefined;
  }

  // --- Settings ---
  async getSettings(): Promise<UserSettings> {
    if (!this.isElectron) return { ...INITIAL_SETTINGS, hasCompletedOnboarding: false };
    try {
        const settings = await window.electronAPI.getSettings();
        return settings || { ...INITIAL_SETTINGS, hasCompletedOnboarding: false };
    } catch (e) {
        console.error("DB Error:", e);
        return { ...INITIAL_SETTINGS, hasCompletedOnboarding: false };
    }
  }

  async saveSettings(settings: UserSettings): Promise<void> {
    if (!this.isElectron) return;
    await window.electronAPI.saveSettings(settings);
  }

  // --- Environments ---
  async getEnvironments(): Promise<Environment[]> {
    if (!this.isElectron) return [];
    try {
        const envs = await window.electronAPI.getEnvironments();
        return Array.isArray(envs) ? envs : [];
    } catch (e) {
        console.error("DB Error:", e);
        return [];
    }
  }

  async addEnvironment(env: Environment): Promise<void> {
    if (!this.isElectron) return;
    await window.electronAPI.addEnvironment(env);
  }

  async deleteEnvironment(id: string): Promise<void> {
      if (!this.isElectron) return;
      await window.electronAPI.deleteEnvironment(id);
  }

  // --- Projects ---
  async getProjects(environmentId?: string): Promise<Project[]> {
    if (!this.isElectron) return [];
    try {
        const projects = await window.electronAPI.getProjects(environmentId);
        return Array.isArray(projects) ? projects : [];
    } catch (e) {
        console.error("DB Error:", e);
        return [];
    }
  }

  async addProject(project: Project): Promise<void> {
    if (!this.isElectron) return;
    if(!project.environmentIds) project.environmentIds = [];
    if(!project.customCommands) project.customCommands = [];
    await window.electronAPI.addProject(project);
  }

  async updateProject(project: Project): Promise<void> {
    if (!this.isElectron) return;
    await window.electronAPI.updateProject(project);
  }

  async deleteProject(id: string): Promise<void> {
    if (!this.isElectron) return;
    await window.electronAPI.deleteProject(id);
  }

  // --- Boilerplates ---
  async getBoilerplates(): Promise<Boilerplate[]> {
    if (!this.isElectron) return [];
    try {
        const bps = await window.electronAPI.getBoilerplates();
        return Array.isArray(bps) ? bps : [];
    } catch (e) {
        return [];
    }
  }

  async addBoilerplate(bp: Boilerplate): Promise<void> {
    if (!this.isElectron) return;
    await window.electronAPI.addBoilerplate(bp);
  }

  async updateBoilerplate(bp: Boilerplate): Promise<void> {
    if (!this.isElectron) return;
    await window.electronAPI.updateBoilerplate(bp);
  }

  async deleteBoilerplate(id: string): Promise<void> {
    if (!this.isElectron) return;
    await window.electronAPI.deleteBoilerplate(id);
  }

  // --- Notes ---
  async getNotes(): Promise<Note[]> {
    if (!this.isElectron) return [];
    try {
        const notes = await window.electronAPI.getNotes();
        if (!Array.isArray(notes)) return [];
        return notes.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
    } catch (e) {
        return [];
    }
  }

  async addNote(note: Note): Promise<void> {
    if (!this.isElectron) return;
    await window.electronAPI.addNote(note);
  }

  async updateNote(note: Note): Promise<void> {
    if (!this.isElectron) return;
    await window.electronAPI.updateNote(note);
  }

  async deleteNote(id: string): Promise<void> {
    if (!this.isElectron) return;
    await window.electronAPI.deleteNote(id);
  }

  // --- System Integration ---
  async startProject(id: string, command: string, path: string): Promise<void> {
      if (!this.isElectron) {
          console.warn('startProject not available in browser');
          return;
      }
      await window.electronAPI.startProject(id, command, path);
  }

  async stopProject(id: string): Promise<void> {
      if (!this.isElectron) return;
      await window.electronAPI.stopProject(id);
  }

  async openVSCode(path: string): Promise<void> {
      if (!this.isElectron) return;
      await window.electronAPI.openVSCode(path);
  }

  openExternal(url: string): void {
      if (this.isElectron) {
          window.electronAPI.openExternal(url);
      } else {
          window.open(url, '_blank');
      }
  }

  executeCommand(id: string, command: string, cwd: string): void {
      if (this.isElectron) {
          window.electronAPI.executeCommand(id, command, cwd);
      }
  }

  // --- Listeners ---
  onProjectLog(callback: (projectId: string, log: string) => void): void {
      if (this.isElectron) {
          window.electronAPI.onProjectLog(callback);
      }
  }

  onProjectStatusChange(callback: (projectId: string, status: ProjectStatus) => void): void {
      if (this.isElectron) {
          window.electronAPI.onProjectStatusChange(callback);
      }
  }
}
