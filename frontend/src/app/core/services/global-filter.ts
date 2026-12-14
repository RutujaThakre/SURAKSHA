import { Injectable, signal } from '@angular/core';
import { DashboardFilter, DEFAULT_DASHBOARD_FILTERS } from '../models/global-filter.model';

@Injectable({ providedIn: 'root' })
export class GlobalFilter {
  private readonly _appliedFilters = signal<DashboardFilter>({ ...DEFAULT_DASHBOARD_FILTERS });

  readonly appliedFilters = this._appliedFilters.asReadonly();

  apply(filters: DashboardFilter): void {
    this._appliedFilters.set({ ...filters });
  }

  reset(): void {
    this._appliedFilters.set({ ...DEFAULT_DASHBOARD_FILTERS });
  }
}
