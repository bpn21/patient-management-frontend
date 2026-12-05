import { Component, inject } from '@angular/core';
import { PatientService } from '../../services/patient.service';

@Component({
  selector: 'app-nav-bar',
  templateUrl: './nav-bar.html',
  styleUrl: './nav-bar.scss',
})
export class NavBar {
  private patientService = inject(PatientService);
  readonly statusCount = this.patientService.statusCount;
}
