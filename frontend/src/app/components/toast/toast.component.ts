import { Component, inject } from '@angular/core';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-toast',
  standalone: true,
  template: `
    <div
      role="status"
      aria-live="polite"
      class="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-full bg-indigoDeep text-cream text-xs sm:text-sm font-medium shadow-lift border border-turmeric/50 transition-all duration-300 flex items-center gap-2 max-w-[92vw] text-center"
      [class.opacity-100]="toast.visible()"
      [class.translate-y-0]="toast.visible()"
      [class.opacity-0]="!toast.visible()"
      [class.translate-y-2]="!toast.visible()"
      [class.pointer-events-none]="!toast.visible()"
    >
      <span class="text-turmeric shrink-0">✦</span>
      <span>{{ toast.message() }}</span>
    </div>
  `,
})
export class ToastComponent {
  readonly toast = inject(ToastService);
}
