import { HttpClient } from '@angular/common/http';
import { ChangeDetectorRef, Component, OnInit, signal } from '@angular/core';
import { GlobalFilter } from '../../../../core/services/global-filter';
import { NgSelectComponent } from '@ng-select/ng-select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { TranslatePipe } from '../../../../core/services/translate.pipe';
import { FormsModule } from '@angular/forms';
import { I18n } from '../../../../core/services/i18n';
import {
  DashboardFilter,
  DEFAULT_DASHBOARD_FILTERS,
} from '../../../../core/models/global-filter.model';

interface DashboardFilterData {
  countries: string[];
  states: string[];
  districtsByState: Record<string, string[]>;
  citiesByDistrict: Record<string, string[]>;
  dateRanges: string[];
  crimeCategories: string[];
  severityLevels: string[];
  caseStatuses: { label: string; value: string }[];
}

interface FilterOption {
  label: string;
  value: string;
}

const DATE_RANGE_LABELS: Record<string, string> = {
  '1': 'today',
  '7': 'last7',
  '30': 'last30',
  '90': 'last90',
  '180': 'last6Months',
  '365': 'lastYear',
  all: 'allTime',
};

@Component({
  imports: [NgSelectComponent, MatButtonModule, MatIconModule, TranslatePipe, FormsModule],
  selector: 'app-dashboard-filters',
  styleUrl: './dashboard-filters.scss',
  templateUrl: './dashboard-filters.html',
})
export class DashboardFilters implements OnInit {
  filterData: DashboardFilterData | null = null;
  filterDataError = false;
  readonly filters = signal<DashboardFilter>({
    ...DEFAULT_DASHBOARD_FILTERS,
  });

  countries: FilterOption[] = [];
  states: FilterOption[] = [];
  districts: FilterOption[] = [];
  cities: FilterOption[] = [];
  dateRanges: FilterOption[] = [];
  crimeCategories: FilterOption[] = [];
  severityLevels: FilterOption[] = [];
  caseStatuses: FilterOption[] = [];

  constructor(
    private readonly http: HttpClient,
    private readonly globalFilterService: GlobalFilter,
    private readonly i18n: I18n,
    private readonly changeDetector: ChangeDetectorRef,
  ) {
    this.setDefaultOptions();
  }

  ngOnInit(): void {
    this.http.get<DashboardFilterData>('/mock-data/dashboard-filters.json').subscribe({
      next: (data) => {
        this.filterData = data;
        this.countries = [this.option('allCountries', 'all'), ...this.toOptions(data.countries)];
        this.states = [this.option('allStates', 'all'), ...this.toOptions(data.states)];
        this.dateRanges = data.dateRanges.map((value) => ({
          label: this.i18n.text(DATE_RANGE_LABELS[value] ?? value),
          value,
        }));
        this.crimeCategories = [
          this.option('allCategories', 'all'),
          ...data.crimeCategories.map((category) => ({
            label: this.i18n.text(category),
            value: category.toLowerCase(),
          })),
        ];
        this.severityLevels = [
          this.option('allSeverity', 'all'),
          ...data.severityLevels.map((severity) => ({
            label: this.i18n.text(severity),
            value: severity.toLowerCase(),
          })),
        ];
        this.caseStatuses = [
          this.option('allStatuses', 'all'),
          ...data.caseStatuses.map(({ label, value }) => ({
            label: this.i18n.text(label),
            value,
          })),
        ];
        this.updateLocationOptions();
        this.changeDetector.markForCheck();
      },
      error: () => {
        this.filterDataError = true;
        this.changeDetector.markForCheck();
      },
    });
  }

  private setDefaultOptions(): void {
    this.countries = [this.option('allCountries', 'all')];
    this.states = [this.option('allStates', 'all')];
    this.districts = [this.option('allDistricts', 'all')];
    this.cities = [this.option('allCities', 'all')];
    this.dateRanges = [this.option('allTime', 'all')];
    this.crimeCategories = [this.option('allCategories', 'all')];
    this.severityLevels = [this.option('allSeverity', 'all')];
    this.caseStatuses = [this.option('allStatuses', 'all')];
  }

  private option(label: string, value: string): FilterOption {
    return { label: this.i18n.text(label), value };
  }

  private toOptions(values: string[]): FilterOption[] {
    return values.map((value) => ({ label: value, value }));
  }

  private updateLocationOptions(): void {
    const data = this.filterData;
    const { state, district } = this.filters();
    this.districts = [
      this.option('allDistricts', 'all'),
      ...this.toOptions(state === 'all' ? [] : (data?.districtsByState[state] ?? [])),
    ];
    this.cities = [
      this.option('allCities', 'all'),
      ...this.toOptions(district === 'all' ? [] : (data?.citiesByDistrict[district] ?? [])),
    ];
  }

  updateFilter<K extends keyof DashboardFilter>(key: K, value: DashboardFilter[K]): void {
    this.filters.update((current) => ({
      ...current,
      [key]: value,
    }));
  }

  onStateChange(state: string): void {
    this.filters.update((current) => ({
      ...current,
      state,
      district: 'all',
      city: 'all',
    }));
    this.updateLocationOptions();
  }

  onDistrictChange(district: string): void {
    this.filters.update((current) => ({
      ...current,
      district,
      city: 'all',
    }));
    this.updateLocationOptions();
  }

  applyFilters(): void {
    
    const currentFilters = this.filters();

    this.globalFilterService.apply(currentFilters);
  }

  resetFilters(): void {
    this.filters.set({
      ...DEFAULT_DASHBOARD_FILTERS,
    });
    this.updateLocationOptions();

    this.applyFilters();
  }
}
