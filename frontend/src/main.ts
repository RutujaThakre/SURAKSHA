import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';

try {
  const stored = sessionStorage.getItem('crimetrack-ui-preferences');
  if (stored) {
    const preferences: unknown = JSON.parse(stored);
    if (typeof preferences === 'object' && preferences !== null) {
      const saved = preferences as Record<string, unknown>;
      document.documentElement.lang =
        saved['language'] === 'hi' || saved['language'] === 'mr' ? saved['language'] : 'en';
      if (saved['theme'] === 'light' || saved['theme'] === 'dark') {
        document.documentElement.dataset['theme'] = saved['theme'];
      }
      for (const [key, className] of [
        ['largeText', 'a11y-large-text'],
        ['highContrast', 'a11y-high-contrast'],
        ['reducedMotion', 'a11y-reduced-motion'],
      ] as const) {
        document.documentElement.classList.toggle(className, saved[key] === true);
      }
    }
  }
} catch {
  // Use the default dark theme if browser storage is unavailable.
}

bootstrapApplication(App, appConfig).catch((err) => console.error(err));
