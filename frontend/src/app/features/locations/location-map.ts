import { AfterViewInit, Component, ElementRef, EventEmitter, Input, OnChanges, OnDestroy, Output, SimpleChanges, ViewChild } from '@angular/core';
import * as L from 'leaflet';
import 'leaflet.markercluster';
import { LocationRecord, isValidPoint, toLeafletPoint } from './location.models';

@Component({
  selector: 'app-location-map',
  standalone: true,
  template: '<div #mapHost class="location-map-canvas" role="application" aria-label="Map of synthetic historical location observations"></div>',
  styles: [':host{display:block;height:360px;min-height:220px}.location-map-canvas{height:100%;width:100%;border-radius:9px;background:var(--ct-background)}']
})
export class LocationMap implements AfterViewInit, OnChanges, OnDestroy {
  @Input() records: LocationRecord[] = [];
  @Input() selectedId: string | null = null;
  @Output() recordSelected = new EventEmitter<string>();
  @ViewChild('mapHost') private mapHost!: ElementRef<HTMLDivElement>;
  private map?: L.Map;
  private cluster?: L.MarkerClusterGroup;
  private ready = false;

  ngAfterViewInit(): void {
    this.map = L.map(this.mapHost.nativeElement, { center: [21.1458, 79.0882], zoom: 12, zoomControl: true });
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
    }).addTo(this.map);
    this.ready = true;
    this.renderMarkers();
    requestAnimationFrame(() => this.map?.invalidateSize());
  }

  ngOnChanges(_changes: SimpleChanges): void { if (this.ready) this.renderMarkers(); }

  private renderMarkers(): void {
    if (!this.map) return;
    if (this.cluster) this.map.removeLayer(this.cluster);
    this.cluster = L.markerClusterGroup({ showCoverageOnHover: false, maxClusterRadius: 42 });
    const points: L.LatLng[] = [];
    for (const record of this.records) {
      if (!isValidPoint(record.geoLocation)) continue;
      const point = toLeafletPoint(record.geoLocation);
      const marker = L.circleMarker(point, {
        radius: record.id === this.selectedId ? 10 : 7,
        color: '#fff', weight: 2,
        fillColor: record.id === this.selectedId ? '#d97706' : '#16834a', fillOpacity: 1
      });
      marker.bindPopup(`<strong>${record.id}</strong><br>${record.locationName}<br>${new Date(record.recordedAt).toLocaleString()}<br><small>Synthetic historical observation</small>`);
      marker.on('click', () => this.recordSelected.emit(record.id));
      this.cluster.addLayer(marker);
      points.push(L.latLng(point));
    }
    this.cluster.addTo(this.map);
    if (points.length > 1) this.map.fitBounds(L.latLngBounds(points), { padding: [24, 24], maxZoom: 14 });
    else if (points.length === 1) this.map.setView(points[0], 13);
  }

  ngOnDestroy(): void { this.map?.remove(); this.map = undefined; }
}
