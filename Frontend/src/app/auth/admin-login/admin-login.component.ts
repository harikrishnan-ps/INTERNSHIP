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
  selector: 'app-admin-login',
  standalone: true,
  imports: [
    CommonModule, RouterModule, ReactiveFormsModule,
    MatCardModule, MatFormFieldModule, MatInputModule,
    MatButtonModule, MatIconModule, MatProgressBarModule
  ],
  template: `
    <div class="auth-page admin-theme">
      <div class="auth-bg"><div class="bg-circle c1"></div><div class="bg-circle c2"></div></div>
      <div class="auth-container">
        <div class="auth-brand">
          <div class="brand-logo"><mat-icon>admin_panel_settings</mat-icon></div>
          <h1>InternHub</h1>
          <p>Administrator Portal</p>
        </div>
        <mat-card class="auth-card">
          <mat-progress-bar *ngIf="loading()" mode="indeterminate" class="card-loader"></mat-progress-bar>
          <mat-card-content>
            <div class="admin-badge"><mat-icon>verified_user</mat-icon> Admin Access</div>
            <h2 class="card-title">Admin Sign In</h2>
            <p class="card-subtitle">Restricted to authorized administrators only.</p>

            <form [formGroup]="loginForm" (ngSubmit)="onSubmit()" class="auth-form">
              <mat-form-field appearance="outline" class="full-width">
                <mat-label>Admin Email</mat-label>
                <input matInput type="email" formControlName="email" id="admin-email">
                <mat-icon matPrefix>email</mat-icon>
                <mat-error *ngIf="loginForm.get('email')?.hasError('required')">Email is required</mat-error>
                <mat-error *ngIf="loginForm.get('email')?.hasError('email')">Invalid email</mat-error>
              </mat-form-field>

              <mat-form-field appearance="outline" class="full-width">
                <mat-label>Password</mat-label>
                <input matInput [type]="hide() ? 'password' : 'text'" formControlName="password" id="admin-password">
                <mat-icon matPrefix>lock</mat-icon>
                <button mat-icon-button matSuffix type="button" (click)="hide.set(!hide())">
                  <mat-icon>{{ hide() ? 'visibility_off' : 'visibility' }}</mat-icon>
                </button>
                <mat-error *ngIf="loginForm.get('password')?.hasError('required')">Password is required</mat-error>
              </mat-form-field>

              <button mat-flat-button type="submit"
                      class="submit-btn full-width"
                      [disabled]="loginForm.invalid || loading()"
                      id="admin-login-submit-btn">
                <mat-icon>login</mat-icon>
                {{ loading() ? 'Signing in...' : 'Admin Sign In' }}
              </button>
            </form>
            <p class="auth-link"><a routerLink="/auth/login">← Student Login</a></p>
          </mat-card-content>
        </mat-card>
      </div>
    </div>
  `,
  styles: [`
    :host { display: block; }
    .auth-page { min-height: 100vh; background: linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%); display: flex; align-items: center; justify-content: center; position: relative; overflow: hidden; }
    .auth-bg { position: absolute; inset: 0; pointer-events: none; }
    .bg-circle { position: absolute; border-radius: 50%; }
    .c1 { width: 500px; height: 500px; top: -150px; left: -150px; background: radial-gradient(circle, rgba(15,52,96,0.4) 0%, transparent 70%); }
    .c2 { width: 400px; height: 400px; bottom: -100px; right: -100px; background: radial-gradient(circle, rgba(22,33,62,0.4) 0%, transparent 70%); }
    .auth-container { position: relative; z-index: 1; display: flex; flex-direction: column; align-items: center; gap: 24px; width: 100%; max-width: 420px; padding: 24px; }
    .auth-brand { text-align: center; color: white; }
    .brand-logo { width: 64px; height: 64px; background: linear-gradient(135deg, #e94560, #c1121f); border-radius: 18px; margin: 0 auto 12px; display: flex; align-items: center; justify-content: center; box-shadow: 0 8px 24px rgba(233,69,96,0.4); }
    .brand-logo mat-icon { font-size: 32px; width: 32px; height: 32px; color: white; }
    .auth-brand h1 { font-size: 28px; font-weight: 700; margin: 0; }
    .auth-brand p { color: rgba(255,255,255,0.5); margin: 4px 0 0; font-size: 13px; text-transform: uppercase; letter-spacing: 2px; }
    .auth-card { width: 100%; border-radius: 20px !important; background: rgba(255,255,255,0.97) !important; box-shadow: 0 25px 50px rgba(0,0,0,0.5) !important; overflow: hidden; position: relative; }
    .card-loader { position: absolute; top: 0; left: 0; right: 0; }
    mat-card-content { padding: 32px !important; }
    .admin-badge { display: inline-flex; align-items: center; gap: 6px; background: linear-gradient(135deg, #e9456022, #c1121f22); color: #e94560; font-size: 12px; font-weight: 600; padding: 6px 12px; border-radius: 20px; margin-bottom: 16px; border: 1px solid #e9456033; text-transform: uppercase; letter-spacing: 0.5px; }
    .admin-badge mat-icon { font-size: 14px; width: 14px; height: 14px; }
    .card-title { font-size: 22px; font-weight: 700; margin: 0; color: #1a1a2e; }
    .card-subtitle { color: #666; font-size: 14px; margin: 4px 0 24px; }
    .auth-form { display: flex; flex-direction: column; gap: 4px; }
    .full-width { width: 100%; }
    .submit-btn { height: 48px !important; border-radius: 12px !important; font-size: 15px !important; font-weight: 600 !important; background: linear-gradient(135deg, #e94560, #c1121f) !important; color: white !important; margin-top: 8px; box-shadow: 0 4px 15px rgba(233,69,96,0.4) !important; }
    .auth-link { text-align: center; margin: 16px 0 0; }
    .auth-link a { color: #e94560; text-decoration: none; font-size: 13px; }
  `]
})
export class AdminLoginComponent {
  private auth = inject(AuthService);
  private notify = inject(NotificationService);
  private router = inject(Router);
  private fb = inject(FormBuilder);

  loading = signal(false);
  hide = signal(true);

  loginForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]],
  });

  onSubmit(): void {
    if (this.loginForm.invalid) return;
    this.loading.set(true);
    const { email, password } = this.loginForm.value;

    this.auth.login({ email: email!, password: password!, role: 'admin' }).subscribe({
      next: () => {
        this.notify.success('Welcome, Admin!');
        this.router.navigate(['/admin/dashboard']);
      },
      error: () => this.loading.set(false),
      complete: () => this.loading.set(false),
    });
  }
}
