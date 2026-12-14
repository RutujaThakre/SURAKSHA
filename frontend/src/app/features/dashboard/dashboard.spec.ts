import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PLATFORM_ID } from '@angular/core';
import { Dashboard } from './dashboard';

describe('Dashboard', () => {
  let component: Dashboard;
  let fixture: ComponentFixture<Dashboard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Dashboard],
      providers: [{ provide: PLATFORM_ID, useValue: 'server' }],
    }).compileComponents();

    fixture = TestBed.createComponent(Dashboard);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('derives KPI values from the map’s filtered hotspot records', () => {
    component.visibleHotspots.set([
      {
        id: 1,
        area: 'Synthetic area A',
        city: 'Nagpur',
        district: 'Nagpur',
        state: 'Maharashtra',
        country: 'India',
        latitude: 21,
        longitude: 79,
        incidentCount: 7,
        crimeCategory: 'theft',
        severity: 'critical',
        caseStatus: 'open',
        lastReported: '2026-12-10T00:00:00Z',
      },
      {
        id: 2,
        area: 'Synthetic area B',
        city: 'Nagpur',
        district: 'Nagpur',
        state: 'Maharashtra',
        country: 'India',
        latitude: 21,
        longitude: 79,
        incidentCount: 5,
        crimeCategory: 'fraud',
        severity: 'low',
        caseStatus: 'closed',
        lastReported: '2026-12-11T00:00:00Z',
      },
    ]);

    expect(component.summaryCards().map((card) => card.value)).toEqual([12, 2, 1, 1]);
  });
});
