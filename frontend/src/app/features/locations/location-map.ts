import {
  AfterViewInit,
  Component,
  effect,
  ElementRef,
  EventEmitter,
  inject,
  Input,
  OnChanges,
  OnDestroy,
  Output,
  signal,
  SimpleChanges,
  ViewChild,
} from '@angular/core';
import * as L from 'leaflet';
import 'leaflet.markercluster';
import { LocationRecord, isValidPoint, toLeafletPoint } from './location.models';
import { Theme } from '../../core/services/theme';

@Component({
  selector: 'app-location-map',
  standalone: true,
  template:
    '<div class="map-frame"><div #mapHost class="location-map-canvas" role="application" aria-label="Map of synthetic historical location observations"></div>@if (tileUnavailable()) { <div class="tile-message" role="status">Map tiles are unavailable. The location table remains available. <button type="button" (click)="retryTiles()">Retry map</button></div> }</div>',
  styles: [
    ':host{display:block;width:100%;height:100%;min-height:0}.map-frame{position:relative;width:100%;height:100%;min-height:0}.location-map-canvas{height:100%;width:100%;border-radius:9px;background:var(--ct-background)}.tile-message{position:absolute;z-index:500;left:12px;right:12px;bottom:12px;padding:9px 12px;border:1px solid var(--ct-border);border-radius:7px;background:var(--ct-surface);color:var(--ct-text-primary);font-size:12px;box-shadow:var(--ct-shadow-sm)}.tile-message button{margin-left:8px;border:0;background:transparent;color:var(--ct-primary);font:inherit;font-weight:600;cursor:pointer}',
  ],
})
export class LocationMap implements AfterViewInit, OnChanges, OnDestroy {
  @Input() records: LocationRecord[] = [];
  @Input() selectedId: string | null = null;
  @Output() recordSelected = new EventEmitter<string>();
  @ViewChild('mapHost') private mapHost!: ElementRef<HTMLDivElement>;
  private map?: L.Map;
  private cluster?: L.MarkerClusterGroup;
  private tileLayer?: L.TileLayer;
  private resizeObserver?: ResizeObserver;
  private readonly markers = new Map<string, L.CircleMarker>();
  private ready = false;
  readonly tileUnavailable = signal(false);
  private readonly preferences = inject(Theme);
  private readonly themeEffect = effect(() => {
    this.preferences.theme();
    this.preferences.highContrast();
    if (this.ready) this.updateMarkerColors();
  });

  ngAfterViewInit(): void {
    this.map = L.map(this.mapHost.nativeElement, {
      center: [21.1458, 79.0882],
      zoom: 12,
      zoomControl: true,
    });
    this.tileLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    });
    this.tileLayer.on('tileerror', () => this.tileUnavailable.set(true));
    this.tileLayer.on('tileload', () => this.tileUnavailable.set(false));
    this.tileLayer.addTo(this.map);
    this.ready = true;
    this.renderMarkers();
    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(() => this.map?.invalidateSize({ pan: false }));
      this.resizeObserver.observe(this.mapHost.nativeElement);
    }
    requestAnimationFrame(() => this.map?.invalidateSize());
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (!this.ready) return;
    if (changes['records']) this.renderMarkers();
    else this.updateSelection();
  }

  private renderMarkers(): void {
    if (!this.map) return;
    if (this.cluster) this.map.removeLayer(this.cluster);
    this.cluster = L.markerClusterGroup({ showCoverageOnHover: false, maxClusterRadius: 42 });
    this.markers.clear();
    const points: L.LatLng[] = [];
    for (const record of this.records) {
      if (!isValidPoint(record.geoLocation)) continue;
      const point = toLeafletPoint(record.geoLocation);
      const marker = L.circleMarker(point, {
        radius: record.id === this.selectedId ? 10 : 7,
        color: '#fff',
        weight: 2,
        fillColor:
          record.id === this.selectedId
            ? this.themeColor('--ct-saffron')
            : this.themeColor('--ct-green'),
        fillOpacity: 1,
      });
      marker.bindPopup(this.createPopupContent(record));
      marker.on('click', () => this.recordSelected.emit(record.id));
      this.cluster.addLayer(marker);
      this.markers.set(record.id, marker);
      points.push(L.latLng(point));
    }
    this.cluster.addTo(this.map);
    for (const record of this.records) {
      const element = this.markers.get(record.id)?.getElement();
      if (element) this.makeMarkerAccessible(element, record);
    }
    if (points.length > 1)
      this.map.fitBounds(L.latLngBounds(points), { padding: [24, 24], maxZoom: 14 });
    else if (points.length === 1) this.map.setView(points[0], 13);
  }

  private updateSelection(): void {
    for (const [id, marker] of this.markers) {
      const selected = id === this.selectedId;
      marker.setStyle({
        fillColor: selected ? this.themeColor('--ct-saffron') : this.themeColor('--ct-green'),
      });
      marker.setRadius(selected ? 10 : 7);
    }
    const selected = this.records.find((record) => record.id === this.selectedId);
    if (selected && isValidPoint(selected.geoLocation)) {
      const [lat, lng] = toLeafletPoint(selected.geoLocation);
      this.map?.panTo([lat, lng], { animate: false });
    }
  }

  private updateMarkerColors(): void {
    for (const [id, marker] of this.markers) {
      marker.setStyle({
        fillColor:
          id === this.selectedId ? this.themeColor('--ct-saffron') : this.themeColor('--ct-green'),
      });
    }
  }

  private createPopupContent(record: LocationRecord): HTMLElement {
    const content = document.createElement('div');
    const title = document.createElement('strong');
    title.textContent = record.id;
    const location = document.createElement('p');
    location.textContent = record.locationName;
    const date = document.createElement('p');
    date.textContent = new Date(record.recordedAt).toLocaleString();
    const note = document.createElement('small');
    note.textContent = 'Synthetic historical observation';
    content.append(title, location, date, note);
    return content;
  }

  private makeMarkerAccessible(element: Element, record: LocationRecord): void {
    element.setAttribute('tabindex', '0');
    element.setAttribute('role', 'button');
    element.setAttribute(
      'aria-label',
      `${record.id}, ${record.locationName}, ${new Date(record.recordedAt).toLocaleString()}`,
    );
    element.addEventListener('keydown', (event) => {
      const keyboardEvent = event as KeyboardEvent;
      if (keyboardEvent.key === 'Enter' || keyboardEvent.key === ' ') {
        keyboardEvent.preventDefault();
        this.recordSelected.emit(record.id);
        this.markers.get(record.id)?.openPopup();
      }
    });
  }

  retryTiles(): void {
    this.tileUnavailable.set(false);
    this.tileLayer?.redraw();
  }

  private themeColor(token: string): string {
    return (
      getComputedStyle(document.documentElement).getPropertyValue(token).trim() || `var(${token})`
    );
  }

  ngOnDestroy(): void {
    this.resizeObserver?.disconnect();
    this.themeEffect.destroy();
    this.map?.remove();
    this.map = undefined;
    this.markers.clear();
  }
}
