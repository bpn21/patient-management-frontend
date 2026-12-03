import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { PatientPayload, PatientService, PatientStatus } from '../../services/patient.service';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';

@Component({
  selector: 'app-patient-form',
  imports: [ReactiveFormsModule, RouterLink, FormsModule],
  standalone: true, // does not belong to ngModule, manages its own dependencies via imports.
  templateUrl: './patient-form.html',
  styleUrl: './patient-form.scss',
})
export class PatientForm {
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private patientService = inject(PatientService);

  isSubmiting = signal<boolean>(false);
  error = signal<string | null>(null);

  isSubmitted = signal(false);
  form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    age: [0, [Validators.required, Validators.min(0), Validators.max(130)]],
    blood_group: [''],
    check_datetime: ['', Validators.required],
    notes: '',
    status: ['Pending' as PatientStatus, [Validators.required]],
  });

  onSubmit(): void {
    alert('submit');
    alert(this.form.invalid);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      // Validation makes forms as touched
      return;
    }
    alert();
    this.isSubmiting.set(true);
    this.error.set(null);

    const raw = this.form.getRawValue();
    const payload = {
      ...raw,
      blood_group: raw.blood_group || null,
      notes: raw.notes || null,
    };

    this.patientService.createPatient(payload as PatientPayload).subscribe({
      next: () => {
        this.isSubmiting.set(false);
        this.router.navigate(['/patients']);
      },
      error: (err) => {
        this.error.set(err.message || 'Failed to save patient.');
        this.isSubmiting.set(false);
      },
    });
  }
}
