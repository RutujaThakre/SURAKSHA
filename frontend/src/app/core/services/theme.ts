import { DOCUMENT } from '@angular/common';
import { effect, inject, Injectable, signal } from '@angular/core';

export type AppTheme = 'light' | 'dark';
export type AppLanguage = 'en' | 'hi' | 'mr';

interface ThemePreferences {
  theme: AppTheme;
  largeText: boolean;
  highContrast: boolean;
  reducedMotion: boolean;
  language: AppLanguage;
}

const PREFERENCES_KEY = 'crimetrack-ui-preferences';

@Injectable({ providedIn: 'root' })
export class Theme {
  private readonly document = inject(DOCUMENT);
  private readonly savedPreferences = this.readPreferences();

  readonly theme = signal<AppTheme>(this.savedPreferences.theme);
  readonly largeText = signal(this.savedPreferences.largeText);
  readonly highContrast = signal(this.savedPreferences.highContrast);
  readonly reducedMotion = signal(this.savedPreferences.reducedMotion);
  readonly language = signal<AppLanguage>(this.savedPreferences.language);

  constructor() {
    effect(() => {
      const root = this.document.documentElement;

      root.setAttribute('data-theme', this.theme());
      root.classList.toggle('a11y-large-text', this.largeText());
      root.classList.toggle('a11y-high-contrast', this.highContrast());
      root.classList.toggle('a11y-reduced-motion', this.reducedMotion());
      root.lang = this.language();

      try {
        this.document.defaultView?.sessionStorage.setItem(
          PREFERENCES_KEY,
          JSON.stringify({
            theme: this.theme(),
            largeText: this.largeText(),
            highContrast: this.highContrast(),
            reducedMotion: this.reducedMotion(),
            language: this.language(),
          } satisfies ThemePreferences),
        );
      } catch {
        // Preferences remain available for the current session when storage is blocked.
      }
    });
  }

  private readPreferences(): ThemePreferences {
    const defaults: ThemePreferences = {
      theme: 'dark',
      largeText: false,
      highContrast: false,
      reducedMotion: false,
      language: 'en',
    };
    try {
      const saved: unknown = JSON.parse(
        this.document.defaultView?.sessionStorage.getItem(PREFERENCES_KEY) ?? 'null',
      );
      if (typeof saved !== 'object' || saved === null) return defaults;
      const value = saved as Partial<ThemePreferences>;
      return {
        theme: value.theme === 'light' ? 'light' : 'dark',
        largeText: value.largeText === true,
        highContrast: value.highContrast === true,
        reducedMotion: value.reducedMotion === true,
        language: value.language === 'hi' || value.language === 'mr' ? value.language : 'en',
      };
    } catch {
      return defaults;
    }
  }

  toggleTheme(): void {
    this.theme.update((current) => (current === 'light' ? 'dark' : 'light'));
  }

  setTheme(theme: AppTheme): void {
    this.theme.set(theme);
  }

  setLanguage(language: AppLanguage): void {
    this.language.set(language);
  }

  toggleLargeText(): void {
    this.largeText.update((value) => !value);
  }

  toggleHighContrast(): void {
    this.highContrast.update((value) => !value);
  }

  toggleReducedMotion(): void {
    this.reducedMotion.update((value) => !value);
  }
}
