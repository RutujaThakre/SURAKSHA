import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';

export interface SummaryCard {
  title: string;
  value: number;
  icon: string;
  description: string;
  accent: 'navy' | 'saffron' | 'green' | 'red';
}

@Component({
  imports: [
    CommonModule,
    MatIconModule
  ],
  selector: 'app-summary-cards',
  styleUrl: './summary-cards.scss',
  templateUrl: './summary-cards.html',
})
export class SummaryCards {
  
@Input() cards: SummaryCard[] = [];
}
