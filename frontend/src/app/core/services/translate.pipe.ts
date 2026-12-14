import { Pipe, PipeTransform, inject } from '@angular/core';
import { I18n } from './i18n';

@Pipe({ name: 'tr', standalone: true, pure: false })
export class TranslatePipe implements PipeTransform {
  private readonly i18n = inject(I18n);
  transform(key: string): string {
    return this.i18n.text(key);
  }
}
