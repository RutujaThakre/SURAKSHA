import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./features/auth/login').then((m) => m.Login),
    data: { title: 'Login' },
  },
  {
    path: '',
    redirectTo: 'dashboard',
    pathMatch: 'full',
  },
  // Main application layout
  {
    path: '',
    loadComponent: () => import('./layout/main-layout/main-layout').then((m) => m.MainLayout),
    canActivate: [authGuard],
    children: [
      {
        path: 'dashboard',
        loadComponent: () => import('./features/dashboard/dashboard').then((m) => m.Dashboard),
        data: {
          title: 'dashboard',
        },
      },
      // Criminal Directory
      {
        path: 'criminals',
        loadComponent: () => import('./features/criminals/criminals').then((m) => m.Criminals),
        data: {
          title: 'profiles',
        },
      },
      // Location Intelligence
      {
        path: 'locations',
        loadComponent: () => import('./features/locations/locations').then((m) => m.Locations),
        data: {
          title: 'locations',
        },
      },
      // Reports & Analytics
      {
        path: 'reports',
        loadComponent: () => import('./features/reports/reports').then((m) => m.Reports),
        data: {
          title: 'reports',
        },
      },
      {
        path: '**',
        loadComponent: () => import('./layout/not-found/not-found').then((m) => m.NotFound),
        data: { title: 'Page not found' },
      },
    ],
  },
];
