import { Component, inject, signal, OnInit, computed } from '@angular/core';
import { Patient, PatientService } from '../../services/patient.service';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { JsonPipe } from '@angular/common';
import { PatientForm } from '../patient-form/patient-form';

@Component({
  selector: 'app-patient-list',
  imports: [JsonPipe, FormsModule, RouterLink, PatientForm],
  templateUrl: './patient-list.html',
  styleUrl: './patient-list.scss',
})
export class PatientList implements OnInit {
  private patientService = inject(PatientService);
  private router = inject(Router);
  readonly perPaze = 5;
  readonly pagination = this.patientService.pagination;
  currentPage = signal(1);
  toggle = <'table' | 'card'>'table';

  searchTerm = signal('');
  showFormModal = signal(false);
  editingPatient = signal<Patient | null>(null);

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
    this.patientService.loadPatients(this.searchTerm(), null, this.perPaze, 'next').subscribe();
  }

  nextPage(): void {
    const { has_next, next_cursor } = this.pagination();
    if (!has_next || next_cursor == null) return;
    this.patientService
      .loadPatients(this.searchTerm(), next_cursor, this.perPaze, 'next')
      .subscribe();
  }

  prevPage(): void {
    const { has_prev, prev_cursor } = this.pagination();
    if (!has_prev || prev_cursor == null) return;
    this.patientService
      .loadPatients(this.searchTerm(), prev_cursor, this.perPaze, 'prev')
      .subscribe();
  }

  confirmDelete(patient: Patient): void {
    if (patient.id == null) return;
    if (confirm(`Delete patient "${patient.name}"?`)) {
      this.deletePatient(patient.id);
    }
  }

  deletePatient(id: number): void {
    this.patientService.deletePatient(id).subscribe({
      error: (err) => console.error('Failed to delete patient:', err),
    });
  }

  openAddModal(): void {
    this.editingPatient.set(null);
    this.showFormModal.set(true);
  }

  openEditModal(patient: Patient): void {
    this.editingPatient.set(patient);
    this.showFormModal.set(true);
  }

  closeFormModal(): void {
    this.showFormModal.set(false);
    this.editingPatient.set(null);
  }

  viewPatient(id: number): void {
    this.router.navigate(['/patients', id]);
  }

  totalPages = computed(() => Math.ceil(this.filteredPatients().length / this.perPaze));

  pages = computed(() => Array.from({ length: this.totalPages() }, (_, i) => i + 1));

  paginatedPatients = computed(() => {
    const start = (this.currentPage() - 1) * this.perPaze;
    return this.filteredPatients().slice(start, start + this.perPaze);
  });

  goToPage(page: number): void {
    if (page < 1 || page > this.totalPages()) return;
    this.currentPage.set(page);
  }
}
