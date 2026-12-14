import { DatePipe } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, OnInit, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatTableModule } from '@angular/material/table';
import { ScrollingModule } from '@angular/cdk/scrolling';
import { forkJoin } from 'rxjs';
import { I18n } from '../../core/services/i18n';
import { TranslatePipe } from '../../core/services/translate.pipe';
import { LocationProfile, LocationRecord } from '../locations/location.models';
import { ProfileLocationDialog } from './profile-location-dialog';

export interface ProfileTableRow {
  profile: LocationProfile;
  lastLocation: LocationRecord | null;
}

@Component({
  imports: [DatePipe, MatButtonModule, MatTableModule, ScrollingModule, TranslatePipe],
  selector: 'app-criminals',
  styleUrl: './criminals.scss',
  templateUrl: './criminals.html',
})
export class Criminals implements OnInit {
  readonly rows = signal<ProfileTableRow[]>([]);
  readonly loading = signal(true);
  readonly failed = signal(false);
  readonly displayedColumns = [
    'profile',
    'alias',
    'classification',
    'status',
    'lastLocation',
    'lastSeen',
    'actions',
  ];

  readonly trackByProfileId = (_index: number, row: ProfileTableRow): string => row.profile.id;

  constructor(
    private readonly http: HttpClient,
    private readonly dialog: MatDialog,
    readonly i18n: I18n,
  ) {}

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.failed.set(false);

    forkJoin({
      profiles: this.http.get<LocationProfile[]>('/mock-data/criminals-profiles.json'),
      records: this.http.get<LocationRecord[]>('/mock-data/location-records.json'),
    }).subscribe({
      next: ({ profiles, records }) => {
        const latestLocations = new Map<string, LocationRecord>();

        for (const record of records) {
          const current = latestLocations.get(record.profileId);
          if (!current || Date.parse(record.recordedAt) > Date.parse(current.recordedAt)) {
            latestLocations.set(record.profileId, record);
          }
        }

        this.rows.set(
          profiles.map((profile) => ({
            profile,
            lastLocation: latestLocations.get(profile.id) ?? null,
          })),
        );
        this.loading.set(false);
      },
      error: () => {
        this.failed.set(true);
        this.loading.set(false);
      },
    });
  }

  showLastLocation(row: ProfileTableRow): void {
    this.dialog.open(ProfileLocationDialog, {
      data: row,
      width: '840px',
      maxWidth: 'calc(100vw - 32px)',
      ariaLabelledBy: 'last-location-title',
    });
  }
}
