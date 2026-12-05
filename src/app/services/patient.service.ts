import { inject, Injectable, computed, signal } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { Observable, tap, map, catchError, throwError } from 'rxjs';
import { ToastService } from './toast.service';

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

  constructor(private toastService: ToastService) {}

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

    return this.http.get<PatientResponse>(this.baseUrl, { params, observe: 'response' }).pipe(
      tap(({ status, body }) => {
        if (status == 200 && body) {
          this.patientsSignal.set(body.items);
          this.paginationSignal.set({
            next_cursor: body.next_cursor,
            prev_cursor: body.prev_cursor,
            has_next: body.has_next,
            has_prev: body.has_prev,
          });
        }
      }),
      map((res) => res.body!),
      catchError(this.handleError),
    );
  }

  getPatientId(id: number): Observable<Patient> {
    return this.http.get<Patient>(`${this.baseUrl}/${id}`).pipe(catchError(this.handleError));
  }

  createPatient(payload: PatientPayload): Observable<Patient> {
    return this.http.post<Patient>(this.baseUrl, payload, { observe: 'response' }).pipe(
      tap(({ status, body }) => {
        if (status === 201 && body)
          this.toastService.success(`Patient ${body?.name} created successfully`);

        if (body) this.patientsSignal.update((list) => [body, ...list]);
      }),
      map((res) => res.body!),
      catchError(this.handleError),
    );
  }

  updatePatient(id: number, payload: PatientPayload): Observable<Patient> {
    return this.http.put<Patient>(`${this.baseUrl}/${id}`, payload, { observe: 'response' }).pipe(
      tap(({ status, body }) => {
        if (status == 200 && body) {
          this.toastService.success('Patient updated successfully');
        }
        this.patientsSignal.update((p) => p.map((body) => (body.id === body.id ? body : body)));
      }),
      map((res) => res.body!),
      catchError(this.handleError),
    );
  }

  deletePatient(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`, { observe: 'response' }).pipe(
      tap(({ status, body }) => {
        if (status == 200 && body) {
          let deletedName = this.patientsSignal().find((p) => p.id == id);
          this.toastService.success(`Patient ${deletedName?.name} deleted successfully`);
        }
      }),
      tap(() => this.patientsSignal.update((list) => list.filter((patient) => patient.id !== id))),
      map((res) => res.body!),
      catchError(this.handleError),
    );
  }
}
