import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NgbToast } from '@ng-bootstrap/ng-bootstrap';
import { Navbar } from './components/navbar/navbar';
@Component({
  selector: 'app-root',
  templateUrl: 'app.html',
  styleUrl: 'app.html',
  imports: [RouterOutlet],
})
export class App {}
