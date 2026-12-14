export interface DashboardFilter {
  country: string;
  state: string;
  district: string;
  city: string;
  dateRange: string;
  crimeCategory: string;
  severity: string;
  caseStatus: string;
}

export const DEFAULT_DASHBOARD_FILTERS: DashboardFilter = {
  country: 'all',
  state: 'all',
  district: 'all',
  city: 'all',
  dateRange: 'all',
  crimeCategory: 'all',
  severity: 'all',
  caseStatus: 'all',
};
