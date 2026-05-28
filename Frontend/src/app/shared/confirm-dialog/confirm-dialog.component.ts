import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

export interface ConfirmDialogData {
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  type?: 'danger' | 'warning' | 'info';
}

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatButtonModule, MatIconModule],
  template: `
    <div class="confirm-dialog">
      <div class="dialog-icon" [ngClass]="'icon-' + (data.type || 'warning')">
        <mat-icon>{{ getIcon() }}</mat-icon>
      </div>
      <h2 mat-dialog-title>{{ data.title }}</h2>
      <mat-dialog-content>
        <p>{{ data.message }}</p>
      </mat-dialog-content>
      <mat-dialog-actions align="end">
        <button mat-stroked-button (click)="onCancel()">
          {{ data.cancelLabel || 'Cancel' }}
        </button>
        <button mat-flat-button [ngClass]="'btn-' + (data.type || 'warning')" (click)="onConfirm()">
          {{ data.confirmLabel || 'Confirm' }}
        </button>
      </mat-dialog-actions>
    </div>
  `,
  styles: [`
    .confirm-dialog { padding: 8px; text-align: center; }
    .dialog-icon { display: flex; justify-content: center; margin-bottom: 16px; }
    .dialog-icon mat-icon { font-size: 48px; width: 48px; height: 48px; }
    .icon-danger mat-icon { color: #f44336; }
    .icon-warning mat-icon { color: #ff9800; }
    .icon-info mat-icon { color: #2196f3; }
    h2 { margin: 0 0 8px 0; font-size: 20px; font-weight: 600; }
    p { color: var(--mat-sys-on-surface-variant); margin: 0; }
    mat-dialog-actions { padding-bottom: 8px; gap: 8px; }
    .btn-danger { background: #f44336 !important; color: white !important; }
    .btn-warning { background: #ff9800 !important; color: white !important; }
    .btn-info { background: #2196f3 !important; color: white !important; }
  `]
})
export class ConfirmDialogComponent {
  constructor(
    public dialogRef: MatDialogRef<ConfirmDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: ConfirmDialogData
  ) {}

  getIcon(): string {
    switch (this.data.type) {
      case 'danger': return 'delete_forever';
      case 'info': return 'info';
      default: return 'warning';
    }
  }

  onConfirm(): void { this.dialogRef.close(true); }
  onCancel(): void { this.dialogRef.close(false); }
}
