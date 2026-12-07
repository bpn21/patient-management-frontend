import { Component, inject, signal, effect, computed, TemplateRef, viewChild } from '@angular/core';
import { PatientService } from '../../services/patient.service';
import { NgTableColumn, Patient, PatientPayload } from '../../models/model';
import { toLocalDatetimeInput } from '../../utils/datetime.util';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { PatientForm } from '../patient-form/patient-form';
import { NgTable } from '../ng-table/ng-table';
import { NgBtn } from '../ng-btn/ng-btn';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap/modal';
import { finalize } from 'rxjs';

@Component({
  selector: 'app-patient-list',
  imports: [FormsModule, PatientForm, NgTable, NgBtn],
  templateUrl: './patient-list.html',
  styleUrl: './patient-list.scss',
})
export class PatientList {
  private patientService = inject(PatientService);
  readonly perPaze = 5;
  readonly pagination = this.patientService.pagination;

  private readonly modalService = inject(NgbModal);
  private readonly router = inject(Router);

  bulkAdditionModal = viewChild.required<TemplateRef<any>>('bulkAdditionModal');
  bulkJson = signal('');
  bulkError = signal<string | null>(null);
  isLoading = signal(false);

  openBulkAdditionModal(): void {
    this.bulkJson.set('');
    this.bulkError.set(null);
    this.modalService.open(this.bulkAdditionModal(), { centered: true });
  }

  constructor() {
    let isFirstRun = true;
    effect((onCleanUp) => {
      const term = this.searchTerm();
      if (isFirstRun) {
        isFirstRun = false;
        return;
      }
      const id = setTimeout(() => {
        this.patientService.loadPatients(term, null, this.perPaze, 'next').subscribe();
      }, 500);
      onCleanUp(() => clearTimeout(id));
    });
  }

  viewPatient(patient: Patient): void {
    this.router.navigate(['/patients', patient.id]);
  }

  uploadJson(modal: { close: () => void }): void {
    if (this.isUploading()) return;
    this.bulkError.set(null);

    const data = JSON.parse(this.bulkJson());
    if (!Array.isArray(data)) {
      this.bulkError.set('JSON must be an array of patients.');
      return;
    }

    this.isUploading.set(true);
    this.patientService.uploadPatients(data).subscribe({
      next: () => {
        this.isUploading.set(false);
        modal.close();
        this.patientService.loadPatients(this.searchTerm(), null, this.perPaze, 'next').subscribe();
      },
      error: (err) => {
        this.isUploading.set(false);
        this.bulkError.set(err.message || 'Failed to upload patients.');
      },
    });
  }

  ngOnAfterInit(): void {
    this.patientService.loadPatients(this.searchTerm(), null, this.perPaze, 'next').subscribe();
  }

  deleteModal = viewChild.required<TemplateRef<any>>('deleteModal');

  columns: NgTableColumn[] = [
    { name: 'id', label: 'ID', field: 'id' },
    { name: 'name', label: 'Name', field: 'name' },
    { name: 'age', label: 'Age', field: 'age' },
    { name: 'blood_group', label: 'Blood Group', field: 'blood_group' },
    {
      name: 'check_datetime',
      label: 'Check Date',
      field: 'check_datetime',
      format: (val) => (val ? toLocalDatetimeInput(val).replace('T', ' ') : ''),
    },
    { name: 'status', label: 'Status', field: 'status' },
  ];

  searchTerm = signal('');
  showFormModal = signal(false);
  editingPatient = signal<Patient | null>(null);
  deletingPatient = signal<Patient | null>(null);
  isDeleting = signal(false);
  isUploading = signal(false);
  tableLayout = signal<'table' | 'grid'>(
    localStorage.getItem('tableLayout') === 'grid' ? 'grid' : 'table',
  );
  paginationLoading = signal<'next' | 'prev' | null>(null);

  toggleLayout(): void {
    const newValue = this.tableLayout() === 'table' ? 'grid' : 'table';
    this.tableLayout.set(newValue);
    localStorage.setItem('tableLayout', newValue);
  }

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
    this.isLoading.set(true);
    this.patientService
      .loadPatients(this.searchTerm(), null, this.perPaze, 'next')
      .pipe(
        finalize(() => {
          this.isLoading.set(false);
        }),
      )
      .subscribe({
        next: () => {
          this.isLoading.set(false);
        },
        error: (err) => {
          this.isLoading.set(false);
        },
      });
  }

  nextPage(): void {
    const { has_next, next_cursor } = this.pagination();
    if (!has_next || next_cursor == null || this.paginationLoading()) return;
    this.paginationLoading.set('next');
    this.patientService
      .loadPatients(this.searchTerm(), next_cursor, this.perPaze, 'next')
      .subscribe({
        next: () => this.paginationLoading.set(null),
        error: () => this.paginationLoading.set(null),
      });
  }

  prevPage(): void {
    const { has_prev, prev_cursor } = this.pagination();
    if (!has_prev || prev_cursor == null || this.paginationLoading()) return;
    this.paginationLoading.set('prev');
    this.patientService
      .loadPatients(this.searchTerm(), prev_cursor, this.perPaze, 'prev')
      .subscribe({
        next: () => this.paginationLoading.set(null),
        error: () => this.paginationLoading.set(null),
      });
  }

  confirmDelete(patient: Patient): void {
    if (patient.id == null) return;
    this.deletingPatient.set(patient);
    this.modalService.open(this.deleteModal(), { centered: true }).result.then(
      () => this.deletingPatient.set(null),
      () => this.deletingPatient.set(null),
    );
  }

  onConfirmDelete(modal: { close: () => void }): void {
    const id = this.deletingPatient()?.id;
    if (id == null || this.isDeleting()) return;
    this.isDeleting.set(true);
    this.patientService.deletePatient(id).subscribe({
      next: () => {
        this.isDeleting.set(false);
        modal.close();
      },
      error: (err) => {
        this.isDeleting.set(false);
        console.error('Failed to delete patient:', err);
      },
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
}
