import { Component, inject } from '@angular/core';
import { NgbToast as NgBootstrapToast } from '@ng-bootstrap/ng-bootstrap';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-ngb-toast',
  imports: [NgBootstrapToast],
  templateUrl: './ngb-toast.html',
  styleUrl: './ngb-toast.scss',
})
export class NgbToast {
  toasts = inject(ToastService).toasts;
}
