import { Component, EventEmitter, Output } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { TranslatePipe } from '../../core/services/translate.pipe';

interface NavigationItem {
  labelKey: string;
  icon: string;
  route: string;
}

@Component({
  imports: [RouterLink, RouterLinkActive, MatListModule, MatIconModule, TranslatePipe],
  selector: 'app-sidenav',
  styleUrl: './sidenav.scss',
  templateUrl: './sidenav.html',
})
export class Sidenav {
  @Output() navigate = new EventEmitter<void>();

  readonly navigationItems: NavigationItem[] = [
    {
      labelKey: 'dashboard',
      icon: 'dashboard',
      route: '/dashboard',
    },
    {
      labelKey: 'profiles',
      icon: 'people',
      route: '/criminals',
    },
    {
      labelKey: 'locations',
      icon: 'location_on',
      route: '/locations',
    },
    {
      labelKey: 'reports',
      icon: 'assessment',
      route: '/reports',
    },
  ];
}
