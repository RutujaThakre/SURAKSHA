import { Component, EventEmitter, inject, Output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GlobalFilter } from '../../../../core/services/global-filter';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import {
  DashboardFilter,
  DEFAULT_DASHBOARD_FILTERS
} from '../../models/dashboard-filter.model';

@Component({
  imports: [
    CommonModule,
    MatFormFieldModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule
  ],
  selector: 'app-dashboard-filters',
  styleUrl: './dashboard-filters.scss',
  templateUrl: './dashboard-filters.html',
})
export class DashboardFilters {
private readonly globalFilterService = inject(GlobalFilter);
  @Output() filtersApplied =
    new EventEmitter<DashboardFilter>();


  readonly filters = signal<DashboardFilter>({
    ...DEFAULT_DASHBOARD_FILTERS
  });

  readonly states = [
    'Maharashtra',
    'Gujarat',
    'Madhya Pradesh',
    'Goa',
    'Rajasthan'
  ];

  readonly districtsByState: Record<string, string[]> = {
    Maharashtra: [
      'Nagpur',
      'Pune',
      'Mumbai',
      'Nashik',
      'Amravati',
      'Wardha'
    ],
    Gujarat: [
      'Ahmedabad',
      'Surat',
      'Vadodara',
      'Rajkot'
    ],
    'Madhya Pradesh': [
      'Bhopal',
      'Indore',
      'Jabalpur',
      'Gwalior'
    ],
    Goa: [
      'North Goa',
      'South Goa'
    ],
    Rajasthan: [
      'Jaipur',
      'Jodhpur',
      'Udaipur',
      'Kota'
    ]
  };

  readonly citiesByDistrict: Record<string, string[]> = {
    Nagpur: ['Nagpur City', 'Kamptee', 'Hingna', 'Katol'],
    Pune: ['Pune City', 'Pimpri-Chinchwad', 'Baramati'],
    Mumbai: ['Mumbai City', 'Andheri', 'Bandra'],
    Nashik: ['Nashik City', 'Malegaon', 'Sinnar'],
    Amravati: ['Amravati City', 'Achalpur'],
    Wardha: ['Wardha City', 'Hinganghat'],
    Ahmedabad: ['Ahmedabad City', 'Dholka'],
    Surat: ['Surat City', 'Bardoli'],
    Vadodara: ['Vadodara City', 'Dabhoi'],
    Rajkot: ['Rajkot City', 'Gondal'],
    Bhopal: ['Bhopal City', 'Berasia'],
    Indore: ['Indore City', 'Mhow'],
    Jabalpur: ['Jabalpur City', 'Sihora'],
    Gwalior: ['Gwalior City', 'Dabra'],
    'North Goa': ['Panaji', 'Mapusa'],
    'South Goa': ['Margao', 'Vasco da Gama'],
    Jaipur: ['Jaipur City', 'Amer'],
    Jodhpur: ['Jodhpur City', 'Bilara'],
    Udaipur: ['Udaipur City', 'Fatehnagar'],
    Kota: ['Kota City', 'Ramganj Mandi']
  };

  readonly dateRanges = [
    { label: 'Today', value: '1' },
    { label: 'Last 7 Days', value: '7' },
    { label: 'Last 30 Days', value: '30' },
    { label: 'Last 90 Days', value: '90' },
    { label: 'Last 6 Months', value: '180' },
    { label: 'Last 1 Year', value: '365' },
    { label: 'All Time', value: 'all' }
  ];

  readonly crimeCategories = [
    { label: 'All Categories', value: 'all' },
    { label: 'Theft', value: 'theft' },
    { label: 'Assault', value: 'assault' },
    { label: 'Murder', value: 'murder' },
    { label: 'Fraud', value: 'fraud' },
    { label: 'Cybercrime', value: 'cybercrime' },
    { label: 'Robbery', value: 'robbery' },
    { label: 'Other', value: 'other' }
  ];

  readonly severityLevels = [
    { label: 'All Severity', value: 'all' },
    { label: 'Low', value: 'low' },
    { label: 'Medium', value: 'medium' },
    { label: 'High', value: 'high' },
    { label: 'Critical', value: 'critical' }
  ];

  readonly caseStatuses = [
    { label: 'All Statuses', value: 'all' },
    { label: 'Open', value: 'open' },
    { label: 'Under Investigation', value: 'investigation' },
    { label: 'Pending', value: 'pending' },
    { label: 'Closed', value: 'closed' }
  ];

  get districts(): string[] {
    return this.districtsByState[
      this.filters().state
    ] ?? [];
  }

  get cities(): string[] {
    return this.citiesByDistrict[
      this.filters().district
    ] ?? [];
  }

  updateFilter<K extends keyof DashboardFilter>(
    key: K,
    value: DashboardFilter[K]
  ): void {
    this.filters.update(current => ({
      ...current,
      [key]: value
    }));
  }

  onStateChange(state: string): void {
    this.filters.update(current => ({
      ...current,
      state,
      district: '',
      city: ''
    }));
  }

  onDistrictChange(district: string): void {
    this.filters.update(current => ({
      ...current,
      district,
      city: ''
    }));
  }

applyFilters(): void {
  const currentFilters = this.filters();

  this.globalFilterService.apply(currentFilters);
  this.filtersApplied.emit({ ...currentFilters });
}

  resetFilters(): void {
    this.filters.set({
      ...DEFAULT_DASHBOARD_FILTERS
    });

    this.applyFilters();
  }

}
