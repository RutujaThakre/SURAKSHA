import { Component, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { LocationRepository } from './location.repository';
import { LocationMap } from './location-map';
import { InvestigationCase, LocationProfile, LocationRecord, isValidPoint } from './location.models';

@Component({
  imports: [DatePipe, RouterLink, LocationMap],
  selector: 'app-profile-location-history',
  templateUrl: './profile-location-history.html',
  styleUrl: './profile-location-history.scss'
})
export class ProfileLocationHistory {
  private readonly repository = inject(LocationRepository);
  private readonly route = inject(ActivatedRoute);
  readonly profileId = this.route.snapshot.paramMap.get('profileId') ?? '';
  readonly profile = signal<LocationProfile | null>(null);
  readonly records = signal<LocationRecord[]>([]);
  readonly cases = signal<InvestigationCase[]>([]);
  readonly loading = signal(true);
  readonly error = signal(false);
  readonly selectedId = signal<string | null>(null);
  readonly mapped = computed(() => this.records().filter(record => isValidPoint(record.geoLocation)));
  readonly associatedCases = computed(() => {
    const ids = new Set(this.records().map(record => record.caseId).filter((id): id is string => !!id));
    return this.cases().filter(item => ids.has(item.id));
  });
  readonly latest = computed(() => [...this.records()].sort((a,b) => Date.parse(b.recordedAt)-Date.parse(a.recordedAt) || a.id.localeCompare(b.id))[0] ?? null);

  constructor() {
    this.repository.load().subscribe({
      next: data => {
        this.profile.set(data.profiles.find(profile => profile.id === this.profileId) ?? null);
        this.records.set(data.records.filter(record => record.profileId === this.profileId).sort((a,b) => Date.parse(a.recordedAt)-Date.parse(b.recordedAt) || a.id.localeCompare(b.id)));
        this.cases.set(data.cases);
        this.selectedId.set(this.latest()?.id ?? null);
        this.loading.set(false);
      },
      error: () => { this.error.set(true); this.loading.set(false); }
    });
  }
  select(id: string): void { this.selectedId.set(id); }
  caseTitle(id: string | null): string { return this.cases().find(item => item.id === id)?.title ?? 'No associated case'; }
}
