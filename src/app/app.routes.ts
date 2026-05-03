// app.routes.ts
import { Routes } from '@angular/router';
import { Home } from './Tests/Components/home/home';
import { AngHomePage } from './Tests/Components/ang-home-page/ang-home-page';
import { Doctors } from './Tests/Components/doctors/doctors';
import { SimpleTable } from './Tests/Components/simple-table/simple-table';
import { DoctorsDetails } from './Tests/Components/doctors-details/doctors-details';
import { DoctorCash } from './Tests/Components/doctor-cash/doctor-cash';
import { DoctorPaginationSelect } from './Tests/Components/doctor-pagination-select/doctor-pagination-select';

export const routes: Routes = [
  { path: '', redirectTo: '/home', pathMatch: 'full' },
  { path: 'home', component: Home, title: 'الرئيسية' },
  { path: 'ang-home-page', component: AngHomePage, title: 'انجلر' },
  { path: 'doctors', component: Doctors, title: 'الأطباء' },
  { path: 'simple-doctors', component: SimpleTable, title: 'الأطباء 2' },
  { path: 'Doctor-Pagination-Select', component: DoctorPaginationSelect, title: 'الأطباء 2' },
  { path: 'doctor-with-cash', component: DoctorCash, title: 'Cashing' },
  { path: 'doctor-details/:id', component: DoctorsDetails, title: 'تفاصيل الطبيب' },
];