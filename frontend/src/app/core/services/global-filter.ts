import { Service, signal } from '@angular/core';
import { DashboardFilters, DEFAULT_DASHBOARD_FILTERS } from '../models/global-filter.model';

@Service()
export class GlobalFilter {
    private readonly _appliedFilters =
    signal<DashboardFilters>({ ...DEFAULT_DASHBOARD_FILTERS });

  readonly appliedFilters = this._appliedFilters.asReadonly();

  apply(filters: DashboardFilters): void {
    this._appliedFilters.set({ ...filters });
  }

  reset(): void {
    this._appliedFilters.set({ ...DEFAULT_DASHBOARD_FILTERS });
  }
}
