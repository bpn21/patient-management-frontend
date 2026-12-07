import { Component, signal, OnInit } from '@angular/core';
import { PatientService } from '../../services/patient.service';
import { Patient } from '../../models/model';
import { DatePipe, Location, NgClass } from '@angular/common';
import { inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { parseUtcDate } from '../../utils/datetime.util';
@Component({
  selector: 'app-patient-detail',
  imports: [DatePipe, NgClass],
  templateUrl: './patient-detail.html',
  styleUrl: './patient-detail.scss',
})
export class PatientDetail implements OnInit {
  patient = signal<Patient | null>(null);
  notFound = signal(false);
  parseUtcDate = parseUtcDate;
  private route = inject(ActivatedRoute);
  private location = inject(Location);
  constructor(private patientService: PatientService) {}

  getPatient(id: number) {
    this.notFound.set(false);
    this.patientService.getPatientId(id).subscribe({
      next: (data: Patient) => {
        this.patient.set(data);
      },
      error: () => {
        this.patient.set(null);
        this.notFound.set(true);
      },
    });
  }

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.getPatient(id);
  }

  getStatus() {
    switch (this.patient()?.status) {
      case 'Pending':
        return 'badge bg-warning';
      case 'Checked':
        return 'badge bg-success';
      case 'Failed':
        return 'badge bg-danger';
      default:
        return 'bg-secondary';
    }
  }

  onBack() {
    this.location.back();
  }
}
