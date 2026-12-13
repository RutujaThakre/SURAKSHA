import { Component, EventEmitter, Output } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';

interface NavigationItem {
  label: string;
  icon: string;
  route: string;
}

@Component({
  imports: [
    RouterLink,
    RouterLinkActive,
    MatListModule,
    MatIconModule
  ],
  selector: 'app-sidenav',
  styleUrl: './sidenav.scss',
  templateUrl: './sidenav.html',
})
export class Sidenav {
@Output() navigate = new EventEmitter<void>();

  readonly navigationItems: NavigationItem[] = [
    {
      label: 'Dashboard',
      icon: 'dashboard',
      route: '/dashboard'
    },
    {
      label: 'Criminal Directory',
      icon: 'people',
      route: '/criminals'
    },
    {
      label: 'Case Management',
      icon: 'folder_shared',
      route: '/cases'
    },
    {
      label: 'Location Intelligence',
      icon: 'location_on',
      route: '/locations'
    },
    {
      label: 'Reports & Analytics',
      icon: 'assessment',
      route: '/reports'
    }
  ];
}
