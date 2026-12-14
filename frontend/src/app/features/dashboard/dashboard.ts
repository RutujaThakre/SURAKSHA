import { Component, computed, signal } from '@angular/core';
import { DashboardFilters } from './components/dashboard-filters/dashboard-filters';
import { SummaryCards, SummaryCard } from './components/summary-cards/summary-cards';
import { CrimeHotspotMap } from './components/crime-hotspot-map/crime-hotspot-map';
import { Hotspot } from './models/hotspot.model';

@Component({
  imports: [DashboardFilters, SummaryCards, CrimeHotspotMap],
  selector: 'app-dashboard',
  styleUrl: './dashboard.scss',
  templateUrl: './dashboard.html',
})
export class Dashboard {
  readonly visibleHotspots = signal<Hotspot[]>([]);
  readonly summaryCards = computed<SummaryCard[]>(() => {
    const hotspots = this.visibleHotspots();
    return [
      {
        title: 'Incidents represented',
        value: hotspots.reduce((sum, item) => sum + item.incidentCount, 0),
        icon: 'description',
        description: 'Across filtered areas',
        accent: 'navy',
      },
      {
        title: 'Recorded areas',
        value: hotspots.length,
        icon: 'location_on',
        description: 'In the selected view',
        accent: 'saffron',
      },
      {
        title: 'High or critical areas',
        value: hotspots.filter((item) => item.severity === 'high' || item.severity === 'critical')
          .length,
        icon: 'warning',
        description: 'Synthetic severity labels',
        accent: 'red',
      },
      {
        title: 'Open reports',
        value: hotspots.filter((item) => item.caseStatus !== 'closed').length,
        icon: 'folder_open',
        description: 'Areas with non-closed status',
        accent: 'green',
      },
    ];
  });

  onVisibleHotspotsChange(hotspots: Hotspot[]): void {
    this.visibleHotspots.set(hotspots);
  }
}
