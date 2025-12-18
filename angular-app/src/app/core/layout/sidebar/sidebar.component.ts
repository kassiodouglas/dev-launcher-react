import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  LucideAngularModule,
  LayoutDashboard,
  FolderOpen,
  Settings,
  LogOut,
  Code2,
  ChevronLeft,
  ChevronRight,
  ChevronsUpDown,
  Plus,
  Package,
  Trash2,
  StickyNote
} from 'lucide-angular';
import { AppRoute, UserSettings, Environment } from '../../../types';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  template: `
    <div
      class="relative h-full bg-white dark:bg-dark-sidebar border-r border-gray-200 dark:border-gray-800 flex flex-col flex-shrink-0 transition-all duration-300 z-20"
      [ngClass]="isCollapsed ? 'w-16' : 'w-64'"
    >
      <!-- Environment Switcher (Top) -->
      <div class="p-3 border-b border-gray-200 dark:border-gray-800 relative">
        <button
          (click)="toggleEnvMenu()"
          class="w-full flex items-center gap-2 p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-white/5 transition-colors"
          [ngClass]="isCollapsed ? 'justify-center' : 'justify-between'"
        >
          <div class="flex items-center gap-3 overflow-hidden">
             <div class="w-6 h-6 rounded bg-gradient-to-tr from-primary-500 to-purple-600 flex items-center justify-center text-[10px] font-bold text-white flex-shrink-0">
               {{ envInitial }}
             </div>
             <div *ngIf="!isCollapsed" class="text-left overflow-hidden">
                 <p class="text-sm font-semibold text-gray-800 dark:text-gray-200 truncate leading-tight">{{ envName }}</p>
                 <p class="text-[10px] text-gray-500 truncate">Ambiente</p>
             </div>
          </div>
          <lucide-icon *ngIf="!isCollapsed" [img]="ChevronsUpDown" [size]="14" class="text-gray-400"></lucide-icon>
        </button>

        <!-- Environment Dropdown -->
        <ng-container *ngIf="isEnvMenuOpen && !isCollapsed">
            <div class="fixed inset-0 z-10" (click)="isEnvMenuOpen = false"></div>
            <div class="absolute top-full left-3 right-3 mt-1 bg-white dark:bg-[#1a1a1a] border border-gray-200 dark:border-gray-700 rounded-lg shadow-xl z-20 py-1 overflow-hidden animate-in fade-in zoom-in-95 duration-100">
                <div class="px-3 py-2 text-xs font-semibold text-gray-400 uppercase tracking-wider">Ambientes</div>
                <div *ngFor="let env of safeEnvironments" class="group flex items-center pr-2 hover:bg-gray-50 dark:hover:bg-white/5">
                    <button
                        (click)="selectEnvironment(env.id)"
                        class="flex-1 text-left px-3 py-2 text-sm flex items-center gap-2"
                        [ngClass]="env.id === currentEnvironmentId ? 'text-primary-600 dark:text-primary-400' : 'text-gray-700 dark:text-gray-300'"
                    >
                        <div *ngIf="env.id === currentEnvironmentId" class="w-1.5 h-1.5 rounded-full bg-primary-500"></div>
                        {{ env.name }}
                    </button>
                    <button
                        *ngIf="safeEnvironments.length > 1"
                        (click)="$event.stopPropagation(); onDeleteEnvironment.emit(env.id)"
                        class="p-1 text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                        title="Excluir ambiente"
                    >
                        <lucide-icon [img]="Trash2" [size]="14"></lucide-icon>
                    </button>
                </div>
                <div class="h-px bg-gray-200 dark:bg-gray-700 my-1"></div>
                <button
                    (click)="onAddEnvironment.emit(); isEnvMenuOpen = false"
                    class="w-full text-left px-3 py-2 text-sm text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-white hover:bg-gray-50 dark:hover:bg-white/5 flex items-center gap-2"
                >
                    <lucide-icon [img]="Plus" [size]="14"></lucide-icon> Novo Ambiente
                </button>
            </div>
        </ng-container>
      </div>

      <!-- Navigation -->
      <div class="flex-1 px-3 py-4 space-y-1">
        <button
            *ngFor="let item of navItems"
            (click)="onNavigate.emit(item.route)"
            class="w-full flex items-center gap-3 px-3 py-2 rounded-md transition-all duration-200 group relative"
            [ngClass]="currentRoute === item.route ? 'bg-gray-100 dark:bg-white/10 text-gray-900 dark:text-white' : 'text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-white/5'"
            [title]="isCollapsed ? item.label : ''"
        >
            <lucide-icon [img]="item.icon" [size]="20" [strokeWidth]="2" class="flex-shrink-0"></lucide-icon>
            <span *ngIf="!isCollapsed" class="font-medium text-sm truncate">{{ item.label }}</span>
        </button>
      </div>

      <!-- Bottom Actions -->
      <div class="p-3 border-t border-gray-200 dark:border-gray-800 space-y-1">
         <button
            *ngIf="user.securityEnabled"
            (click)="onLogout.emit()"
            class="w-full flex items-center gap-3 px-3 py-2 rounded-md text-red-500 hover:bg-red-50 dark:hover:bg-red-900/10 transition-colors"
            [ngClass]="isCollapsed ? 'justify-center' : ''"
            title="Sair"
         >
            <lucide-icon [img]="LogOut" [size]="20"></lucide-icon>
            <span *ngIf="!isCollapsed" class="font-medium text-sm">Sair</span>
         </button>

         <!-- User Profile Mini -->
         <div class="flex items-center gap-3 p-2 rounded-lg" [ngClass]="isCollapsed ? 'justify-center' : ''">
            <img [src]="user.avatarUrl" class="w-6 h-6 rounded-full border border-gray-200 dark:border-gray-700" alt="User" />
            <span *ngIf="!isCollapsed" class="text-xs font-medium text-gray-700 dark:text-gray-300 truncate">{{ user.username }}</span>
         </div>

         <button
          (click)="isCollapsed = !isCollapsed"
          class="w-full flex items-center justify-center p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-white/5 rounded-md transition-colors"
         >
           <lucide-icon [img]="isCollapsed ? ChevronRight : ChevronLeft" [size]="18"></lucide-icon>
         </button>
      </div>
    </div>
  `
})
export class SidebarComponent {
  @Input({ required: true }) currentRoute!: AppRoute;
  @Input({ required: true }) user!: UserSettings;
  @Input() environments: Environment[] = [];
  @Input() currentEnvironmentId = '';

