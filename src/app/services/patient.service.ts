import { inject, Injectable, computed, signal } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { Observable, tap, map, catchError, throwError, of } from 'rxjs';
import { ToastService } from './toast.service';
import { BatchUploadResponse, Patient, PatientPayload, PatientResponse } from '../models/model';

@Injectable({
  providedIn: 'root',
})
export class PatientService {
  private http = inject(HttpClient);
  private baseUrl = `${environment.apiUrl}/patients`;
  private pageCache = new Map<string, PatientResponse>();
  private patientsSignal = signal<Patient[]>([]);
  private paginationSignal = signal<Omit<PatientResponse, 'items'>>({
    next_cursor: null,
    prev_cursor: null,
    has_next: false,
    has_prev: false,
  });
  private handleError = (error: HttpErrorResponse): Observable<never> => {
    const message = error.error?.message;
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
    const key = `${search?.trim() ?? ''}|${cursor ?? 'null'}`;
    const cached = this.pageCache.get(key);
    if (cached) {
      this.patientsSignal.set(cached.items);
      this.paginationSignal.set({
        next_cursor: cached.next_cursor,
        prev_cursor: cached.prev_cursor,
        has_next: cached.has_next,
        has_prev: cached.has_prev,
      });
      return of(cached);
    }

    let params = new HttpParams().set('per_page', per_page).set('direction', direction);
    if (search) params = params.set('search', search);
    if (cursor != null) params = params.set('cursor', cursor);

    return this.http.get<PatientResponse>(this.baseUrl, { params, observe: 'response' }).pipe(
      tap(({ status, body }) => {
        if (status == 200 && body) {
          this.pageCache.set(key, body);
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

  uploadPatients(patients: PatientPayload[]): Observable<BatchUploadResponse> {
    return this.http.post<BatchUploadResponse>(`${this.baseUrl}/upsert-batch`, patients).pipe(
      tap(({ success, failed }) => {
        if (success.length > 0) {
          const names = success.map((p) => p.name).join(', ');
          this.toastService.success(`Saved: ${names}`);
          this.pageCache.clear();
        }
        if (failed.length > 0) {
          const names = failed.map((p) => p.reason).join(', ');
          this.toastService.error(`Failed: ${names}`);
        }
      }),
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

        if (body) {
          this.pageCache.clear();
          this.patientsSignal.update((list) => [...list, body]);
        }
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
          this.pageCache.clear();
          this.patientsSignal.update((list) =>
            list.map((patient) => (patient.id === body.id ? body : patient)),
          );
        }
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
      tap(() => {
        this.pageCache.clear();
        this.patientsSignal.update((list) => list.filter((patient) => patient.id !== id));
      }),
      map((res) => res.body!),
      catchError(this.handleError),
    );
  }
}
