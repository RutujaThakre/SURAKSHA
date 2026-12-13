import { Component, signal } from '@angular/core';
import { DashboardFilter } from './models/dashboard-filter.model';
import { DashboardFilters } from './components/dashboard-filters/dashboard-filters';
import { SummaryCards, SummaryCard } from './components/summary-cards/summary-cards';
import { MatIconModule } from '@angular/material/icon';
import { CrimeHotspotMap } from
  './components/crime-hotspot-map/crime-hotspot-map';

@Component({
  imports: [
    DashboardFilters,
    SummaryCards,
    MatIconModule,
    CrimeHotspotMap
  ],
  selector: 'app-dashboard',
  styleUrl: './dashboard.scss',
  templateUrl: './dashboard.html',
})
export class Dashboard {

  readonly appliedFilters = signal<DashboardFilter>({
    country: 'India',
    state: '',
    district: '',
    city: '',
    dateRange: '30',
    crimeCategory: 'all',
    severity: 'all',
    caseStatus: 'all'
  });

  readonly summaryCards = signal<SummaryCard[]>([
    {
      title: 'Total Incidents',
      value: 1248,
      icon: 'description',
      description: 'Recorded crime incidents',
      accent: 'navy'
    },
    {
      title: 'Crime Hotspots',
      value: 86,
      icon: 'location_on',
      description: 'Identified hotspot zones',
      accent: 'saffron'
    },
    {
      title: 'High Severity Incidents',
      value: 42,
      icon: 'warning',
      description: 'High and critical severity',
      accent: 'red'
    },
    {
      title: 'Active Cases',
      value: 312,
      icon: 'folder_open',
      description: 'Currently under investigation',
      accent: 'green'
    }
  ]);

  onFiltersApplied(filters: DashboardFilter): void {
    this.appliedFilters.set(filters);

    console.log('Applied dashboard filters:', filters);

    // Next phase:
    // Send filters to DashboardService.
    // Update KPI values and Leaflet map from the same response.
  }

  get selectedLocation(): string {
    const filters = this.appliedFilters();

    return [
      filters.city,
      filters.district,
      filters.state,
      filters.country
    ].find(Boolean) ?? 'India';
  }

}
