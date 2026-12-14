import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-demo-unavailable',
  imports: [RouterLink],
  template: `
    <section class="notice" aria-labelledby="notice-title">
      <p class="eyebrow">CURRENT DEMO SCOPE</p>
      <h1 id="notice-title">{{ title() }}</h1>
      <p>{{ description() }}</p>
      <a routerLink="/dashboard">Return to dashboard</a>
    </section>
  `,
  styles: [
    `
      :host {
        display: block;
      }
      .notice {
        max-width: 560px;
        margin: 8vh auto;
        padding: 24px;
        border: 1px solid var(--ct-border);
        border-radius: 10px;
        background: var(--ct-surface);
        color: var(--ct-text-primary);
      }
      .notice .eyebrow {
        color: var(--ct-warning);
        font-size: 10px;
        font-weight: 700;
        letter-spacing: 0.08em;
      }
      .notice h1 {
        margin: 4px 0 8px;
        font-size: 24px;
      }
      .notice p:not(.eyebrow) {
        color: var(--ct-text-secondary);
      }
      .notice a {
        display: inline-block;
        margin-top: 8px;
        color: var(--ct-primary);
        font-weight: 600;
      }
    `,
  ],
})
export class DemoUnavailable {
  readonly title = input.required<string>();
  readonly description = input.required<string>();
}
