import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { PatientPayload, PatientService } from '../../services/patient.service';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';

@Component({
  selector: 'app-patient-form',
  imports: [ReactiveFormsModule, RouterLink, FormsModule],
  standalone: true, // does not belong to ngModule, manages its own dependencies via imports.
  templateUrl: './patient-form.html',
  styleUrl: './patient-form.scss',
})
export class PatientForm implements OnInit {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private patientService = inject(PatientService);

  isSubmiting = signal<boolean>(false);
  error = signal<string | null>(null);
  patientId = signal<number | null>(null);

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      const id = Number(idParam);
      if (!Number.isNaN(id)) {
        this.patientId.set(id);
        this.patientService.getPatientId(id).subscribe({
          next: (patient) => {
            this.form.patchValue({
              name: patient.name,
              age: patient.age,
              blood_group: patient.blood_group ?? '',
              check_datetime: patient.check_datetime ? patient.check_datetime.slice(0, 16) : '',
              notes: patient.notes ?? '',
            });
          },
          error: (err) => this.error.set(err.message || 'Failed to load patient.'),
        });
      }
    }
  }

  isSubmitted = signal(false);
  form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    age: [0, [Validators.required, Validators.min(0), Validators.max(130)]],
    blood_group: [''],
    check_datetime: ['', Validators.required],
    notes: '',
    // status: ['Pending' as PatientStatus, [Validators.required]],
  });

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      // Validation makes forms as touched
      return;
    }
    this.isSubmiting.set(true);
    this.error.set(null);

    const raw = this.form.getRawValue();
    const payload = {
      ...raw,
      blood_group: raw.blood_group || null,
      notes: raw.notes || null,
    };

    const id = this.patientId();
    const request$ =
      id !== null
        ? this.patientService.updatePatient(id, payload as PatientPayload)
        : this.patientService.createPatient(payload as PatientPayload);

    request$.subscribe({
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
