import { Component } from '@angular/core';
import { SpinnerService } from '../../../services/loading-service/spinner-service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'spinner',
  imports: [CommonModule],
  templateUrl: './spinner.html',
  styleUrl: './spinner.css'
})
export class Spinner {
  constructor(public spinner: SpinnerService) {}
}
