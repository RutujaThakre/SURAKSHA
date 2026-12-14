import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found',
  imports: [RouterLink],
  template:
    '<section class="not-found"><p class="code">404</p><h1>Page not found</h1><p>The page may have moved or the address may be incorrect.</p><a routerLink="/dashboard">Return to dashboard</a></section>',
  styles: [
    ':host{display:block}.not-found{max-width:560px;margin:8vh auto;padding:32px;color:var(--ct-text-primary)}.code{color:var(--ct-warning);font-weight:700;letter-spacing:.12em}.not-found h1{margin:0 0 8px;font-size:26px}.not-found>p:not(.code){color:var(--ct-text-secondary)}.not-found a{display:inline-block;margin-top:12px;color:var(--ct-primary);font-weight:600}',
  ],
})
export class NotFound {}
