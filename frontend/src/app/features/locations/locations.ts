import { Component, DestroyRef, HostListener, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { catchError, from, map, mergeMap, Observable, of, toArray } from 'rxjs';
import { LocationMap } from './location-map';
import { NgSelectComponent } from '@ng-select/ng-select';
import { TranslatePipe } from '../../core/services/translate.pipe';
import { I18n } from '../../core/services/i18n';
import { FormsModule } from '@angular/forms';
import {
  InvestigationCase,
  LocationProfile,
  LocationRecord,
  isValidPoint,
} from './location.models';

interface LocationData {
  records: LocationRecord[] | null;
  profiles: LocationProfile[] | null;
  cases: InvestigationCase[] | null;
}

interface ProfileOption {
  id: string;
  name: string;
  alias: string;
  label: string;
}

@Component({
  imports: [DatePipe, LocationMap, NgSelectComponent, TranslatePipe, FormsModule],
  selector: 'app-locations',
  styleUrl: './locations.scss',
  templateUrl: './locations.html',
})
export class Locations {
  readonly records = signal<LocationRecord[]>([]);
  readonly profiles = signal<LocationProfile[]>([]);
  readonly cases = signal<InvestigationCase[]>([]);
  readonly loading = signal(true);
  readonly error = signal(false);
  readonly profileFilter = signal('all');
  readonly rangeFilter = signal('30');
  readonly selectedId = signal<string | null>(null);
  readonly fullscreenElement = signal<HTMLElement | null>(null);

  constructor(
    private readonly http: HttpClient,
    private readonly destroyRef: DestroyRef,
    readonly i18n: I18n,
  ) {
    this.load();
  }

  profileOptions(): ProfileOption[] {
    return [
      {
        id: 'all',
        name: this.i18n.text('allProfiles'),
        alias: '',
        label: this.i18n.text('allProfiles'),
      },
      ...this.profiles().map(({ id, name, alias }) => ({
        id,
        name,
        alias,
        label: `${name} · ${id}`,
      })),
    ];
  }

  searchProfiles(term: string, profile: ProfileOption): boolean {
    const query = term.trim().toLowerCase();
    return `${profile.name} ${profile.alias} ${profile.id}`.toLowerCase().includes(query);
  }

  dateRanges(): { label: string; value: string }[] {
    return [
      { label: this.i18n.text('last7'), value: '7' },
      { label: this.i18n.text('last30'), value: '30' },
      { label: this.i18n.text('last90'), value: '90' },
      { label: this.i18n.text('allDates'), value: 'all' },
    ];
  }

  filtered(): LocationRecord[] {
    const range = this.rangeFilter();
    const cutoff = range === 'all' ? 0 : Date.now() - Number(range) * 86400000;
    return this.records()
      .filter(
        (record) =>
          (this.profileFilter() === 'all' || record.profileId === this.profileFilter()) &&
          new Date(record.recordedAt).getTime() >= cutoff,
      )
      .sort(
        (a, b) => Date.parse(a.recordedAt) - Date.parse(b.recordedAt) || a.id.localeCompare(b.id),
      );
  }

  mapped(): LocationRecord[] {
    return this.filtered().filter((record) => isValidPoint(record.geoLocation));
  }

  unmapped(): number {
    return this.filtered().length - this.mapped().length;
  }

  uniqueProfiles(): number {
    return new Set(this.filtered().map((record) => record.profileId)).size;
  }

  selectedRecord(): LocationRecord | null {
    return this.filtered().find((record) => record.id === this.selectedId()) ?? null;
  }

  recent(): LocationRecord[] {
    return this.filtered().reverse();
  }

  load(): void {
    this.loading.set(true);
    this.error.set(false);
    const requests: Observable<Partial<LocationData>>[] = [
      this.http.get<LocationRecord[]>('/mock-data/location-records.json').pipe(
        map((records) => ({ records })),
        catchError(() => of({ records: null })),
      ),
      this.http.get<LocationProfile[]>('/mock-data/profiles.json').pipe(
        map((profiles) => ({ profiles })),
        catchError(() => of({ profiles: null })),
      ),
      this.http.get<InvestigationCase[]>('/mock-data/cases.json').pipe(
        map((cases) => ({ cases })),
        catchError(() => of({ cases: null })),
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
          const data = results.reduce<LocationData>(
            (current, result) => ({
              records: result.records === undefined ? current.records : result.records,
              profiles: result.profiles === undefined ? current.profiles : result.profiles,
              cases: result.cases === undefined ? current.cases : result.cases,
            }),
            { records: null, profiles: null, cases: null },
          );

          if (data.records === null) {
            this.error.set(true);
            this.loading.set(false);
            return;
          }

          this.records.set(data.records);
          this.profiles.set(data.profiles ?? []);
          this.cases.set(data.cases ?? []);
          this.selectedId.set(
            [...data.records].sort((a, b) => Date.parse(b.recordedAt) - Date.parse(a.recordedAt))[0]
              ?.id ?? null,
          );
          this.clearInvalidSelection();
          this.loading.set(false);
        },
        error: () => {
          this.error.set(true);
          this.loading.set(false);
        },
      });
  }

  select(id: string): void {
    this.selectedId.set(id);
  }
  onProfileChange(profileId: string): void {
    this.profileFilter.set(profileId);
    this.clearInvalidSelection();
  }
  onDateRangeChange(range: string): void {
    this.rangeFilter.set(range);
    this.clearInvalidSelection();
  }

  private clearInvalidSelection(): void {
    const selected = this.selectedId();
    if (selected && !this.filtered().some((record) => record.id === selected)) {
      this.selectedId.set(null);
    }
  }

  profileName(id: string): string {
    return this.profiles().find((profile) => profile.id === id)?.name ?? id;
  }
  caseTitle(id: string | null): string {
    return this.cases().find((item) => item.id === id)?.title ?? 'No associated case';
  }

  isFullscreen(element: HTMLElement): boolean {
    return this.fullscreenElement() === element;
  }

  async toggleFullscreen(element: HTMLElement): Promise<void> {
    if (!document.fullscreenEnabled) return;
    if (this.isFullscreen(element)) {
      await document.exitFullscreen();
    } else {
      await element.requestFullscreen();
    }
  }

  @HostListener('document:fullscreenchange')
  onFullscreenChange(): void {
    this.fullscreenElement.set(document.fullscreenElement as HTMLElement | null);
  }
}
