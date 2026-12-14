import { Component, DestroyRef, EventEmitter, Output, inject, signal } from '@angular/core';

import { Title } from '@angular/platform-browser';
import { Router, NavigationEnd } from '@angular/router';
import { filter, startWith } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Theme } from '../../core/services/theme';
import { I18n } from '../../core/services/i18n';
import { NgSelectComponent } from '@ng-select/ng-select';
import { TranslatePipe } from '../../core/services/translate.pipe';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';

@Component({
  imports: [
    MatToolbarModule,
    MatButtonModule,
    MatIconModule,
    MatMenuModule,
    MatTooltipModule,
    NgSelectComponent,
    TranslatePipe,
    FormsModule,
  ],
  selector: 'app-header',
  styleUrl: './header.scss',
  templateUrl: './header.html',
})
export class Header {
  @Output() menuToggle = new EventEmitter<void>();

  readonly preferences = inject(Theme);
  readonly i18n = inject(I18n);
  readonly auth = inject(AuthService);

  readonly pageTitle = signal('Dashboard');

  private readonly router = inject(Router);
  private readonly title = inject(Title);
  private readonly destroyRef = inject(DestroyRef);

  logout(): void {
    this.auth.logout();
    void this.router.navigate(['/login']);
  }

  constructor() {
    this.router.events
      .pipe(
        filter((event) => event instanceof NavigationEnd),
        startWith(null),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe(() => {
        let route = this.router.routerState.root;

        while (route.firstChild) {
          route = route.firstChild;
        }

        const title = route.snapshot?.data?.['title'] ?? 'Dashboard';
        this.pageTitle.set(title);
        this.title.setTitle(`${this.i18n.text(title)} | SURAKSHA`);
      });
  }
}
