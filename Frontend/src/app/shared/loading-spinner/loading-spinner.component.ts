import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

@Component({
  selector: 'app-loading-spinner',
  standalone: true,
  imports: [CommonModule, MatProgressSpinnerModule],
  template: `
    <div class="spinner-overlay" [class.fullscreen]="fullscreen">
      <div class="spinner-container">
        <mat-progress-spinner
          [diameter]="diameter"
          mode="indeterminate"
          color="primary">
        </mat-progress-spinner>
        <p class="spinner-message" *ngIf="message">{{ message }}</p>
      </div>
    </div>
  `,
  styles: [`
    .spinner-overlay {
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 40px;
    }
    .spinner-overlay.fullscreen {
      position: fixed;
      top: 0; left: 0; right: 0; bottom: 0;
      background: rgba(0, 0, 0, 0.4);
      z-index: 9999;
    }
    .spinner-container { display: flex; flex-direction: column; align-items: center; gap: 16px; }
    .spinner-message { color: white; font-size: 14px; margin: 0; }
  `]
})
export class LoadingSpinnerComponent {
  @Input() fullscreen = false;
  @Input() diameter = 48;
  @Input() message = '';
}
