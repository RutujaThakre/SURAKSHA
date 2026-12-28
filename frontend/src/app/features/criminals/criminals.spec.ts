import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { I18n } from '../../core/services/i18n';
import { Criminals } from './criminals';
import { describe, expect, it, vi } from 'vitest';

describe('Criminals', () => {
  let component: Criminals;
  let fixture: ComponentFixture<Criminals>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Criminals],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(Criminals);
    component = fixture.componentInstance;
    fixture.detectChanges();
    const http = TestBed.inject(HttpTestingController);
    http.expectOne('/mock-data/criminals-profiles.json').flush([
      {
        id: 'CT-DEMO-1001',
        name: 'Alex Morgan',
        alias: 'Alex M.',
        classification: 'MEDIUM',
        status: 'ACTIVE',
        createdAt: '2026-01-01T00:00:00Z',
      },
    ]);
    http.expectOne('/mock-data/location-records.json').flush([
      {
        id: 'REC-OLD',
        profileId: 'CT-DEMO-1001',
        caseId: null,
        recordedAt: '2026-12-01T10:00:00Z',
        locationName: 'West Zone',
        geoLocation: null,
        source: 'Synthetic dataset',
        notes: '',
        mappingStatus: 'UNMAPPED',
      },
      {
        id: 'REC-NEW',
        profileId: 'CT-DEMO-1001',
        caseId: null,
        recordedAt: '2026-12-08T10:00:00Z',
        locationName: 'Central District',
        geoLocation: null,
        source: 'Synthetic dataset',
        notes: '',
        mappingStatus: 'UNMAPPED',
      },
    ]);
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('shows the latest recorded location for each profile row', () => {
    expect(component.rows()[0].lastLocation?.id).toBe('REC-NEW');
  });

  it('keeps profile dates visible when switching languages', async () => {
    const i18n = TestBed.inject(I18n);
    const page: HTMLElement = fixture.nativeElement;
    const lastSeen = () => page.querySelector('.mat-column-lastSeen.mat-mdc-cell')?.textContent;
    await vi.waitFor(() => expect(lastSeen()).toContain('Dec'));

    for (const [language, month] of [
      ['hi', 'दिस'],
      ['mr', 'डिसें'],
      ['en', 'Dec'],
    ] as const) {
      i18n.setLanguage(language);
      await fixture.whenStable();

      expect(lastSeen()).toContain(month);
    }

    TestBed.inject(HttpTestingController).verify();
  });
});
