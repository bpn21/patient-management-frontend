import { Component, inject, signal, OnInit, computed } from '@angular/core';
import { PatientService } from '../../services/patient.service';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { JsonPipe } from '@angular/common';

@Component({
  selector: 'app-patient-list',
  imports: [JsonPipe, FormsModule],
  templateUrl: './patient-list.html',
  styleUrl: './patient-list.scss',
})
export class PatientList implements OnInit {
  private patientService = inject(PatientService);
  private router = inject(Router);
  searchTerm = signal('');
  filteredPatients = computed(() => {
    const term = this.searchTerm().trim().toLowerCase();
    const all = this.patientService.patients();

    if (!term) return all;

    return all.filter(
      (p) =>
        p.name.toLowerCase().includes(term) || (p.notes && p.notes.toLowerCase().includes(term)),
    );
  });

  ngOnInit(): void {
    this.patientService.loadPatients().subscribe();
  }
}
