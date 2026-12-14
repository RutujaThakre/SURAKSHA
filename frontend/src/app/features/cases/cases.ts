import { Component } from '@angular/core';
import { DemoUnavailable } from '../../layout/demo-unavailable/demo-unavailable';

@Component({
  imports: [DemoUnavailable],
  selector: 'app-cases',
  styleUrl: './cases.scss',
  templateUrl: './cases.html',
})
export class Cases {}
