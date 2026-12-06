export type PatientStatus = 'Pending' | 'Checked' | 'Failed';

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

export interface PatientResponse {
  items: Patient[];
  next_cursor: number | null;
  prev_cursor: number | null;
  has_next: boolean;
  has_prev: boolean;
}

export type PatientPayload = Omit<Patient, 'id' | 'status' | 'created_at' | 'updated_at'>;

export interface NgTableColumn {
  name: string;
  label: string;
  field: string;
  align?: 'left' | 'center' | 'right';
  format?: (value: string, row?: string) => string;
}

export interface NgTablePagination {
  has_next: boolean;
  has_prev: boolean;
}

export interface Toast {
  message: string;
  classname: string;
  delay?: number;
}

export interface BatchUploadFailedItem {
  item: unknown;
  reason: string;
}

export interface BatchUploadResponse {
  success: Patient[];
  failed: BatchUploadFailedItem[];
}
