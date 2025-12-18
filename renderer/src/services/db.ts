import { Project, Environment, UserSettings, Boilerplate, Note } from '../../types';
import { INITIAL_SETTINGS } from '../../constants';

// Check if Electron API is available
const isElectron = () => typeof window !== 'undefined' && window.electronAPI !== undefined;

class StorageService {
  // --- Settings ---
  async getSettings(): Promise<UserSettings> {
    if (!isElectron()) return { ...INITIAL_SETTINGS, hasCompletedOnboarding: false };
    try {
        const settings = await window.electronAPI.getSettings();
        return settings || { ...INITIAL_SETTINGS, hasCompletedOnboarding: false };
    } catch (e) {
        console.error("DB Error:", e);
        return { ...INITIAL_SETTINGS, hasCompletedOnboarding: false };
    }
  }

  async saveSettings(settings: UserSettings): Promise<void> {
    if (!isElectron()) return;
    await window.electronAPI.saveSettings(settings);
  }

  // --- Environments ---
  async getEnvironments(): Promise<Environment[]> {
    if (!isElectron()) return [];
    try {
        const envs = await window.electronAPI.getEnvironments();
        return Array.isArray(envs) ? envs : [];
    } catch (e) {
        console.error("DB Error:", e);
        return [];
    }
  }

  async saveEnvironments(envs: Environment[]): Promise<void> {
    console.warn("saveEnvironments is deprecated. Use add/deleteEnvironment");
  }

  async addEnvironment(env: Environment): Promise<void> {
    if (!isElectron()) return;
    await window.electronAPI.addEnvironment(env);
  }
  
  async deleteEnvironment(id: string): Promise<void> {
      if (!isElectron()) return;
      await window.electronAPI.deleteEnvironment(id);
  }

  // --- Projects ---
  async getProjects(environmentId?: string): Promise<Project[]> {
    if (!isElectron()) return [];
    try {
        const projects = await window.electronAPI.getProjects(environmentId);
        return Array.isArray(projects) ? projects : [];
    } catch (e) {
        console.error("DB Error:", e);
        return [];
    }
  }

  async saveProjects(projects: Project[]): Promise<void> {
     console.warn("saveProjects is deprecated");
  }

  async addProject(project: Project): Promise<void> {
    if (!isElectron()) return;
    if(!project.environmentIds) project.environmentIds = [];
    if(!project.customCommands) project.customCommands = [];
    await window.electronAPI.addProject(project);
  }

  async updateProject(project: Project): Promise<void> {
    if (!isElectron()) return;
    await window.electronAPI.updateProject(project);
  }

  async deleteProject(id: string): Promise<void> {
    if (!isElectron()) return;
    await window.electronAPI.deleteProject(id);
  }

  // --- Boilerplates ---
  async getBoilerplates(): Promise<Boilerplate[]> {
    if (!isElectron()) return [];
    try {
        const bps = await window.electronAPI.getBoilerplates();
        return Array.isArray(bps) ? bps : [];
    } catch (e) {
        return [];
    }
  }

  async saveBoilerplates(boilerplates: Boilerplate[]): Promise<void> {
    console.warn("saveBoilerplates is deprecated");
  }

  async addBoilerplate(bp: Boilerplate): Promise<void> {
    if (!isElectron()) return;
    await window.electronAPI.addBoilerplate(bp);
  }

  async updateBoilerplate(bp: Boilerplate): Promise<void> {
    if (!isElectron()) return;
    await window.electronAPI.updateBoilerplate(bp);
  }

  async deleteBoilerplate(id: string): Promise<void> {
    if (!isElectron()) return;
    await window.electronAPI.deleteBoilerplate(id);
  }

  // --- Notes ---
  async getNotes(): Promise<Note[]> {
    if (!isElectron()) return [];
    try {
        const notes = await window.electronAPI.getNotes();
        if (!Array.isArray(notes)) return [];
        return notes.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
    } catch (e) {
        return [];
    }
  }

  async saveNotes(notes: Note[]): Promise<void> {
      console.warn("saveNotes is deprecated");
  }

  async addNote(note: Note): Promise<void> {
    if (!isElectron()) return;
    await window.electronAPI.addNote(note);
  }

  async updateNote(note: Note): Promise<void> {
    if (!isElectron()) return;
    await window.electronAPI.updateNote(note);
  }

  async deleteNote(id: string): Promise<void> {
    if (!isElectron()) return;
    await window.electronAPI.deleteNote(id);
  }
}

export const db = new StorageService();
