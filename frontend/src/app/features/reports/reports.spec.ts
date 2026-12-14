import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import Highcharts from 'highcharts/esm/highcharts';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Reports } from './reports';

describe('Reports', () => {
  let component: Reports;
  let fixture: ComponentFixture<Reports>;
  let http: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Reports],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    vi.spyOn(Highcharts, 'chart').mockReturnValue({
      destroy: vi.fn(),
    } as unknown as Highcharts.Chart);
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(Reports);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    http.verify();
    vi.restoreAllMocks();
  });

  it('loads report mock data and creates four charts', () => {
    http.expectOne('/mock-data/hotspots.json').flush([]);
    http.expectOne('/mock-data/cases.json').flush([]);
    http.expectOne('/mock-data/location-records.json').flush([]);
    fixture.detectChanges();

    expect(component.loading()).toBe(false);
    expect(component.failed()).toBe(false);
    expect(Highcharts.chart).toHaveBeenCalledTimes(4);
  });
});
