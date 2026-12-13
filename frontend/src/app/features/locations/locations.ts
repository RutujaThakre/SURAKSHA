import { Component, computed, effect, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { Router } from '@angular/router';
import { LocationRepository } from './location.repository';
import { LocationMap } from './location-map';
import { InvestigationCase, LocationProfile, LocationRecord, isValidPoint } from './location.models';

@Component({
  imports: [DatePipe, LocationMap],
  selector: 'app-locations',
  styleUrl: './locations.scss',
  templateUrl: './locations.html',
})
export class Locations {
  private readonly repository = inject(LocationRepository);
  private readonly router = inject(Router);
  readonly records = signal<LocationRecord[]>([]);
  readonly profiles = signal<LocationProfile[]>([]);
  readonly cases = signal<InvestigationCase[]>([]);
  readonly loading = signal(true);
  readonly error = signal(false);
  readonly profileFilter = signal('all');
  readonly rangeFilter = signal('30');
  readonly selectedId = signal<string | null>(null);
  readonly filtered = computed(() => {
    const range = this.rangeFilter();
    const cutoff = range === 'all' ? 0 : Date.now() - Number(range) * 86400000;
    return this.records().filter(record =>
      (this.profileFilter() === 'all' || record.profileId === this.profileFilter()) &&
      new Date(record.recordedAt).getTime() >= cutoff
    ).sort((a, b) => Date.parse(a.recordedAt) - Date.parse(b.recordedAt) || a.id.localeCompare(b.id));
  });
  readonly mapped = computed(() => this.filtered().filter(record => isValidPoint(record.geoLocation)));
  readonly unmapped = computed(() => this.filtered().length - this.mapped().length);
  readonly uniqueProfiles = computed(() => new Set(this.filtered().map(record => record.profileId)).size);
  readonly selectedRecord = computed(() => this.filtered().find(record => record.id === this.selectedId()) ?? null);
  readonly recent = computed(() => [...this.filtered()].reverse().slice(0, 5));

  constructor() {
    effect(() => {
      const selected = this.selectedId();
      if (selected && !this.filtered().some(record => record.id === selected)) this.selectedId.set(null);
    });
    this.load();
  }

  load(): void {
    this.loading.set(true); this.error.set(false);
    this.repository.load().subscribe({
      next: data => {
        this.records.set(data.records); this.profiles.set(data.profiles); this.cases.set(data.cases);
        this.selectedId.set([...data.records].sort((a,b) => Date.parse(b.recordedAt)-Date.parse(a.recordedAt))[0]?.id ?? null);
        this.loading.set(false);
      },
      error: () => { this.error.set(true); this.loading.set(false); }
    });
  }

  select(id: string): void { this.selectedId.set(id); }
  onProfileChange(profileId: string): void {
    this.profileFilter.set(profileId);
    if (profileId !== 'all') void this.router.navigate(['/profiles', profileId, 'location-history']);
  }
  profileName(id: string): string { return this.profiles().find(profile => profile.id === id)?.name ?? id; }
  caseTitle(id: string | null): string { return this.cases().find(item => item.id === id)?.title ?? 'No associated case'; }
}
