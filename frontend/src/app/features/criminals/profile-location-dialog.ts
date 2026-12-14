import { DatePipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { I18n } from '../../core/services/i18n';
import { TranslatePipe } from '../../core/services/translate.pipe';
import { isValidPoint } from '../locations/location.models';
import { ProfileTableRow } from './criminals';

@Component({
  selector: 'app-profile-location-dialog',
  imports: [
    DatePipe,
    MatButtonModule,
    MatCardModule,
    MatDialogModule,
    MatTableModule,
    TranslatePipe,
  ],
  templateUrl: './profile-location-dialog.html',
  styleUrl: './profile-location-dialog.scss',
})
export class ProfileLocationDialog {
  readonly data = inject<ProfileTableRow>(MAT_DIALOG_DATA);
  readonly i18n = inject(I18n);
  readonly columns = ['recordedAt', 'location', 'coordinates', 'mappingStatus'];
  private readonly dialogRef = inject(MatDialogRef<ProfileLocationDialog>);

  coordinates(): string {
    const point = this.data.lastLocation?.geoLocation;
    if (!point || !isValidPoint(point)) return '—';
    const [longitude, latitude] = point.coordinates;
    return `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`;
  }

  close(): void {
    this.dialogRef.close();
  }
}
