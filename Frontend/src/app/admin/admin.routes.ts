import { Routes } from '@angular/router';
import { ShellComponent } from '../shared/shell/shell.component';
import { adminGuard } from '../guards/auth.guard';

export const adminRoutes: Routes = [
  {
    path: '',
    component: ShellComponent,
    canActivate: [adminGuard],
    children: [
      { path: 'dashboard', loadComponent: () => import('./dashboard/admin-dashboard.component').then(m => m.AdminDashboardComponent) },
      { path: 'internships', loadComponent: () => import('./internships/manage-internships.component').then(m => m.ManageInternshipsComponent) },
      { path: 'applications', loadComponent: () => import('./applications/manage-applications.component').then(m => m.ManageApplicationsComponent) },
      { path: 'materials', loadComponent: () => import('./materials/manage-materials.component').then(m => m.ManageMaterialsComponent) },
      { path: 'feedback', loadComponent: () => import('./feedback/manage-feedback.component').then(m => m.ManageFeedbackComponent) },
      { path: 'analytics', loadComponent: () => import('./analytics/admin-analytics.component').then(m => m.AdminAnalyticsComponent) },
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
    ],
  },
];
