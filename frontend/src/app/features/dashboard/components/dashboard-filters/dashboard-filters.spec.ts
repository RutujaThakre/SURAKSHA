import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DashboardFilters } from './dashboard-filters';
import { describe, expect, it } from 'vitest';
import { GlobalFilter } from '../../../../core/services/global-filter';
import { DEFAULT_DASHBOARD_FILTERS } from '../../../../core/models/global-filter.model';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';

describe('DashboardFilters', () => {
  let component: DashboardFilters;
  let fixture: ComponentFixture<DashboardFilters>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DashboardFilters],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(DashboardFilters);
    component = fixture.componentInstance;
    fixture.detectChanges();
    TestBed.inject(HttpTestingController)
      .expectOne('/mock-data/dashboard-filters.json')
      .flush({
        countries: ['India'],
        states: ['Maharashtra', 'Gujarat'],
        districtsByState: { Maharashtra: ['Nagpur'], Gujarat: [] },
        citiesByDistrict: { Nagpur: ['Nagpur City'] },
        dateRanges: ['all'],
        crimeCategories: [],
        severityLevels: [],
        caseStatuses: [],
      });
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('starts with every dashboard filter set to All', () => {
    expect(component.filters()).toEqual(DEFAULT_DASHBOARD_FILTERS);
    expect(component.states[0].value).toBe('all');
    expect(component.districts[0].value).toBe('all');
    expect(component.cities[0].value).toBe('all');
    expect(component.dateRanges.at(-1)?.value).toBe('all');
  });

  it('resets dependent selections when the parent area changes and applies selections', () => {
    component.onStateChange('Maharashtra');
    component.onDistrictChange('Nagpur');
    component.updateFilter('city', 'Nagpur City');

    component.onStateChange('Gujarat');

    expect(component.filters()).toMatchObject({
      state: 'Gujarat',
      district: 'all',
      city: 'all',
    });

    component.applyFilters();
    expect(TestBed.inject(GlobalFilter).appliedFilters()).toEqual(component.filters());
  });
});
