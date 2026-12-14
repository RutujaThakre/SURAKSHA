import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { I18n } from './i18n';

describe('I18n', () => {
  it('provides English, Hindi, and Marathi labels and switches locale', () => {
    TestBed.configureTestingModule({});
    const i18n = TestBed.inject(I18n);

    expect(i18n.text('dashboard')).toBe('Dashboard');
    i18n.setLanguage('hi');
    expect(i18n.text('dashboard')).toBe('डैशबोर्ड');
    expect(i18n.locale()).toBe('hi-IN');
    i18n.setLanguage('mr');
    expect(i18n.text('dashboard')).toBe('डॅशबोर्ड');
    expect(i18n.locale()).toBe('mr-IN');
  });
});
