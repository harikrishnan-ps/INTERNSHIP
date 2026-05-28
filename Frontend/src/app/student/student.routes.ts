import { Routes } from '@angular/router';
import { ShellComponent } from '../shared/shell/shell.component';
import { studentGuard } from '../guards/auth.guard';

export const studentRoutes: Routes = [
  {
    path: '',
    component: ShellComponent,
    canActivate: [studentGuard],
    children: [
      { path: 'dashboard', loadComponent: () => import('./dashboard/student-dashboard.component').then(m => m.StudentDashboardComponent) },
      { path: 'profile', loadComponent: () => import('./profile/student-profile.component').then(m => m.StudentProfileComponent) },
      { path: 'internships', loadComponent: () => import('./internships/internship-list.component').then(m => m.InternshipListComponent) },
      { path: 'internships/:id', loadComponent: () => import('./internships/internship-detail.component').then(m => m.InternshipDetailComponent) },
      { path: 'applications', loadComponent: () => import('./applications/my-applications.component').then(m => m.MyApplicationsComponent) },
      { path: 'materials', loadComponent: () => import('./materials/student-materials.component').then(m => m.StudentMaterialsComponent) },
      { path: 'feedback', loadComponent: () => import('./feedback/student-feedback.component').then(m => m.StudentFeedbackComponent) },
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
    ],
  },
];
