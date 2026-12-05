import { Component, inject, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NgbToast as NgBootstrapToast } from '@ng-bootstrap/ng-bootstrap';
import { ToastService } from './services/toast.service';
import { NavBar } from './components/nav-bar/nav-bar';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, NgBootstrapToast, NavBar],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  protected readonly title = signal('frontend');
  toastService = inject(ToastService);
}
