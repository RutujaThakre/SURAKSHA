import {
  AfterViewInit,
  Component,
  effect,
  ElementRef,
  inject,
  OnDestroy,
  PLATFORM_ID,
  signal,
  ViewChild
} from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';

import * as L from 'leaflet';
import 'leaflet.heat';
import 'leaflet.markercluster';

import { GlobalFilter } from '../../../../core/services/global-filter';
import { DashboardFilters } from '../../../../core/models/global-filter.model';

interface Hotspot {
  id: number;
  area: string;
  city: string;
  district: string;
  state: string;
  country: string;
  latitude: number;
  longitude: number;
  incidentCount: number;
  crimeCategory: string;
  severity: string;
  caseStatus: string;
  lastReported: Date;
}

function daysAgo(days: number): Date {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date;
}

/**
 * Demonstration data only.
 * Coordinates are approximate display points, not real incident locations.
 */
const MOCK_HOTSPOTS: Hotspot[] = [
  {
    id: 1,
    area: 'Sitabuldi',
    city: 'Nagpur',
    district: 'Nagpur',
    state: 'Maharashtra',
    country: 'India',
    latitude: 21.1458,
    longitude: 79.0882,
    incidentCount: 42,
    crimeCategory: 'theft',
    severity: 'high',
    caseStatus: 'investigation',
    lastReported: daysAgo(2)
  },
  {
    id: 2,
    area: 'Dharampeth',
    city: 'Nagpur',
    district: 'Nagpur',
    state: 'Maharashtra',
    country: 'India',
    latitude: 21.1375,
    longitude: 79.0608,
    incidentCount: 28,
    crimeCategory: 'robbery',
    severity: 'medium',
    caseStatus: 'open',
    lastReported: daysAgo(5)
  },
  {
    id: 3,
    area: 'Sadar',
    city: 'Nagpur',
    district: 'Nagpur',
    state: 'Maharashtra',
    country: 'India',
    latitude: 21.1585,
    longitude: 79.0825,
    incidentCount: 35,
    crimeCategory: 'assault',
    severity: 'high',
    caseStatus: 'pending',
    lastReported: daysAgo(8)
  },
  {
    id: 4,
    area: 'Itwari',
    city: 'Nagpur',
    district: 'Nagpur',
    state: 'Maharashtra',
    country: 'India',
    latitude: 21.1535,
    longitude: 79.1055,
    incidentCount: 19,
    crimeCategory: 'theft',
    severity: 'low',
    caseStatus: 'closed',
    lastReported: daysAgo(12)
  },
  {
    id: 5,
    area: 'Mankapur',
    city: 'Nagpur',
    district: 'Nagpur',
    state: 'Maharashtra',
    country: 'India',
    latitude: 21.1785,
    longitude: 79.0675,
    incidentCount: 24,
    crimeCategory: 'fraud',
    severity: 'medium',
    caseStatus: 'investigation',
    lastReported: daysAgo(18)
  },
  {
    id: 6,
    area: 'Manish Nagar',
    city: 'Nagpur',
    district: 'Nagpur',
    state: 'Maharashtra',
    country: 'India',
    latitude: 21.1055,
    longitude: 79.0615,
    incidentCount: 16,
    crimeCategory: 'cybercrime',
    severity: 'medium',
    caseStatus: 'open',
    lastReported: daysAgo(25)
  },
  {
    id: 7,
    area: 'Nandanvan',
    city: 'Nagpur',
    district: 'Nagpur',
    state: 'Maharashtra',
    country: 'India',
    latitude: 21.1365,
    longitude: 79.1195,
    incidentCount: 31,
    crimeCategory: 'assault',
    severity: 'critical',
    caseStatus: 'pending',
    lastReported: daysAgo(38)
  },
  {
    id: 8,
    area: 'Hingna Road',
    city: 'Nagpur',
    district: 'Nagpur',
    state: 'Maharashtra',
    country: 'India',
    latitude: 21.1125,
    longitude: 79.0355,
    incidentCount: 12,
    crimeCategory: 'fraud',
    severity: 'low',
    caseStatus: 'closed',
    lastReported: daysAgo(65)
  }
];

@Component({
  imports: [
    CommonModule
  ],
  selector: 'app-crime-hotspot-map',
  styleUrl: './crime-hotspot-map.scss',
  templateUrl: './crime-hotspot-map.html',
})
export class CrimeHotspotMap implements AfterViewInit, OnDestroy {
  @ViewChild('mapContainer')
  private mapContainer!: ElementRef<HTMLDivElement>;

  private readonly platformId = inject(PLATFORM_ID);
  private readonly globalFilterService = inject(GlobalFilter);

  private map?: L.Map;
  private heatLayer?: L.HeatLayer;
  private markerCluster?: L.MarkerClusterGroup;
  private layerControl?: L.Control.Layers;

  readonly visibleHotspots = signal<Hotspot[]>([]);
  readonly totalIncidents = signal(0);

  private readonly filtersEffect = effect(() => {
    const filters = this.globalFilterService.appliedFilters();

    if (this.map) {
      this.updateMapLayers(filters);
    }
  });

  ngAfterViewInit(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    this.initializeMap();
    this.updateMapLayers(this.globalFilterService.appliedFilters());

    // Ensure Leaflet calculates the correct dimensions after layout.
    requestAnimationFrame(() => this.map?.invalidateSize());
  }

