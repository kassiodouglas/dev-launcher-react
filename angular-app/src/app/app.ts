import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SidebarComponent } from './core/layout/sidebar/sidebar.component';
import { ToastContainerComponent } from './shared/components/ui/toast.component';
import { ConfirmModalComponent } from './shared/components/ui/confirm-modal.component';
import { ElectronService } from './core/services/electron.service';
import { AppRoute, Project, UserSettings, Environment, ToastMessage, Boilerplate, Note, ViewMode } from './types';
import { INITIAL_SETTINGS } from './constants';
import { LucideAngularModule, List, LayoutGrid } from 'lucide-angular';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    SidebarComponent,
    ToastContainerComponent,
    ConfirmModalComponent,
    LucideAngularModule
  ],
  templateUrl: './app.html',
})
export class AppComponent implements OnInit {
  private electronService = inject(ElectronService);

  // State
  isAuthenticated = false;
  currentRoute: AppRoute = 'dashboard';
  viewMode: ViewMode = 'list';

  settings: UserSettings = INITIAL_SETTINGS;
  environments: Environment[] = [];
  currentEnvId = '';
  projects: Project[] = [];
  boilerplates: Boilerplate[] = [];
  notes: Note[] = [];

  toasts: ToastMessage[] = [];
  modalConfig = {
    isOpen: false,
    title: '',
    message: '',
    action: () => {},
    isDestructive: false
  };

  // Icons
  readonly List = List;
  readonly LayoutGrid = LayoutGrid;

  ngOnInit() {
    this.loadData();

    this.electronService.onProjectLog((projectId, log) => {
        const p = this.projects.find(p => p.id === projectId);
        if (p) {
             p.logs = [...(p.logs || []), log].slice(-500);
        }
    });

    this.electronService.onProjectStatusChange((projectId, status) => {
        const p = this.projects.find(p => p.id === projectId);
        if (p) {
            p.status = status;
        }
    });
  }

  async loadData() {
      try {
          this.settings = await this.electronService.getSettings();
          const envs = await this.electronService.getEnvironments();
          this.environments = envs;

          if (envs.length > 0 && !this.currentEnvId) {
              this.currentEnvId = envs[0].id;
          }

          this.boilerplates = await this.electronService.getBoilerplates();
          this.notes = await this.electronService.getNotes();

          if (this.currentEnvId) {
              this.projects = await this.electronService.getProjects(this.currentEnvId);
          }

          if (!this.settings.securityEnabled) {
              this.isAuthenticated = true;
          }
      } catch (error) {
          console.error("Failed to load data", error);
      }
  }

  getRunningProjectsCount(): number {
      return this.projects.filter(p => p.status === 'running').length;
  }

  getCurrentEnvName(): string {
      const env = this.environments.find(e => e.id === this.currentEnvId);
      return env ? env.name : 'Unknown';
  }

  addToast(type: 'success' | 'error' | 'info', message: string) {
      const id = crypto.randomUUID();
      this.toasts = [...this.toasts, { id, type, message }];
  }

  removeToast(id: string) {
      this.toasts = this.toasts.filter(t => t.id !== id);
  }

  handleNavigate(route: AppRoute) {
      this.currentRoute = route;
  }

  handleLogout() {
      this.isAuthenticated = false;
      this.addToast('info', 'Você saiu do sistema.');
  }

  async handleChangeEnvironment(id: string) {
      this.currentEnvId = id;
      this.projects = await this.electronService.getProjects(id);
      this.addToast('success', 'Ambiente alterado.');
  }

  async handleAddEnvironment() {
      const name = prompt('Nome do ambiente:');
      if (name) {
          const newEnv = { id: crypto.randomUUID(), name, description: '' };
          await this.electronService.addEnvironment(newEnv);
          this.environments = await this.electronService.getEnvironments();
          this.currentEnvId = newEnv.id;
          this.addToast('success', `Ambiente ${name} criado.`);
      }
  }

  async handleDeleteEnvironment(id: string) {
      if (confirm('Tem certeza?')) {
          await this.electronService.deleteEnvironment(id);
          this.environments = await this.electronService.getEnvironments();
          if (this.currentEnvId === id) {
              this.currentEnvId = this.environments[0]?.id || '';
          }
          this.addToast('success', 'Ambiente removido.');
      }
  }

  handleConfirmModal(action: () => void) {
      action();
      this.modalConfig.isOpen = false;
  }
}
