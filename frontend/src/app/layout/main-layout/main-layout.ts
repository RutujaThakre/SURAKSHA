import {
  Component,
  DestroyRef,
  inject,
  signal
} from '@angular/core';

import { BreakpointObserver } from '@angular/cdk/layout';
import { MatSidenavModule, MatSidenav } from '@angular/material/sidenav';
import { RouterOutlet } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Sidenav } from '../sidenav/sidenav';
import { Header } from '../header/header';
import { Footer } from '../footer/footer';

@Component({
  imports: [
    MatSidenavModule,
    RouterOutlet,
    Sidenav,
    Header,
    Footer
  ],
  selector: 'app-main-layout',
  styleUrl: './main-layout.scss',
  templateUrl: './main-layout.html',
})
export class MainLayout {
  readonly isMobile = signal(false);
  readonly drawerOpened = signal(true);

  private readonly breakpointObserver = inject(BreakpointObserver);
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    this.breakpointObserver
      .observe('(max-width: 767px)')
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(result => {
        this.isMobile.set(result.matches);
        this.drawerOpened.set(!result.matches);
      });
  }

  closeDrawerOnMobile(): void {
    if (this.isMobile()) {
      this.drawerOpened.set(false);
    }
  }

  toggleDrawer(drawer: MatSidenav): void {
    drawer.toggle();
  }
}