  private initializeMap(): void {
    if (!this.mapContainer || this.map) {
      return;
    }

    // Initial view: Nagpur, Maharashtra.
    this.map = L.map(this.mapContainer.nativeElement, {
      center: [21.1458, 79.0882],
      zoom: 12,
      minZoom: 5,
      maxZoom: 18,
      zoomControl: true
    });

    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
    }).addTo(this.map);
  }

  private updateMapLayers(filters: DashboardFilters): void {
    if (!this.map) {
      return;
    }

    // Remove previous layers before applying the new filter state.
    if (this.heatLayer) {
      this.map.removeLayer(this.heatLayer);
    }

    if (this.markerCluster) {
      this.map.removeLayer(this.markerCluster);
    }

    if (this.layerControl) {
      this.map.removeControl(this.layerControl);
    }

    const filteredHotspots = this.filterHotspots(filters);

    this.visibleHotspots.set(filteredHotspots);

    this.totalIncidents.set(
      filteredHotspots.reduce(
        (total, hotspot) => total + hotspot.incidentCount,
        0
      )
    );

    const heatPoints: L.HeatLatLngTuple[] = filteredHotspots.map(
      hotspot => [
        hotspot.latitude,
        hotspot.longitude,
        Math.min(hotspot.incidentCount / 50, 1)
      ]
    );

    this.heatLayer = L.heatLayer(heatPoints, {
      radius: 32,
      blur: 22,
      maxZoom: 16,
      max: 1,
      minOpacity: 0.35,
      gradient: {
        0.25: '#138808',
        0.50: '#FF9933',
        0.75: '#F97316',
        1.00: '#DC2626'
      }
    });

    this.markerCluster = L.markerClusterGroup({
      showCoverageOnHover: false,
      spiderfyOnMaxZoom: true,
      maxClusterRadius: 45,
      disableClusteringAtZoom: 16
    });

    filteredHotspots.forEach(hotspot => {
      const marker = L.marker(
        [hotspot.latitude, hotspot.longitude],
        {
          icon: this.createHotspotIcon(hotspot.severity)
        }
      );

      marker.bindPopup(this.createPopupContent(hotspot), {
        maxWidth: 250
      });

      this.markerCluster!.addLayer(marker);
    });

    // Both layers are visible by default.
    this.heatLayer.addTo(this.map);
    this.markerCluster.addTo(this.map);

    // Let users switch either visualization on or off.
    this.layerControl = L.control.layers(
      {},
      {
        'Crime intensity': this.heatLayer,
        'Hotspot markers': this.markerCluster
      },
      { collapsed: true }
    ).addTo(this.map);
  }

  private filterHotspots(filters: DashboardFilters): Hotspot[] {
    const now = new Date();

    return MOCK_HOTSPOTS.filter(hotspot => {
      const geographyMatches =
        this.matches(hotspot.country, filters.country) &&
        this.matches(hotspot.state, filters.state) &&
        this.matches(hotspot.district, filters.district) &&
        this.matches(hotspot.city, filters.city);

      const categoryMatches =
        filters.crimeCategory === 'all' ||
        hotspot.crimeCategory === filters.crimeCategory;

      const severityMatches =
        filters.severity === 'all' ||
        hotspot.severity === filters.severity;

      const statusMatches =
        filters.caseStatus === 'all' ||
        hotspot.caseStatus === filters.caseStatus;

      let dateMatches = true;

      if (filters.dateRange !== 'all') {
        const days = filters.dateRange === 'today'
          ? 1
          : Number(filters.dateRange);

        if (Number.isFinite(days) && days > 0) {
          const cutoff = new Date(now);
          cutoff.setDate(cutoff.getDate() - days);

          dateMatches = hotspot.lastReported >= cutoff;
        }
      }

      return (
        geographyMatches &&
        categoryMatches &&
        severityMatches &&
        statusMatches &&
        dateMatches
      );
    });
  }

  private matches(actual: string, selected: string): boolean {
    return (
      !selected ||
      selected === 'all' ||
      actual.toLowerCase() === selected.toLowerCase()
    );
  }

  private createHotspotIcon(severity: string): L.DivIcon {
    const colors: Record<string, string> = {
      low: '#138808',
      medium: '#FF9933',
      high: '#F97316',
      critical: '#DC2626'
    };

    const color = colors[severity] ?? '#000080';

    return L.divIcon({
      className: '',
      html: `
        <span style="
          display:block;
          width:16px;
          height:16px;
          border-radius:50%;
          background:${color};
          border:2px solid #ffffff;
          box-shadow:0 1px 5px rgba(0,0,0,.35);
        "></span>
      `,
      iconSize: [20, 20],
      iconAnchor: [10, 10]
    });
  }

  private createPopupContent(hotspot: Hotspot): HTMLElement {
    const container = document.createElement('div');

    const title = document.createElement('strong');
    title.textContent = hotspot.area;
    container.appendChild(title);

    const details = [
      `Incidents: ${hotspot.incidentCount}`,
      `Category: ${hotspot.crimeCategory}`,
      `Severity: ${hotspot.severity}`,
      `Case status: ${hotspot.caseStatus}`,
      `Last reported: ${hotspot.lastReported.toLocaleDateString()}`
    ];

    details.forEach(detail => {
      const line = document.createElement('p');
      line.textContent = detail;
      line.style.margin = '5px 0';
      container.appendChild(line);
    });

    const note = document.createElement('small');
    note.textContent = 'Synthetic demonstration data';
    note.style.color = '#64748B';
    container.appendChild(note);

    return container;
  }

  ngOnDestroy(): void {
    this.filtersEffect.destroy();

    if (this.map) {
      this.map.remove();
      this.map = undefined;
    }
  }
}
