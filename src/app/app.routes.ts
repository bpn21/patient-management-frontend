import { Routes } from '@angular/router';
import { PatientList } from './components/patient-list/patient-list';
import { PatientDetail } from './components/patient-detail/patient-detail';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'patients',
    pathMatch: 'full',
  },
  { path: 'patients', component: PatientList },
  { path: 'patients/:id', component: PatientDetail },
];
