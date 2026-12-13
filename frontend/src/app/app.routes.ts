
import { Routes } from '@angular/router';

export const routes: Routes = [

  // Default redirect
  {
    path: '',
    redirectTo: 'dashboard',
    pathMatch: 'full'
  },

  // Main application layout
  {
    path: '',
    loadComponent: () =>
      import('./layout/main-layout/main-layout')
        .then(m => m.MainLayout),

    children: [

      // Dashboard
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/dashboard/dashboard')
            .then(m => m.Dashboard),
        data: {
          title: 'Dashboard'
        }
      },

      // Criminal Directory
      {
        path: 'criminals',
        loadComponent: () =>
          import('./features/criminals/criminals')
            .then(m => m.Criminals),
        data: {
          title: 'Criminal Directory'
        }
      },

      // Case Management
      {
        path: 'cases',
        loadComponent: () =>
          import('./features/cases/cases')
            .then(m => m.Cases),
        data: {
          title: 'Case Management'
        }
      },

      // Location Intelligence
      {
        path: 'locations',
        loadComponent: () =>
          import('./features/locations/locations')
            .then(m => m.Locations),
        data: {
          title: 'Location Intelligence'
        }
      },

      {
        path: 'profiles/:profileId/location-history',
        loadComponent: () =>
          import('./features/locations/profile-location-history')
            .then(m => m.ProfileLocationHistory),
        data: { title: 'Profile Location History' }
      },

      // Reports & Analytics
      {
        path: 'reports',
        loadComponent: () =>
          import('./features/reports/reports')
            .then(m => m.Reports),
        data: {
          title: 'Reports & Analytics'
        }
      }
    ]
  },

  // Unknown routes
  {
    path: '**',
    redirectTo: 'dashboard'
  }
];
