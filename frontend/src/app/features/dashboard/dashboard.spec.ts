import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PLATFORM_ID } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { By } from '@angular/platform-browser';
import { Dashboard } from './dashboard';
import { DashboardFilters } from './components/dashboard-filters/dashboard-filters';
import { Hotspot } from './models/hotspot.model';

const hotspots: Hotspot[] = [
  {
    id: 1,
    area: 'Synthetic area A',
    city: 'Nagpur',
    district: 'Nagpur',
    state: 'Maharashtra',
    country: 'India',
    latitude: 21.1458,
    longitude: 79.0882,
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
    latitude: 21.1458,
    longitude: 79.0882,
    incidentCount: 5,
    crimeCategory: 'fraud',
    severity: 'low',
    caseStatus: 'closed',
    lastReported: '2026-12-11T00:00:00Z',
  },
];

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
    component.visibleHotspots.set(hotspots);

    expect(component.summaryCards().map((card) => card.value)).toEqual([12, 2, 1, 1]);
  });
});

it('renders hotspot layers on entry and updates them when filters are applied', async () => {
  // jsdom has no canvas renderer. Keep the real Leaflet layers and stub drawing.
  const canvas = vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({
    beginPath: vi.fn(),
    arc: vi.fn(),
    fill: vi.fn(),
    fillRect: vi.fn(),
    clearRect: vi.fn(),
    drawImage: vi.fn(),
    putImageData: vi.fn(),
    createLinearGradient: () => ({ addColorStop: vi.fn() }),
    getImageData: () => ({ data: new Uint8ClampedArray(1024) }),
  } as unknown as CanvasRenderingContext2D);

  TestBed.configureTestingModule({
    imports: [Dashboard],
    providers: [provideHttpClient(), provideHttpClientTesting()],
  });
  const fixture = TestBed.createComponent(Dashboard);
  const mapWidth = vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(800);
  const mapHeight = vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(500);

  try {
    fixture.detectChanges();
    const http = TestBed.inject(HttpTestingController);
    http.expectOne('/mock-data/dashboard-filters.json').flush({
      countries: [],
      states: [],
      districtsByState: {},
      citiesByDistrict: {},
      dateRanges: ['all'],
      crimeCategories: ['theft', 'fraud'],
      severityLevels: [],
      caseStatuses: [],
    });
    http.expectOne('/mock-data/hotspots.json').flush(hotspots);
    await fixture.whenStable();

    const dashboard: HTMLElement = fixture.nativeElement;
    const cardValues = () =>
      Array.from(dashboard.querySelectorAll('.card-value'), (card) => Number(card.textContent));
    expect(cardValues()).toEqual([12, 2, 1, 1]);
    expect(dashboard.querySelector('.leaflet-heatmap-layer')).toBeTruthy();
    expect(dashboard.querySelector('.marker-cluster')?.textContent).toBe('2');

    const { componentInstance: filters } = fixture.debugElement.query(
      By.directive(DashboardFilters),
    );
    filters.updateFilter('crimeCategory', 'theft');
    dashboard.querySelector<HTMLButtonElement>('.apply-button')!.click();
    await fixture.whenStable();

    expect(cardValues()).toEqual([7, 1, 1, 1]);
    expect(dashboard.querySelector('.marker-cluster')).toBeNull();
    expect(dashboard.querySelector('.leaflet-marker-icon')).toBeTruthy();
    http.verify();
  } finally {
    fixture.destroy();
    mapWidth.mockRestore();
    mapHeight.mockRestore();
    canvas.mockRestore();
  }
});
