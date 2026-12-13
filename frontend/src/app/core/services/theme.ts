import { Service } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { effect, inject, Injectable, signal } from '@angular/core';

export type AppTheme = 'light' | 'dark';
export type AppLanguage = 'en' | 'hi' | 'mr';
@Service()
export class Theme {
    
  private readonly document = inject(DOCUMENT);

  readonly theme = signal<AppTheme>('light');
  readonly language = signal<AppLanguage>('en');

  readonly largeText = signal(false);
  readonly highContrast = signal(false);
  readonly reducedMotion = signal(false);

  constructor() {
    effect(() => {
      const root = this.document.documentElement;

      root.setAttribute('data-theme', this.theme());

      root.classList.toggle(
        'a11y-large-text',
        this.largeText()
      );

      root.classList.toggle(
        'a11y-high-contrast',
        this.highContrast()
      );

      root.classList.toggle(
        'a11y-reduced-motion',
        this.reducedMotion()
      );
    });
  }

  toggleTheme(): void {
    this.theme.update(current =>
      current === 'light' ? 'dark' : 'light'
    );
  }

  setTheme(theme: AppTheme): void {
    this.theme.set(theme);
  }

  setLanguage(language: AppLanguage): void {
    this.language.set(language);
  }

  toggleLargeText(): void {
    this.largeText.update(value => !value);
  }

  toggleHighContrast(): void {
    this.highContrast.update(value => !value);
  }

  toggleReducedMotion(): void {
    this.reducedMotion.update(value => !value);
  }

}
