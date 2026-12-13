import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { forkJoin } from 'rxjs';
import { InvestigationCase, LocationProfile, LocationRecord } from './location.models';

@Injectable({ providedIn: 'root' })
export class LocationRepository {
  private readonly http = inject(HttpClient);

  load() {
    return forkJoin({
      profiles: this.http.get<LocationProfile[]>('/mock-data/profiles.json'),
      cases: this.http.get<InvestigationCase[]>('/mock-data/cases.json'),
      records: this.http.get<LocationRecord[]>('/mock-data/location-records.json')
    });
  }
}
