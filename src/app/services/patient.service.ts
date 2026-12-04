import { inject, Injectable, computed, signal } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { Observable, tap, catchError, throwError } from 'rxjs';

// }No, pipe and tap are not required to set data in a signal. They are just a clean convenience pattern when your service returns an RxJS Observable to a component.

// You can set a signal anywhere—including inside .subscribe()—just like u

export type PatientStatus = 'Pending' | 'Checked' | 'Failed';
export interface PatientResponse {
  items: Patient[];
  next_cursor: number | null;
  prev_cursor: number | null;
  has_next: boolean;
  has_prev: boolean;
}

export interface Patient {
  id?: number;
  name: string;
  age: number;
  blood_group?: string | null;
  check_datetime: string;
  notes?: string | null;
  status?: PatientStatus;
  created_at?: string;
  updated_at?: string;
}

interface PatientParams {
  search?: string;
  cursor?: number;
  limit: number;
}

export type PatientPayload = Omit<Patient, 'id' | 'status' | 'created_at' | 'updated_at'>;
@Injectable({
  providedIn: 'root',
})
export class PatientService {
  private http = inject(HttpClient);
  private baseUrl = `${environment.apiUrl}/patients`;
  private patientsSignal = signal<Patient[]>([]);
  private paginationSignal = signal<Omit<PatientResponse, 'items'>>({
    next_cursor: null,
    prev_cursor: null,
    has_next: false,
    has_prev: false,
  });
  private handleError = (error: HttpErrorResponse): Observable<never> => {
    const message =
      error.error?.message || 'An error occurred while communicating with the server.';
    return throwError(() => new Error(message));
  };

  readonly patients = this.patientsSignal.asReadonly();
  readonly pagination = this.paginationSignal.asReadonly();

  readonly statusCount = computed(() => {
    const list = this.patientsSignal();
    return {
      pending: list.filter((p) => p.status === 'Pending').length,
      checked: list.filter((p) => p.status === 'Checked').length,
      failed: list.filter((p) => p.status === 'Failed').length,
    };
  });

  loadPatients(
    search?: string,
    cursor?: number | null,
    per_page = 5,
    direction: 'next' | 'prev' = 'next',
  ): Observable<PatientResponse> {
    let params = new HttpParams().set('per_page', per_page).set('direction', direction);
    if (search) params = params.set('search', search);
    if (cursor != null) params = params.set('cursor', cursor);

    return this.http.get<PatientResponse>(this.baseUrl, { params }).pipe(
      tap((data) => {
        this.patientsSignal.set(data.items);
        this.paginationSignal.set({
          next_cursor: data.next_cursor,
          prev_cursor: data.prev_cursor,
          has_next: data.has_next,
          has_prev: data.has_prev,
        });
      }),
      catchError(this.handleError),
    );
  }

  getPatientId(id: number): Observable<Patient> {
    return this.http.get<Patient>(`${this.baseUrl}/${id}`).pipe(catchError(this.handleError));
  }

  createPatient(payload: PatientPayload): Observable<Patient> {
    return this.http.post<Patient>(this.baseUrl, payload).pipe(
      tap((created) => this.patientsSignal.update((list) => [created, ...list])),
      catchError(this.handleError),
    );
  }

  updatePatient(id: number, payload: PatientPayload): Observable<Patient> {
    return this.http.put<Patient>(`${this.baseUrl}/${id}`, payload).pipe(
      tap((updated) =>
        this.patientsSignal.update((p) =>
          p.map((patient) => (patient.id === updated.id ? updated : patient)),
        ),
      ),
      catchError(this.handleError),
    );
  }

  deletePatient(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`).pipe(
      tap(() => this.patientsSignal.update((list) => list.filter((patient) => patient.id !== id))),
      catchError(this.handleError),
    );
  }
}
