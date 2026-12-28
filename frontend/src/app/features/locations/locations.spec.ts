import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { I18n } from '../../core/services/i18n';
import { LocationRecord } from './location.models';
import { Locations } from './locations';

describe('Locations', () => {
  let component: Locations;
  let fixture: ComponentFixture<Locations>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Locations],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(Locations);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('keeps location rows and the selected observation visible when switching languages', async () => {
    component.onDateRangeChange('all');
    const http = TestBed.inject(HttpTestingController);
    const record: LocationRecord = {
      id: 'REC-NEW',
      profileId: 'CT-DEMO-1001',
      caseId: null,
      recordedAt: '2026-12-08T10:00:00Z',
      locationName: 'Central District',
      geoLocation: null,
      source: 'Synthetic dataset',
      notes: '',
      mappingStatus: 'UNMAPPED',
    };
    http.expectOne('/mock-data/location-records.json').flush([record]);
    http.expectOne('/mock-data/profiles.json').flush([]);
    http.expectOne('/mock-data/cases.json').flush([]);

    const i18n = TestBed.inject(I18n);
    const page: HTMLElement = fixture.nativeElement;
    await fixture.whenStable();
    expect(page.querySelector('tbody td')?.textContent).toContain('Dec');

    for (const [language, month] of [
      ['hi', 'दिस'],
      ['mr', 'डिसें'],
      ['en', 'Dec'],
    ] as const) {
      i18n.setLanguage(language);
      await fixture.whenStable();

      expect(page.querySelector('tbody tr')?.textContent).toContain(record.id);
      expect(page.querySelector('tbody td')?.textContent).toContain(month);
      expect(page.querySelector('.detail-panel dd')?.textContent).toContain(month);
    }

    http.verify();
  });
});
