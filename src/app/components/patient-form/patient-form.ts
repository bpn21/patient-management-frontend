import { Component, EventEmitter, inject, Input, OnInit, Output, signal } from '@angular/core';
import { PatientService } from '../../services/patient.service';
import { Patient, PatientPayload } from '../../models/model';
import { toLocalDatetimeInput } from '../../utils/datetime.util';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { NgBtn } from '../../components/ng-btn/ng-btn';
import { ToastService } from './../../services/toast.service';
@Component({
  selector: 'app-patient-form',
  imports: [ReactiveFormsModule, FormsModule, NgBtn],
  standalone: true, // does not belong to ngModule, manages its own dependencies via imports.
  templateUrl: './patient-form.html',
  styleUrl: './patient-form.scss',
})
export class PatientForm implements OnInit {
  private fb = inject(FormBuilder);
  private patientService = inject(PatientService);

  constructor(private toastService: ToastService) {}

  @Input() patient: Patient | null = null;
  @Output() saved = new EventEmitter<void>();
  @Output() cancelled = new EventEmitter<void>();

  isSubmiting = signal<boolean>(false);
  error = signal<string | null>(null);

  ngOnInit(): void {
    if (this.patient) {
      this.form.patchValue({
        name: this.patient.name,
        age: this.patient.age,
        blood_group: this.patient.blood_group ?? '',
        check_datetime: this.patient.check_datetime
          ? toLocalDatetimeInput(this.patient.check_datetime)
          : '',
        notes: this.patient.notes ?? '',
      });
    }
  }

  isSubmitted = signal(false);
  form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    age: [0, [Validators.required, Validators.min(0), Validators.max(130)]],
    blood_group: [''],
    check_datetime: ['', Validators.required],
    notes: '',
  });

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.isSubmiting.set(true);
    this.error.set(null);

    const raw = this.form.getRawValue();
    const payload = {
      ...raw,
      check_datetime: new Date(raw.check_datetime).toISOString(),
      blood_group: raw.blood_group || null,
      notes: raw.notes || null,
    };

    const request$ =
      this.patient?.id != null
        ? this.patientService.updatePatient(this.patient.id, payload as PatientPayload)
        : this.patientService.createPatient(payload as PatientPayload);

    request$.subscribe({
      next: () => {
        this.isSubmiting.set(false);
        this.saved.emit();
      },
      error: (err) => {
        this.error.set(err.message || 'Failed to save patient.');
        this.isSubmiting.set(false);
      },
    });
  }
}
