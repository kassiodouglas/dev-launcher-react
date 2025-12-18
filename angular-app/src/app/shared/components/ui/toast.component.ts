import { Component, Input, Output, EventEmitter, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule, X, CheckCircle, AlertCircle, Info } from 'lucide-angular';
import { ToastMessage } from '../../../types';

@Component({
  selector: 'app-toast-item',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  template: `
    <div [ngClass]="getBgClass(toast.type)" class="shadow-lg rounded-r-lg p-4 flex items-center gap-3 min-w-[300px] animate-fade-up border border-gray-100 dark:border-gray-800">
      <lucide-icon *ngIf="toast.type === 'success'" [img]="CheckCircle" [size]="20" class="text-green-500"></lucide-icon>
      <lucide-icon *ngIf="toast.type === 'error'" [img]="AlertCircle" [size]="20" class="text-red-500"></lucide-icon>
      <lucide-icon *ngIf="toast.type === 'info'" [img]="Info" [size]="20" class="text-blue-500"></lucide-icon>

      <p class="flex-1 text-sm font-medium text-gray-800 dark:text-gray-200">{{ toast.message }}</p>

      <button (click)="onRemove.emit(toast.id)" class="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">
        <lucide-icon [img]="X" [size]="16"></lucide-icon>
      </button>
    </div>
  `
})
export class ToastItemComponent implements OnInit, OnDestroy {
  @Input({ required: true }) toast!: ToastMessage;
  @Output() onRemove = new EventEmitter<string>();

  readonly X = X;
  readonly CheckCircle = CheckCircle;
  readonly AlertCircle = AlertCircle;
  readonly Info = Info;

  private timer: any;

  ngOnInit() {
    this.timer = setTimeout(() => {
      this.onRemove.emit(this.toast.id);
    }, 8000);
  }

  ngOnDestroy() {
    if (this.timer) clearTimeout(this.timer);
  }

  getBgClass(type: string) {
    switch (type) {
      case 'success': return 'bg-white dark:bg-[#1a1a1a] border-l-4 border-green-500';
      case 'error': return 'bg-white dark:bg-[#1a1a1a] border-l-4 border-red-500';
      case 'info': return 'bg-white dark:bg-[#1a1a1a] border-l-4 border-blue-500';
      default: return '';
    }
  }
}

@Component({
  selector: 'app-toast-container',
  standalone: true,
  imports: [CommonModule, ToastItemComponent],
  template: `
    <div class="fixed top-4 right-4 z-[60] flex flex-col gap-2">
      <app-toast-item
        *ngFor="let toast of toasts; trackBy: trackById"
        [toast]="toast"
        (onRemove)="onRemove.emit($event)">
      </app-toast-item>
    </div>
  `
})
export class ToastContainerComponent {
  @Input() toasts: ToastMessage[] = [];
  @Output() onRemove = new EventEmitter<string>();

  trackById(index: number, item: ToastMessage) {
    return item.id;
  }
}
