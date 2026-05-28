import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { AuthService } from '../../services/auth.service';
import { NotificationService } from '../../services/notification.service';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [
    CommonModule, RouterModule, ReactiveFormsModule,
    MatCardModule, MatFormFieldModule, MatInputModule,
    MatButtonModule, MatIconModule, MatProgressBarModule
  ],
  template: `
    <div class="auth-page">
      <div class="auth-bg"><div class="bg-circle c1"></div><div class="bg-circle c2"></div></div>
      <div class="auth-container">
        <div class="auth-brand">
          <div class="brand-logo"><mat-icon>school</mat-icon></div>
          <h1>InternHub</h1>
        </div>
        <mat-card class="auth-card">
          <mat-progress-bar *ngIf="loading()" mode="indeterminate" class="card-loader"></mat-progress-bar>
          <mat-card-content>
            <div class="fp-icon"><mat-icon>lock_reset</mat-icon></div>

            <div>
              <h2 class="card-title">Forgot Password?</h2>
              <p class="card-subtitle">Enter your email and we'll send you a password reset OTP.</p>

              <form [formGroup]="fpForm" (ngSubmit)="onSubmit()" class="auth-form">
                <mat-form-field appearance="outline" class="full-width">
                  <mat-label>Email Address</mat-label>
                  <input matInput type="email" formControlName="email" id="fp-email" placeholder="john@example.com">
                  <mat-icon matPrefix>email</mat-icon>
                  <mat-error *ngIf="fpForm.get('email')?.hasError('required')">Email is required</mat-error>
                  <mat-error *ngIf="fpForm.get('email')?.hasError('email')">Invalid email</mat-error>
                </mat-form-field>

                <button mat-flat-button color="primary" type="submit"
                        class="submit-btn full-width"
                        [disabled]="fpForm.invalid || loading()"
                        id="fp-submit-btn">
                  <mat-icon>send</mat-icon>
                  {{ loading() ? 'Sending...' : 'Send Reset OTP' }}
                </button>
              </form>
            </div>

            <p class="auth-link"><a routerLink="/auth/login">← Back to Login</a></p>
          </mat-card-content>
        </mat-card>
      </div>
    </div>
  `,
  styles: [`
    :host { display: block; }
    .auth-page { min-height: 100vh; background: linear-gradient(135deg, #0f0c29, #302b63, #24243e); display: flex; align-items: center; justify-content: center; position: relative; overflow: hidden; }
    .auth-bg { position: absolute; inset: 0; pointer-events: none; }
    .bg-circle { position: absolute; border-radius: 50%; background: radial-gradient(circle, rgba(102,126,234,0.15) 0%, transparent 70%); }
    .c1 { width: 500px; height: 500px; top: -150px; left: -150px; }
    .c2 { width: 400px; height: 400px; bottom: -100px; right: -100px; background: radial-gradient(circle, rgba(118,75,162,0.2) 0%, transparent 70%); }
    .auth-container { position: relative; z-index: 1; display: flex; flex-direction: column; align-items: center; gap: 24px; width: 100%; max-width: 420px; padding: 24px; }
    .auth-brand { text-align: center; color: white; }
    .brand-logo { width: 56px; height: 56px; background: linear-gradient(135deg, #667eea, #764ba2); border-radius: 16px; margin: 0 auto 12px; display: flex; align-items: center; justify-content: center; }
    .brand-logo mat-icon { font-size: 28px; width: 28px; height: 28px; color: white; }
    .auth-brand h1 { font-size: 26px; font-weight: 700; margin: 0; }
    .auth-card { width: 100%; border-radius: 20px !important; background: rgba(255,255,255,0.97) !important; box-shadow: 0 25px 50px rgba(0,0,0,0.4) !important; overflow: hidden; position: relative; }
    .card-loader { position: absolute; top: 0; left: 0; right: 0; }
    mat-card-content { padding: 32px !important; text-align: center; }
    .fp-icon { width: 64px; height: 64px; background: linear-gradient(135deg, rgba(102,126,234,0.1), rgba(118,75,162,0.1)); border-radius: 20px; display: flex; align-items: center; justify-content: center; margin: 0 auto 16px; }
    .fp-icon mat-icon { font-size: 36px; width: 36px; height: 36px; color: #667eea; }
    .card-title { font-size: 22px; font-weight: 700; margin: 0; color: #1a1a2e; }
    .card-subtitle { color: #666; font-size: 14px; margin: 8px 0 24px; }
    .auth-form { display: flex; flex-direction: column; gap: 4px; }
    .full-width { width: 100%; }
    .submit-btn { height: 48px !important; border-radius: 12px !important; font-size: 15px !important; font-weight: 600 !important; background: linear-gradient(135deg, #667eea, #764ba2) !important; margin-top: 8px; }
    .auth-link { text-align: center; margin: 16px 0 0; }
    .auth-link a { color: #667eea; text-decoration: none; font-size: 13px; }
  `]
})
export class ForgotPasswordComponent {
  private auth = inject(AuthService);
  private notify = inject(NotificationService);
  private router = inject(Router);
  private fb = inject(FormBuilder);

  loading = signal(false);

  fpForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
  });

  onSubmit(): void {
    if (this.fpForm.invalid) return;
    this.loading.set(true);
    const email = this.fpForm.value.email!;
    this.auth.forgotPassword({ email }).subscribe({
      next: () => {
        this.notify.success('Password reset OTP sent to your email!');
        this.router.navigate(['/auth/reset-password'], { queryParams: { email } });
      },
      error: () => this.loading.set(false),
      complete: () => this.loading.set(false),
    });
  }
}
