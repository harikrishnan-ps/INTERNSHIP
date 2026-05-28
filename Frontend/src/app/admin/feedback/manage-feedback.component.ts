import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatDividerModule } from '@angular/material/divider';
import { FeedbackService } from '../../services/material-feedback.service';
import { NotificationService } from '../../services/notification.service';
import { Feedback, FeedbackForm } from '../../models/shared.model';

@Component({
  selector: 'app-manage-feedback',
  standalone: true,
  imports: [
    CommonModule, MatCardModule, MatButtonModule, MatIconModule,
    MatProgressSpinnerModule, MatSlideToggleModule, MatDividerModule
  ],
  template: `
    <div class="manage-feedback">
      <div class="page-header">
        <h1>Feedback Management</h1>
        <p>Control the student feedback form status and view submitted feedback messages.</p>
      </div>

      <!-- Toggle Card -->
      <mat-card class="toggle-card" [class.form-open]="formStatus()?.isOpen" *ngIf="!loadingStatus()">
        <mat-card-content>
          <div class="toggle-layout">
            <div class="toggle-icon" [class.open]="formStatus()?.isOpen">
              <mat-icon>{{ formStatus()?.isOpen ? 'lock_open' : 'lock' }}</mat-icon>
            </div>
            <div class="toggle-info">
              <h2>Feedback Form is <strong>{{ formStatus()?.isOpen ? 'OPEN' : 'CLOSED' }}</strong></h2>
              <p>{{ formStatus()?.isOpen ? 'Students can currently submit portal feedback.' : 'The form is closed. Toggle to allow submissions.' }}</p>
            </div>
            <mat-slide-toggle
              [checked]="formStatus()?.isOpen || false"
              (change)="toggleForm($event.checked)"
              color="primary"
              [disabled]="toggling()"
              id="feedback-form-toggle">
            </mat-slide-toggle>
          </div>
        </mat-card-content>
      </mat-card>

      <!-- Loading spinners -->
      <div class="center-spinner" *ngIf="loading()">
        <mat-progress-spinner mode="indeterminate" diameter="40"></mat-progress-spinner>
      </div>

      <!-- Feedback List -->
      <div class="feedback-list" *ngIf="!loading()">
        <h2 class="section-title">Student Submissions ({{ feedbacks().length }})</h2>
        <mat-card class="feedback-item" *ngFor="let fb of feedbacks()" id="feedback-item-{{ fb.id }}">
          <mat-card-content>
            <div class="fb-header">
              <div class="fb-avatar">{{ getInitials(fb.studentName) }}</div>
              <div class="fb-meta">
                <span class="fb-name">{{ fb.studentName || 'Student Candidate' }}</span>
                <span class="fb-date">Submitted on {{ fb.createdAt | date:'mediumDate' }}</span>
              </div>
            </div>
            <p class="fb-message">{{ fb.feedbackMessage }}</p>
          </mat-card-content>
        </mat-card>

        <div class="empty-state" *ngIf="feedbacks().length === 0">
          <mat-icon>inbox</mat-icon>
          <p>No student feedback submitted yet.</p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .manage-feedback { max-width: 900px; margin: 0 auto; }
    .page-header { margin-bottom: 20px; }
    .page-header h1 { font-size: 24px; font-weight: 700; margin: 0 0 4px; color: #1a1a2e; }
    .page-header p { color: #666; margin: 0; }

    .toggle-card { border-radius: 18px !important; margin-bottom: 20px; border: 2px solid #e0e0e0 !important; transition: all 0.3s !important; }
    .toggle-card.form-open { border-color: #667eea66 !important; background: #fafaff !important; box-shadow: 0 4px 20px rgba(102,126,234,0.1) !important; }
    mat-card-content { padding: 20px !important; }
    .toggle-layout { display: flex; align-items: center; gap: 16px; }
    .toggle-icon { width: 52px; height: 52px; border-radius: 14px; background: #ffebee; display: flex; align-items: center; justify-content: center; flex-shrink: 0; transition: all 0.3s; }
    .toggle-icon.open { background: #e8f5e9; }
    .toggle-icon mat-icon { color: #e94560; transition: color 0.3s; }
    .toggle-icon.open mat-icon { color: #4caf50; }
    .toggle-info { flex: 1; }
    .toggle-info h2 { font-size: 16px; margin: 0 0 4px; color: #1a1a2e; }
    .toggle-info p { font-size: 13px; color: #666; margin: 0; }

    .center-spinner { display: flex; justify-content: center; padding: 60px; }
    .section-title { font-size: 18px; font-weight: 600; color: #1a1a2e; margin: 24px 0 16px; }

    .feedback-list { display: flex; flex-direction: column; gap: 12px; }
    .feedback-item { border-radius: 14px !important; border: 1px solid #f0f0f0 !important; }
    .feedback-item mat-card-content { padding: 16px !important; }
    .fb-header { display: flex; align-items: center; gap: 12px; margin-bottom: 12px; }
    .fb-avatar { width: 36px; height: 36px; background: linear-gradient(135deg, #667eea, #764ba2); border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: 700; color: white; font-size: 14px; flex-shrink: 0; }
    .fb-meta { flex: 1; }
    .fb-name { display: block; font-size: 14px; font-weight: 600; color: #1a1a2e; }
    .fb-date { font-size: 12px; color: #999; }
    .fb-message { font-size: 14px; color: #555; margin: 0; line-height: 1.6; }

    .empty-state { text-align: center; padding: 40px; color: #999; }
    .empty-state mat-icon { font-size: 48px; width: 48px; height: 48px; display: block; margin: 0 auto 12px; }
  `]
})
export class ManageFeedbackComponent implements OnInit {
  private feedbackService = inject(FeedbackService);
  private notify = inject(NotificationService);

  loading = signal(true);
  loadingStatus = signal(true);
  toggling = signal(false);
  formStatus = signal<FeedbackForm | null>(null);
  feedbacks = signal<Feedback[]>([]);

  ngOnInit(): void {
    this.loadStatus();
    this.loadFeedbacks();
  }

  loadStatus(): void {
    this.feedbackService.getFeedbackSettings().subscribe({
      next: (res) => {
        if (res.success && res.data) {
          this.formStatus.set(res.data);
        }
        this.loadingStatus.set(false);
      },
      error: () => this.loadingStatus.set(false)
    });
  }

  loadFeedbacks(): void {
    this.feedbackService.getAllFeedback().subscribe({
      next: (res) => {
        if (res.success && res.data) {
          this.feedbacks.set(res.data);
        }
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  toggleForm(open: boolean): void {
    this.toggling.set(true);
    this.feedbackService.toggleFeedbackForm(open).subscribe({
      next: (res) => {
        if (res.success && res.data) {
          this.formStatus.set(res.data);
          this.notify.success(`Feedback form has been ${open ? 'opened' : 'closed'} successfully!`);
        }
        this.toggling.set(false);
      },
      error: () => this.toggling.set(false),
    });
  }

  getInitials(name?: string): string {
    if (!name) return 'S';
    return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
  }
}
