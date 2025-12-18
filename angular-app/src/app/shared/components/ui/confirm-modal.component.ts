import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule, AlertTriangle, X } from 'lucide-angular';

@Component({
  selector: 'app-confirm-modal',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  template: `
    <div *ngIf="isOpen" class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-fade-in">
      <div class="bg-white dark:bg-[#1a1a1a] rounded-xl shadow-2xl w-full max-w-md p-6 border border-gray-100 dark:border-gray-800 animate-scale-up">
        <div class="flex items-center justify-between mb-4">
          <div class="flex items-center gap-3">
             <div class="p-2 rounded-lg" [ngClass]="isDestructive ? 'bg-red-100 text-red-600' : 'bg-blue-100 text-blue-600'">
                <lucide-icon [img]="AlertTriangle" [size]="24"></lucide-icon>
             </div>
             <h2 class="text-xl font-semibold text-gray-800 dark:text-white">{{ title }}</h2>
          </div>
          <button (click)="onCancel.emit()" class="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">
             <lucide-icon [img]="X" [size]="20"></lucide-icon>
          </button>
        </div>

        <p class="text-gray-600 dark:text-gray-300 mb-6 leading-relaxed">
          {{ message }}
        </p>

        <div class="flex justify-end gap-3">
          <button
            (click)="onCancel.emit()"
            class="px-4 py-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors font-medium"
          >
            Cancelar
          </button>
          <button
            (click)="onConfirm.emit()"
            class="px-4 py-2 text-white rounded-lg transition-colors font-medium shadow-sm"
            [ngClass]="isDestructive ? 'bg-red-500 hover:bg-red-600 shadow-red-500/20' : 'bg-primary-600 hover:bg-primary-700 shadow-primary-500/20'"
          >
            Confirmar
          </button>
        </div>
      </div>
    </div>
  `
})
export class ConfirmModalComponent {
  @Input() isOpen = false;
  @Input() title = '';
  @Input() message = '';
  @Input() isDestructive = false;
  @Output() onConfirm = new EventEmitter<void>();
  @Output() onCancel = new EventEmitter<void>();

  readonly AlertTriangle = AlertTriangle;
  readonly X = X;
}
