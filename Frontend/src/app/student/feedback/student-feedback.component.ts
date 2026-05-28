import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { FeedbackService } from '../../services/material-feedback.service';
import { NotificationService } from '../../services/notification.service';
import { FeedbackForm } from '../../models/shared.model';

@Component({
  selector: 'app-student-feedback',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule,
    MatCardModule, MatFormFieldModule, MatInputModule,
    MatButtonModule, MatIconModule, MatProgressBarModule
  ],
  template: `
    <div class="feedback-page">
      <div class="page-header">
        <h1>Portal Feedback</h1>
        <p>Share your experience and help us improve the internship portal.</p>
      </div>

      <div class="center-spinner" *ngIf="loading()">
        <mat-progress-bar mode="indeterminate"></mat-progress-bar>
      </div>

      <!-- Feedback Closed -->
      <mat-card class="closed-card" *ngIf="!loading() && !formStatus()?.isOpen">
        <mat-card-content>
          <div class="closed-icon"><mat-icon>lock</mat-icon></div>
          <h2>Feedback Form is Currently Closed</h2>
          <p>The administrator has closed feedback submissions. Please check back later.</p>
        </mat-card-content>
      </mat-card>

      <!-- Feedback Submitted -->
      <mat-card class="submitted-card" *ngIf="submitted()">
        <mat-card-content>
          <div class="submitted-icon"><mat-icon>check_circle</mat-icon></div>
          <h2>Thank You for Your Feedback!</h2>
          <p>Your response has been recorded. We appreciate your valuable suggestions.</p>
        </mat-card-content>
      </mat-card>

      <!-- Feedback Form -->
      <mat-card class="feedback-card" *ngIf="!loading() && formStatus()?.isOpen && !submitted()">
        <mat-card-content>
          <div class="form-header">
            <div class="form-header-icon"><mat-icon>rate_review</mat-icon></div>
            <div>
              <h2>Feedback Form</h2>
              <p>Please share your suggestions, questions, or issues below.</p>
            </div>
          </div>

          <form [formGroup]="feedbackForm" (ngSubmit)="onSubmit()" class="feedback-form">
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Your Feedback Message *</mat-label>
              <textarea matInput formControlName="feedbackMessage" rows="6"
                        placeholder="The portal is easy to use and very helpful..."
                        id="feedback-message"></textarea>
              <mat-error *ngIf="feedbackForm.get('feedbackMessage')?.hasError('required')">Feedback message is required</mat-error>
              <mat-error *ngIf="feedbackForm.get('feedbackMessage')?.hasError('minlength')">Minimum 10 characters required</mat-error>
            </mat-form-field>

            <button mat-flat-button color="primary" type="submit"
                    class="submit-btn"
                    [disabled]="feedbackForm.invalid || submitting()"
                    id="submit-feedback-btn">
              <mat-icon>send</mat-icon>
              {{ submitting() ? 'Submitting...' : 'Submit Feedback' }}
            </button>
          </form>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .feedback-page { max-width: 600px; margin: 0 auto; }
    .page-header { margin-bottom: 24px; }
    .page-header h1 { font-size: 24px; font-weight: 700; margin: 0 0 4px; color: #1a1a2e; }
    .page-header p { color: #666; margin: 0; }

    .closed-card, .submitted-card, .feedback-card { border-radius: 20px !important; box-shadow: 0 2px 16px rgba(0,0,0,0.07) !important; }
    mat-card-content { padding: 32px !important; }

    .closed-card mat-card-content, .submitted-card mat-card-content { text-align: center; }
    .closed-icon, .submitted-icon { width: 72px; height: 72px; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 20px; }
    .closed-icon { background: #fff3e0; }
    .closed-icon mat-icon { font-size: 40px; width: 40px; height: 40px; color: #ff9800; }
    .submitted-icon { background: #e8f5e9; }
    .submitted-icon mat-icon { font-size: 40px; width: 40px; height: 40px; color: #4caf50; }
    .closed-card h2, .submitted-card h2 { font-size: 20px; font-weight: 600; margin: 0 0 12px; color: #1a1a2e; }
    .closed-card p, .submitted-card p { color: #666; margin: 0; line-height: 1.6; }

    .form-header { display: flex; gap: 16px; margin-bottom: 24px; padding-bottom: 20px; border-bottom: 1px solid #f0f0f0; }
    .form-header-icon { width: 48px; height: 48px; background: linear-gradient(135deg, #667eea22, #764ba222); border-radius: 12px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
    .form-header-icon mat-icon { color: #667eea; }
    .form-header h2 { font-size: 18px; font-weight: 600; margin: 0 0 4px; color: #1a1a2e; }
    .form-header p { color: #666; font-size: 14px; margin: 0; }

    .feedback-form { display: flex; flex-direction: column; gap: 16px; }
    .full-width { width: 100%; }
    .submit-btn { height: 48px !important; border-radius: 12px !important; font-size: 15px !important; font-weight: 600 !important; background: linear-gradient(135deg, #667eea, #764ba2) !important; }
  `]
})
export class StudentFeedbackComponent implements OnInit {
  private feedbackService = inject(FeedbackService);
  private notify = inject(NotificationService);
  private fb = inject(FormBuilder);

  loading = signal(true);
  submitting = signal(false);
  submitted = signal(false);
  formStatus = signal<FeedbackForm | null>(null);

  feedbackForm = this.fb.group({
    feedbackMessage: ['', [Validators.required, Validators.minLength(10)]],
  });

  ngOnInit(): void {
    this.feedbackService.getStudentFeedbackStatus().subscribe({
      next: (res) => {
        if (res.success && res.data) {
          this.formStatus.set(res.data);
        }
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  onSubmit(): void {
    if (this.feedbackForm.invalid) return;
    this.submitting.set(true);
    const feedbackMessage = this.feedbackForm.value.feedbackMessage!;
    this.feedbackService.submitFeedback(feedbackMessage).subscribe({
      next: (res) => {
        if (res.success) {
          this.submitted.set(true);
          this.notify.success('Thank you! Feedback submitted.');
        }
        this.submitting.set(false);
      },
      error: () => this.submitting.set(false),
    });
  }
}
