import {
  AfterViewInit,
  Component,
  DestroyRef,
  EventEmitter,
  effect,
  ElementRef,
  EffectRef,
  HostListener,
  Inject,
  OnDestroy,
  Output,
  PLATFORM_ID,
  signal,
  ViewChild,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import * as L from 'leaflet';
import {
  HeatLayer as PluginHeatLayer,
  type HeatLatLng,
  type HeatLayerOptions as PluginHeatLayerOptions,
} from 'leaflet.heat';
import 'leaflet.markercluster';

import { GlobalFilter } from '../../../../core/services/global-filter';
import { DashboardFilter } from '../../../../core/models/global-filter.model';
import { Hotspot } from '../../models/hotspot.model';
import { Theme } from '../../../../core/services/theme';
import { TranslatePipe } from '../../../../core/services/translate.pipe';

@Component({
  imports: [TranslatePipe],
  selector: 'app-crime-hotspot-map',
  styleUrl: './crime-hotspot-map.scss',
  templateUrl: './crime-hotspot-map.html',
})
export class CrimeHotspotMap implements AfterViewInit, OnDestroy {
  @Output() visibleHotspotsChange = new EventEmitter<Hotspot[]>();
  @ViewChild('mapCard')
  private mapCard!: ElementRef<HTMLElement>;
  @ViewChild('mapContainer')
  private mapContainer!: ElementRef<HTMLDivElement>;

  private map?: L.Map;
  private tileLayer?: L.TileLayer;
  private resizeObserver?: ResizeObserver;
  private heatLayer?: L.Layer;
  private markerCluster?: L.MarkerClusterGroup;
  private layerControl?: L.Control.Layers;

  readonly tileUnavailable = signal(false);
  readonly isFullscreen = signal(false);
  readonly fullscreenError = signal(false);
  readonly dataLoading = signal(true);
  readonly dataError = signal(false);
  readonly visibleHotspots = signal<Hotspot[]>([]);
  private readonly hotspots = signal<Hotspot[]>([]);
  private readonly hasData = signal(false);
  private readonly filtersEffect: EffectRef;

  constructor(
    @Inject(PLATFORM_ID) private readonly platformId: object,
    private readonly http: HttpClient,
    private readonly globalFilterService: GlobalFilter,
    private readonly theme: Theme,
    private readonly destroyRef: DestroyRef,
  ) {
    this.filtersEffect = effect(() => {
      const filters = this.globalFilterService.appliedFilters();
      const hasData = this.hasData();
      this.theme.theme();
      this.theme.highContrast();

      if (this.map && hasData) {
        this.updateMapLayers(filters);
      }
    });
  }

  ngAfterViewInit(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    this.initializeMap();
    this.loadHotspots();

    // Ensure Leaflet calculates the correct dimensions after layout.
    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(() => this.map?.invalidateSize({ pan: false }));
      this.resizeObserver.observe(this.mapContainer.nativeElement);
    }
    requestAnimationFrame(() => this.map?.invalidateSize());
  }

  loadHotspots(): void {
    this.dataLoading.set(true);
    this.dataError.set(false);
    this.http
      .get<Hotspot[]>('/mock-data/hotspots.json')
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (hotspots) => {
          this.hotspots.set(hotspots);
          this.hasData.set(true);
          this.dataLoading.set(false);
        },
        error: () => {
          this.dataError.set(true);
          this.dataLoading.set(false);
        },
      });
  }

  toggleFullscreen(): void {
    this.fullscreenError.set(false);
    const element = this.mapCard.nativeElement;
    const request =
      document.fullscreenElement === element
        ? document.exitFullscreen?.()
        : element.requestFullscreen?.();

    if (request) {
      void request.catch(() => this.fullscreenError.set(true));
    } else {
      this.fullscreenError.set(true);
    }
  }

  @HostListener('document:fullscreenchange')
  onFullscreenChange(): void {
    this.isFullscreen.set(document.fullscreenElement === this.mapCard.nativeElement);
    requestAnimationFrame(() => this.map?.invalidateSize({ pan: false }));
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
      zoomControl: true,
    });

    this.tileLayer = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    });
    this.tileLayer.on('tileerror', () => this.tileUnavailable.set(true));
    this.tileLayer.on('tileload', () => this.tileUnavailable.set(false));
    this.tileLayer.addTo(this.map);
  }

  private updateMapLayers(filters: DashboardFilter): void {
    if (!this.map) {
      return;
    }

    // Remove previous layers before applying the new filter state.
    this.clearMapLayers();

    const filteredHotspots = this.filterHotspots(filters);

    this.visibleHotspots.set(filteredHotspots);
    this.visibleHotspotsChange.emit(filteredHotspots);

    const heatPoints: HeatLatLng[] = filteredHotspots.map(
      (hotspot) =>
        [hotspot.latitude, hotspot.longitude, Math.min(hotspot.incidentCount / 50, 1)] as [
          number,
          number,
          number,
        ],
    );

    // leaflet.heat's class declaration targets a newer Leaflet type surface than
    // this app's Leaflet 1.x runtime; the runtime layer API itself is compatible.
    const HeatLayer = PluginHeatLayer as unknown as new (
      points: HeatLatLng[],
      options: PluginHeatLayerOptions,
    ) => L.Layer;
    const heatLayer = new HeatLayer(heatPoints, {
      radius: 32,
      blur: 22,
      maxZoom: 16,
      max: 1,
      minOpacity: 0.35,
      gradient: {
        0.25: this.themeColor('--ct-green'),
        0.5: this.themeColor('--ct-saffron'),
        0.75: this.themeColor('--ct-warning'),
        1.0: this.themeColor('--ct-danger'),
      },
    });

    const markerCluster = L.markerClusterGroup({
      showCoverageOnHover: false,
      spiderfyOnMaxZoom: true,
      maxClusterRadius: 45,
      disableClusteringAtZoom: 16,
    });

    filteredHotspots.forEach((hotspot) => {
      const marker = L.marker([hotspot.latitude, hotspot.longitude], {
        icon: this.createHotspotIcon(hotspot.severity),
      });

      marker.bindPopup(this.createPopupContent(hotspot), {
        maxWidth: 250,
      });

      markerCluster.addLayer(marker);
    });

    // Both layers are visible by default.
    this.heatLayer = heatLayer;
    this.markerCluster = markerCluster;
    heatLayer.addTo(this.map);
    markerCluster.addTo(this.map);

    // Let users switch either visualization on or off.
    this.layerControl = L.control
      .layers(
        {},
        {
          'Crime intensity': heatLayer,
          'Hotspot markers': markerCluster,
        },
        { collapsed: true },
      )
      .addTo(this.map);
  }

  private clearMapLayers(): void {
    if (!this.map) return;

    if (this.heatLayer) {
      this.map.removeLayer(this.heatLayer);
    }
    if (this.markerCluster) {
      this.map.removeLayer(this.markerCluster);
    }
    if (this.layerControl) {
      this.map.removeControl(this.layerControl);
    }
  }

  private filterHotspots(filters: DashboardFilter): Hotspot[] {
    const now = new Date();

    return this.hotspots().filter((hotspot) => {
      const geographyMatches =
        this.matches(hotspot.country, filters.country) &&
        this.matches(hotspot.state, filters.state) &&
        this.matches(hotspot.district, filters.district) &&
        this.matches(hotspot.city, filters.city);

      const categoryMatches =
        filters.crimeCategory === 'all' || hotspot.crimeCategory === filters.crimeCategory;

      const severityMatches = filters.severity === 'all' || hotspot.severity === filters.severity;

      const statusMatches =
        filters.caseStatus === 'all' || hotspot.caseStatus === filters.caseStatus;

      const dateMatches = this.matchesDateRange(hotspot, filters.dateRange, now.getTime());
      return geographyMatches && categoryMatches && severityMatches && statusMatches && dateMatches;
    });
  }

  private matchesDateRange(hotspot: Hotspot, range: string, now: number): boolean {
    if (range === 'all') return true;

    const days = range === 'today' ? 1 : Number(range);
    if (!Number.isFinite(days) || days <= 0) return true;

    const cutoff = now - days * 24 * 60 * 60 * 1000;
    return Date.parse(hotspot.lastReported) >= cutoff;
  }

  private matches(actual: string, selected: string): boolean {
    return !selected || selected === 'all' || actual.toLowerCase() === selected.toLowerCase();
  }

  private createHotspotIcon(severity: string): L.DivIcon {
    const colors: Record<string, string> = {
      low: 'var(--ct-green)',
      medium: 'var(--ct-saffron)',
      high: 'var(--ct-warning)',
      critical: 'var(--ct-danger)',
    };

    const color = colors[severity] ?? 'var(--ct-primary)';

    const dot = document.createElement('span');
    dot.style.display = 'block';
    dot.style.width = '16px';
    dot.style.height = '16px';
    dot.style.borderRadius = '50%';
    dot.style.background = color;
    dot.style.border = '2px solid #fff';
    dot.style.boxShadow = '0 1px 5px rgba(0,0,0,.35)';
    return L.divIcon({
      className: '',
      html: dot,
      iconSize: [20, 20],
      iconAnchor: [10, 10],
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
      `Last reported: ${new Date(hotspot.lastReported).toLocaleDateString()}`,
    ];

    details.forEach((detail) => {
      const line = document.createElement('p');
      line.textContent = detail;
      line.style.margin = '5px 0';
      container.appendChild(line);
    });

    const note = document.createElement('small');
    note.textContent = 'Synthetic demonstration data';
    note.style.color = this.themeColor('--ct-text-secondary');
    container.appendChild(note);

    return container;
  }

  private themeColor(token: string): string {
    return getComputedStyle(document.documentElement).getPropertyValue(token).trim();
  }

  retryTiles(): void {
    this.tileUnavailable.set(false);
    this.tileLayer?.redraw();
  }

  ngOnDestroy(): void {
    this.filtersEffect.destroy();
    this.resizeObserver?.disconnect();

    if (this.map) {
      this.map.remove();
      this.map = undefined;
    }
  }
}
