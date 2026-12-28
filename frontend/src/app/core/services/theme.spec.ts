import { TestBed } from '@angular/core/testing';
import { Theme } from './theme';

describe('Theme', () => {
  let service: Theme;

  beforeEach(() => {
    sessionStorage.removeItem('crimetrack-ui-preferences');
    TestBed.configureTestingModule({});
    service = TestBed.inject(Theme);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('persists theme and accessibility preferences', () => {
    service.setTheme('dark');
    service.toggleHighContrast();
    TestBed.flushEffects();

    const saved = JSON.parse(sessionStorage.getItem('crimetrack-ui-preferences') ?? '{}') as {
      theme: string;
      highContrast: boolean;
    };
    expect(saved.theme).toBe('dark');
    expect(saved.highContrast).toBe(true);
    expect(document.documentElement.dataset['theme']).toBe('dark');
    expect(document.documentElement.classList.contains('a11y-high-contrast')).toBe(true);
  });
});
