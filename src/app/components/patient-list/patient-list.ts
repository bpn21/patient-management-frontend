import { Component, inject, Signal, OnInit, computed } from '@angular/core';
import { PatientService } from '../../services/patient.service';
import { Router } from '@angular/router';
import { JsonPipe } from '@angular/common';

@Component({
  selector: 'app-patient-list',
  imports: [JsonPipe],
  templateUrl: './patient-list.html',
  styleUrl: './patient-list.scss',
})
export class PatientList implements OnInit {
  private patientService = inject(PatientService);
  private router = inject(Router);

  filteredPatients = computed(() => {
    return this.patientService.patients();
  });

  ngOnInit(): void {
    this.patientService.loadPatients().subscribe();
  }
}
