
export interface DashboardFilters {
  country: string;
  state: string;
  district: string;
  city: string;
  dateRange: string;
  crimeCategory: string;
  severity: string;
  caseStatus: string;
}

export const DEFAULT_DASHBOARD_FILTERS: DashboardFilters = {
  country: 'India',
  state: '',
  district: '',
  city: '',
  dateRange: '30',
  crimeCategory: 'all',
  severity: 'all',
  caseStatus: 'all'
};
