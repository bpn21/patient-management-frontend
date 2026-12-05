import { Injectable, signal } from '@angular/core';

export interface Toast {
  message: string;
  classname: string;
  delay?: number;
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  private toastsSignal = signal<Toast[]>([]);
  readonly toasts = this.toastsSignal.asReadonly();

  success(message: string) {
    this.show(message, 'bg-success text-light');
  }

  error(message: string) {
    this.show(message, 'bg-danger text-light');
  }

  show(message: string, classname = 'bg-dark text-light', delay = 3000) {
    this.toastsSignal.update((list) => [...list, { message, classname, delay }]);
  }

  remove(toast: Toast) {
    this.toastsSignal.update((list) => list.filter((t) => t !== toast));
  }
}
