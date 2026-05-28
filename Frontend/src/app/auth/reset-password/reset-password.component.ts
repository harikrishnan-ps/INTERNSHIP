import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router, ActivatedRoute } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { AuthService } from '../../services/auth.service';
import { NotificationService } from '../../services/notification.service';

function passwordMatchValidator(control: AbstractControl): ValidationErrors | null {
  const p = control.get('password');
  const c = control.get('confirmPassword');
  return p && c && p.value !== c.value ? { passwordMismatch: true } : null;
}

@Component({
  selector: 'app-reset-password',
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
            <div class="rp-icon"><mat-icon>lock_reset</mat-icon></div>
            <h2 class="card-title">Reset Password</h2>
            <p class="card-subtitle">Enter the OTP and your new password below.</p>

            <form [formGroup]="rpForm" (ngSubmit)="onSubmit()" class="auth-form">
              <mat-form-field appearance="outline" class="full-width">
                <mat-label>Email Address</mat-label>
                <input matInput type="email" formControlName="email" id="rp-email" placeholder="john@example.com">
                <mat-icon matPrefix>email</mat-icon>
                <mat-error *ngIf="rpForm.get('email')?.hasError('required')">Email is required</mat-error>
                <mat-error *ngIf="rpForm.get('email')?.hasError('email')">Invalid email</mat-error>
              </mat-form-field>

              <mat-form-field appearance="outline" class="full-width">
                <mat-label>Enter OTP Code</mat-label>
                <input matInput formControlName="otpCode" placeholder="123456" maxlength="6" id="rp-otp">
                <mat-icon matPrefix>dialpad</mat-icon>
                <mat-error *ngIf="rpForm.get('otpCode')?.hasError('required')">OTP is required</mat-error>
                <mat-error *ngIf="rpForm.get('otpCode')?.hasError('pattern')">Must be 6 digits</mat-error>
              </mat-form-field>

              <div formGroupName="passwords">
                <mat-form-field appearance="outline" class="full-width">
                  <mat-label>New Password</mat-label>
                  <input matInput [type]="hide() ? 'password' : 'text'" formControlName="password" id="rp-password">
                  <mat-icon matPrefix>lock</mat-icon>
                  <button mat-icon-button matSuffix type="button" (click)="hide.set(!hide())" tabindex="-1">
                    <mat-icon>{{ hide() ? 'visibility_off' : 'visibility' }}</mat-icon>
                  </button>
                  <mat-error *ngIf="rpForm.get('passwords.password')?.hasError('required')">Password is required</mat-error>
                  <mat-error *ngIf="rpForm.get('passwords.password')?.hasError('minlength')">Minimum 6 characters</mat-error>
                </mat-form-field>

                <mat-form-field appearance="outline" class="full-width">
                  <mat-label>Confirm New Password</mat-label>
                  <input matInput [type]="hide() ? 'password' : 'text'" formControlName="confirmPassword" id="rp-confirm">
                  <mat-icon matPrefix>lock_clock</mat-icon>
                  <mat-error *ngIf="rpForm.get('passwords')?.hasError('passwordMismatch')">Passwords do not match</mat-error>
                </mat-form-field>
              </div>

              <button mat-flat-button color="primary" type="submit"
                      class="submit-btn full-width"
                      [disabled]="rpForm.invalid || loading()"
                      id="rp-submit-btn">
                <mat-icon>check_circle</mat-icon>
                {{ loading() ? 'Resetting...' : 'Reset Password' }}
              </button>
            </form>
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
    .rp-icon { width: 64px; height: 64px; background: linear-gradient(135deg, rgba(102,126,234,0.1), rgba(118,75,162,0.1)); border-radius: 20px; display: flex; align-items: center; justify-content: center; margin: 0 auto 16px; }
    .rp-icon mat-icon { font-size: 36px; width: 36px; height: 36px; color: #667eea; }
    .card-title { font-size: 22px; font-weight: 700; margin: 0; color: #1a1a2e; }
    .card-subtitle { color: #666; font-size: 14px; margin: 8px 0 24px; }
    .auth-form { display: flex; flex-direction: column; gap: 4px; }
    .full-width { width: 100%; }
    .submit-btn { height: 48px !important; border-radius: 12px !important; font-size: 15px !important; font-weight: 600 !important; background: linear-gradient(135deg, #667eea, #764ba2) !important; margin-top: 8px; }
    .auth-link { text-align: center; margin: 16px 0 0; }
    .auth-link a { color: #667eea; text-decoration: none; font-size: 13px; }
  `]
})
export class ResetPasswordComponent implements OnInit {
  private auth = inject(AuthService);
  private notify = inject(NotificationService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private fb = inject(FormBuilder);

  loading = signal(false);
  hide = signal(true);

  rpForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    otpCode: ['', [Validators.required, Validators.pattern(/^\d{6}$/)]],
    passwords: this.fb.group({
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', Validators.required],
    }, { validators: passwordMatchValidator })
  });

  ngOnInit(): void {
    const email = this.route.snapshot.queryParams['email'] || '';
    if (email) {
      this.rpForm.patchValue({ email });
    }
  }

  onSubmit(): void {
    if (this.rpForm.invalid) return;
    this.loading.set(true);
    const { email, otpCode, passwords } = this.rpForm.value;

    this.auth.resetPassword({
      email: email!,
      otpCode: otpCode!,
      newPassword: passwords!.password!,
    }).subscribe({
      next: () => {
        this.notify.success('Password reset successfully! Please sign in with your new password.');
        this.router.navigate(['/auth/login']);
      },
      error: () => this.loading.set(false),
      complete: () => this.loading.set(false),
    });
  }
}
