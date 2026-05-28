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
import { MatCheckboxModule } from '@angular/material/checkbox';
import { AuthService } from '../../services/auth.service';
import { NotificationService } from '../../services/notification.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule, RouterModule, ReactiveFormsModule,
    MatCardModule, MatFormFieldModule, MatInputModule,
    MatButtonModule, MatIconModule, MatProgressBarModule, MatCheckboxModule
  ],
  template: `
    <div class="auth-page">
      <div class="auth-bg">
        <div class="bg-circle c1"></div>
        <div class="bg-circle c2"></div>
        <div class="bg-circle c3"></div>
      </div>

      <div class="auth-container">
        <div class="auth-brand">
          <div class="brand-logo">
            <mat-icon>school</mat-icon>
          </div>
          <h1>InternHub</h1>
          <p>Your gateway to professional internships</p>
        </div>

        <mat-card class="auth-card">
          <mat-progress-bar *ngIf="loading()" mode="indeterminate" class="card-loader"></mat-progress-bar>
          <mat-card-content>
            <h2 class="card-title">Welcome Back</h2>
            <p class="card-subtitle">Sign in to your student account</p>

            <form [formGroup]="loginForm" (ngSubmit)="onSubmit()" class="auth-form">
              <mat-form-field appearance="outline" class="full-width">
                <mat-label>Email Address</mat-label>
                <input matInput type="email" formControlName="email" placeholder="student@college.edu" id="login-email">
                <mat-icon matPrefix>email</mat-icon>
                <mat-error *ngIf="loginForm.get('email')?.hasError('required')">Email is required</mat-error>
                <mat-error *ngIf="loginForm.get('email')?.hasError('email')">Invalid email format</mat-error>
              </mat-form-field>

              <mat-form-field appearance="outline" class="full-width">
                <mat-label>Password</mat-label>
                <input matInput [type]="hidePass() ? 'password' : 'text'" formControlName="password" id="login-password">
                <mat-icon matPrefix>lock</mat-icon>
                <button mat-icon-button matSuffix type="button" (click)="hidePass.set(!hidePass())">
                  <mat-icon>{{ hidePass() ? 'visibility_off' : 'visibility' }}</mat-icon>
                </button>
                <mat-error *ngIf="loginForm.get('password')?.hasError('required')">Password is required</mat-error>
              </mat-form-field>

              <div class="form-row">
                <mat-checkbox formControlName="rememberMe" color="primary">Remember me</mat-checkbox>
                <a routerLink="/auth/forgot-password" class="forgot-link">Forgot password?</a>
              </div>

              <button mat-flat-button color="primary" type="submit"
                      class="submit-btn full-width"
                      [disabled]="loginForm.invalid || loading()"
                      id="login-submit-btn">
                <mat-icon *ngIf="!loading()">login</mat-icon>
                {{ loading() ? 'Signing in...' : 'Sign In' }}
              </button>
            </form>

            <div class="divider"><span>or</span></div>

            <p class="auth-link">
              Don't have an account?
              <a routerLink="/auth/register">Create Account</a>
            </p>
            <p class="auth-link admin-link">
              <a routerLink="/auth/admin-login">
                <mat-icon>admin_panel_settings</mat-icon>
                Admin Login
              </a>
            </p>
          </mat-card-content>
        </mat-card>
      </div>
    </div>
  `,
  styles: [`
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap');
    :host { display: block; font-family: 'Inter', sans-serif; }

    .auth-page {
      min-height: 100vh;
      background: linear-gradient(135deg, #0f0c29 0%, #302b63 50%, #24243e 100%);
      display: flex; align-items: center; justify-content: center;
      position: relative; overflow: hidden;
    }
    .auth-bg { position: absolute; inset: 0; overflow: hidden; pointer-events: none; }
    .bg-circle {
      position: absolute; border-radius: 50%;
      background: radial-gradient(circle, rgba(102,126,234,0.15) 0%, transparent 70%);
    }
    .c1 { width: 600px; height: 600px; top: -200px; left: -200px; }
    .c2 { width: 400px; height: 400px; bottom: -100px; right: -100px; background: radial-gradient(circle, rgba(118,75,162,0.2) 0%, transparent 70%); }
    .c3 { width: 300px; height: 300px; top: 50%; left: 60%; background: radial-gradient(circle, rgba(167,139,250,0.1) 0%, transparent 70%); }

    .auth-container {
      position: relative; z-index: 1;
      display: flex; flex-direction: column; align-items: center; gap: 24px;
      width: 100%; max-width: 420px; padding: 24px;
    }

    .auth-brand { text-align: center; color: white; }
    .brand-logo {
      width: 64px; height: 64px;
      background: linear-gradient(135deg, #667eea, #764ba2);
      border-radius: 18px; margin: 0 auto 12px;
      display: flex; align-items: center; justify-content: center;
      box-shadow: 0 8px 24px rgba(102,126,234,0.4);
    }
    .brand-logo mat-icon { font-size: 32px; width: 32px; height: 32px; color: white; }
    .auth-brand h1 { font-size: 28px; font-weight: 700; margin: 0; letter-spacing: -0.5px; }
    .auth-brand p { color: rgba(255,255,255,0.6); margin: 4px 0 0; font-size: 14px; }

    .auth-card {
      width: 100%;
      border-radius: 20px !important;
      background: rgba(255,255,255,0.95) !important;
      backdrop-filter: blur(20px);
      box-shadow: 0 25px 50px rgba(0,0,0,0.4) !important;
      overflow: hidden;
    }
    .card-loader { position: absolute; top: 0; left: 0; right: 0; }
    mat-card-content { padding: 32px !important; }

    .card-title { font-size: 22px; font-weight: 700; margin: 0; color: #1a1a2e; }
    .card-subtitle { color: #666; font-size: 14px; margin: 4px 0 24px; }

    .auth-form { display: flex; flex-direction: column; gap: 4px; }
    .full-width { width: 100%; }

    .form-row {
      display: flex; align-items: center; justify-content: space-between;
      margin: 4px 0 8px;
    }
    .forgot-link { color: #667eea; text-decoration: none; font-size: 13px; font-weight: 500; }
    .forgot-link:hover { text-decoration: underline; }

    .submit-btn {
      height: 48px !important;
      border-radius: 12px !important;
      font-size: 15px !important;
      font-weight: 600 !important;
      background: linear-gradient(135deg, #667eea, #764ba2) !important;
      margin-top: 8px;
      box-shadow: 0 4px 15px rgba(102,126,234,0.4) !important;
      transition: all 0.2s !important;
    }
    .submit-btn:not([disabled]):hover {
      transform: translateY(-1px);
      box-shadow: 0 6px 20px rgba(102,126,234,0.5) !important;
    }

    .divider {
      display: flex; align-items: center; gap: 12px;
      margin: 20px 0 16px; color: #999;
    }
    .divider::before, .divider::after {
      content: ''; flex: 1; height: 1px; background: #e0e0e0;
    }

    .auth-link { text-align: center; color: #666; font-size: 14px; margin: 8px 0 0; }
    .auth-link a { color: #667eea; text-decoration: none; font-weight: 600; }
    .auth-link a:hover { text-decoration: underline; }
    .admin-link a {
      display: inline-flex; align-items: center; gap: 4px;
      color: #764ba2; font-size: 13px;
    }
    .admin-link mat-icon { font-size: 16px; width: 16px; height: 16px; }

    @media (max-width: 480px) {
      .auth-container { padding: 16px; }
      mat-card-content { padding: 24px !important; }
    }
  `]
})
export class LoginComponent {
  private auth = inject(AuthService);
  private notify = inject(NotificationService);
  private router = inject(Router);
  private fb = inject(FormBuilder);

  loading = signal(false);
  hidePass = signal(true);

  loginForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    rememberMe: [false],
  });

  onSubmit(): void {
    if (this.loginForm.invalid) return;
    this.loading.set(true);
    const { email, password } = this.loginForm.value;

    this.auth.login({ email: email!, password: password!, role: 'student' }).subscribe({
      next: (res) => {
        this.notify.success('Welcome back!');
        this.router.navigate(['/student/dashboard']);
      },
      error: () => this.loading.set(false),
      complete: () => this.loading.set(false),
    });
  }
}
