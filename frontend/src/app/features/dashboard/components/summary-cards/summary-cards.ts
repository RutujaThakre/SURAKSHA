import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { TranslatePipe } from '../../../../core/services/translate.pipe';

export interface SummaryCard {
  title: string;
  value: number;
  icon: string;
  description: string;
  accent: 'navy' | 'saffron' | 'green' | 'red';
}

@Component({
  imports: [CommonModule, MatIconModule, TranslatePipe],
  selector: 'app-summary-cards',
  styleUrl: './summary-cards.scss',
  templateUrl: './summary-cards.html',
})
export class SummaryCards {
  @Input() cards: SummaryCard[] = [];
}