  @Output() onNavigate = new EventEmitter<AppRoute>();
  @Output() onLogout = new EventEmitter<void>();
  @Output() onChangeEnvironment = new EventEmitter<string>();
  @Output() onAddEnvironment = new EventEmitter<void>();
  @Output() onDeleteEnvironment = new EventEmitter<string>();

  isCollapsed = false;
  isEnvMenuOpen = false;

  // Icons
  readonly LayoutDashboard = LayoutDashboard;
  readonly FolderOpen = FolderOpen;
  readonly Settings = Settings;
  readonly LogOut = LogOut;
  readonly Code2 = Code2;
  readonly ChevronLeft = ChevronLeft;
  readonly ChevronRight = ChevronRight;
  readonly ChevronsUpDown = ChevronsUpDown;
  readonly Plus = Plus;
  readonly Package = Package;
  readonly Trash2 = Trash2;
  readonly StickyNote = StickyNote;

  get safeEnvironments(): Environment[] {
      return Array.isArray(this.environments) ? this.environments : [];
  }

  get currentEnv() {
      return this.safeEnvironments.find(e => e.id === this.currentEnvironmentId) || this.safeEnvironments[0];
  }

  get envName() {
      return this.currentEnv?.name || 'Geral';
  }

  get envInitial() {
      return this.envName.charAt(0).toUpperCase();
  }

  get navItems() {
      return [
          { route: 'dashboard', icon: LayoutDashboard, label: 'Dashboard' },
          { route: 'projects', icon: FolderOpen, label: 'Projetos' },
          { route: 'notes', icon: StickyNote, label: 'Anotações' },
          { route: 'boilerplates', icon: Package, label: 'Boilerplates' },
          { route: 'settings', icon: Settings, label: 'Configurações' },
      ] as const;
  }

  toggleEnvMenu() {
      if (!this.isCollapsed) {
          this.isEnvMenuOpen = !this.isEnvMenuOpen;
      }
  }

  selectEnvironment(id: string) {
      this.onChangeEnvironment.emit(id);
      this.isEnvMenuOpen = false;
  }
}
