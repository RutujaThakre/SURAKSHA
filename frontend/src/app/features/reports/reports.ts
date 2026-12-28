import { HttpClient } from '@angular/common/http';
import {
  AfterViewInit,
  Component,
  DestroyRef,
  ElementRef,
  effect,
  OnDestroy,
  signal,
  ViewChild,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import Highcharts from 'highcharts/esm/highcharts';
import Accessibility from 'highcharts/modules/accessibility';
import { catchError, from, map, mergeMap, Observable, of, toArray } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { I18n } from '../../core/services/i18n';
import { Theme } from '../../core/services/theme';
import { TranslatePipe } from '../../core/services/translate.pipe';
import { Hotspot } from '../dashboard/models/hotspot.model';
import { InvestigationCase, LocationRecord } from '../locations/location.models';

interface ReportsData {
  hotspots: Hotspot[] | null;
  cases: InvestigationCase[] | null;
  observations: LocationRecord[] | null;
}

@Component({
  imports: [MatButtonModule, TranslatePipe],
  selector: 'app-reports',
  styleUrl: './reports.scss',
  templateUrl: './reports.html',
})
export class Reports implements AfterViewInit, OnDestroy {
  @ViewChild('hotspotsChart') private hotspotsChart!: ElementRef<HTMLDivElement>;
  @ViewChild('severityChart') private severityChart!: ElementRef<HTMLDivElement>;
  @ViewChild('casesChart') private casesChart!: ElementRef<HTMLDivElement>;
  @ViewChild('observationsChart') private observationsChart!: ElementRef<HTMLDivElement>;

  readonly loading = signal(true);
  readonly failed = signal(false);
  readonly reportData = signal<ReportsData | null>(null);
  private charts: Highcharts.Chart[] = [];

  constructor(
    private readonly http: HttpClient,
    private readonly destroyRef: DestroyRef,
    private readonly theme: Theme,
    readonly i18n: I18n,
  ) {
    effect(() => {
      this.theme.theme();
      this.theme.highContrast();
      this.i18n.locale();

      const data = this.reportData();
      if (data) this.drawCharts(data.hotspots, data.cases, data.observations);
    });
  }

  ngAfterViewInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.failed.set(false);
    this.reportData.set({ hotspots: null, cases: null, observations: null });

    const requests: Observable<Partial<ReportsData>>[] = [
      this.http.get<Hotspot[]>('/mock-data/hotspots.json').pipe(
        map((hotspots) => ({ hotspots })),
        catchError(() => of({ hotspots: null })),
      ),
      this.http.get<InvestigationCase[]>('/mock-data/cases.json').pipe(
        map((cases) => ({ cases })),
        catchError(() => of({ cases: null })),
      ),
      this.http.get<LocationRecord[]>('/mock-data/location-records.json').pipe(
        map((observations) => ({ observations })),
        catchError(() => of({ observations: null })),
      ),
    ];

    from(requests)
      .pipe(
        mergeMap((request) => request),
        toArray(),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (results) => {
          const data = results.reduce<ReportsData>(
            (current, result) => ({
              hotspots: result.hotspots === undefined ? current.hotspots : result.hotspots,
              cases: result.cases === undefined ? current.cases : result.cases,
              observations:
                result.observations === undefined ? current.observations : result.observations,
            }),
            { hotspots: null, cases: null, observations: null },
          );
          this.reportData.set(data);
          this.failed.set(Object.values(data).some((value) => value === null));
          this.loading.set(false);
        },
        error: () => {
          this.failed.set(true);
          this.loading.set(false);
        },
      });
  }

  private drawCharts(
    hotspots: Hotspot[] | null,
    cases: InvestigationCase[] | null,
    observations: LocationRecord[] | null,
  ): void {
    this.clearCharts();
    if (hotspots) {
      this.drawHotspotsChart(hotspots);
      this.drawSeverityChart(hotspots);
    }
    if (cases) this.drawCasesChart(cases);
    if (observations) this.drawObservationsChart(observations);
  }

  private drawHotspotsChart(hotspots: Hotspot[]): void {
    const options = this.baseOptions();
    const items = [...hotspots].sort((a, b) => b.incidentCount - a.incidentCount);

    this.charts.push(
      Highcharts.chart(this.hotspotsChart.nativeElement, {
        ...options,
        chart: { ...options.chart, type: 'bar' },
        xAxis: { ...options.xAxis, categories: items.map((item) => item.area) },
        yAxis: {
          ...options.yAxis,
          title: { text: this.i18n.text('incidentsRepresented') },
        },
        legend: { enabled: false },
        series: [
          {
            type: 'bar',
            name: this.i18n.text('incidentsRepresented'),
            color: this.color('--ct-primary'),
            data: items.map((item) => item.incidentCount),
          },
        ],
      }),
    );
  }

  private drawSeverityChart(hotspots: Hotspot[]): void {
    const options = this.baseOptions();
    const categories = [...new Set(hotspots.map((item) => item.crimeCategory))].sort();
    const severities = ['low', 'medium', 'high', 'critical'];
    const colors = [
      this.color('--ct-success'),
      this.color('--ct-saffron'),
      this.color('--ct-warning'),
      this.color('--ct-danger'),
    ];

    this.charts.push(
      Highcharts.chart(this.severityChart.nativeElement, {
        ...options,
        chart: { ...options.chart, type: 'column' },
        xAxis: {
          ...options.xAxis,
          categories: categories.map((category) =>
            this.i18n.text(category[0].toUpperCase() + category.slice(1)),
          ),
        },
        yAxis: { ...options.yAxis, title: { text: this.i18n.text('areasCount') } },
        plotOptions: { column: { stacking: 'normal', borderWidth: 0 } },
        series: severities.map((severity, index) => ({
          type: 'column' as const,
          name: this.i18n.text(severity[0].toUpperCase() + severity.slice(1)),
          color: colors[index],
          data: categories.map(
            (category) =>
              hotspots.filter(
                (hotspot) => hotspot.crimeCategory === category && hotspot.severity === severity,
              ).length,
          ),
        })),
      }),
    );
  }

  private drawCasesChart(cases: InvestigationCase[]): void {
    const options = this.baseOptions();
    const colors = [
      this.color('--ct-warning'),
      this.color('--ct-primary'),
      this.color('--ct-saffron'),
      this.color('--ct-success'),
    ];
    const statuses = [
      { key: 'OPEN', label: 'Open' },
      { key: 'IN_PROGRESS', label: 'In Progress' },
      { key: 'UNDER_REVIEW', label: 'Under Review' },
      { key: 'CLOSED', label: 'Closed' },
    ];

    this.charts.push(
      Highcharts.chart(this.casesChart.nativeElement, {
        ...options,
        chart: { ...options.chart, type: 'pie' },
        plotOptions: {
          pie: {
            innerSize: '55%',
            dataLabels: { enabled: true, format: '{point.name}: {point.y}' },
          },
        },
        series: [
          {
            type: 'pie',
            name: this.i18n.text('caseRecords'),
            data: statuses.map((status, index) => ({
              name: this.i18n.text(status.label),
              y: cases.filter((item) => item.status === status.key).length,
              color: colors[index],
            })),
          },
        ],
      }),
    );
  }

  private drawObservationsChart(observations: LocationRecord[]): void {
    const options = this.baseOptions();
    const weeklyCounts = new Map<string, number>();

    for (const record of observations) {
      const date = new Date(record.recordedAt);
      date.setUTCDate(date.getUTCDate() - ((date.getUTCDay() + 6) % 7));
      const week = date.toISOString().slice(0, 10);
      weeklyCounts.set(week, (weeklyCounts.get(week) ?? 0) + 1);
    }

    const weeks = [...weeklyCounts.entries()].sort(([a], [b]) => a.localeCompare(b));
    const formatDate = new Intl.DateTimeFormat(this.i18n.locale(), {
      month: 'short',
      day: 'numeric',
      timeZone: 'UTC',
    });

    this.charts.push(
      Highcharts.chart(this.observationsChart.nativeElement, {
        ...options,
        chart: { ...options.chart, type: 'line' },
        xAxis: {
          ...options.xAxis,
          categories: weeks.map(([week]) => formatDate.format(new Date(`${week}T00:00:00Z`))),
        },
        yAxis: { ...options.yAxis, title: { text: this.i18n.text('observationCount') } },
        legend: { enabled: false },
        series: [
          {
            type: 'line',
            name: this.i18n.text('observationCount'),
            color: this.color('--ct-primary'),
            data: weeks.map(([, count]) => count),
          },
        ],
      }),
    );
  }

  private baseOptions(): Highcharts.Options {
    const textColor = this.color('--ct-text-primary');
    const gridColor = this.color('--ct-border');
    return {
      chart: { backgroundColor: 'transparent', animation: false },
      title: { text: '' },
      credits: { enabled: false },
      xAxis: { labels: { style: { color: textColor } }, lineColor: gridColor },
      yAxis: {
        min: 0,
        allowDecimals: false,
        labels: { style: { color: textColor } },
        title: { style: { color: textColor } },
        gridLineColor: gridColor,
      },
    };
  }

  private color(token: string): string {
    return getComputedStyle(document.documentElement).getPropertyValue(token).trim();
  }

  private clearCharts(): void {
    this.charts.forEach((chart) => chart.destroy());
    this.charts = [];
  }

  ngOnDestroy(): void {
    this.clearCharts();
  }
}
