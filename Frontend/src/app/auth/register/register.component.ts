import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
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
  const password = control.get('password');
  const confirm = control.get('confirmPassword');
  if (password && confirm && password.value !== confirm.value) {
    return { passwordMismatch: true };
  }
  return null;
}

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [
    CommonModule, RouterModule, ReactiveFormsModule,
    MatCardModule, MatFormFieldModule, MatInputModule,
    MatButtonModule, MatIconModule, MatProgressBarModule
  ],
  template: `
    <div class="auth-page">
      <div class="auth-bg">
        <div class="bg-circle c1"></div>
        <div class="bg-circle c2"></div>
      </div>

      <div class="auth-container">
        <div class="auth-brand">
          <div class="brand-logo"><mat-icon>school</mat-icon></div>
          <h1>InternHub</h1>
          <p>Create your student account</p>
        </div>

        <mat-card class="auth-card">
          <mat-progress-bar *ngIf="loading()" mode="indeterminate" class="card-loader"></mat-progress-bar>
          <mat-card-content>
            <h2 class="card-title">Create Account</h2>
            <p class="card-subtitle">Fill in your details to get started</p>

            <form [formGroup]="registerForm" (ngSubmit)="onSubmit()" class="auth-form">
              <mat-form-field appearance="outline" class="full-width">
                <mat-label>Full Name</mat-label>
                <input matInput formControlName="name" id="reg-name" placeholder="John Doe">
                <mat-icon matPrefix>person</mat-icon>
                <mat-error *ngIf="registerForm.get('name')?.hasError('required')">Name is required</mat-error>
              </mat-form-field>

              <mat-form-field appearance="outline" class="full-width">
                <mat-label>Email Address</mat-label>
                <input matInput type="email" formControlName="email" id="reg-email" placeholder="john@example.com">
                <mat-icon matPrefix>email</mat-icon>
                <mat-error *ngIf="registerForm.get('email')?.hasError('required')">Email is required</mat-error>
                <mat-error *ngIf="registerForm.get('email')?.hasError('email')">Invalid email</mat-error>
              </mat-form-field>

              <mat-form-field appearance="outline" class="full-width">
                <mat-label>College / University</mat-label>
                <input matInput formControlName="college" id="reg-college" placeholder="ABC College">
                <mat-icon matPrefix>school</mat-icon>
                <mat-error *ngIf="registerForm.get('college')?.hasError('required')">College is required</mat-error>
              </mat-form-field>

              <div class="form-row-2">
                <mat-form-field appearance="outline">
                  <mat-label>CGPA</mat-label>
                  <input matInput type="number" formControlName="cgpa" placeholder="8.5" min="0" max="10" step="0.01">
                  <mat-icon matPrefix>grade</mat-icon>
                  <mat-error *ngIf="registerForm.get('cgpa')?.hasError('required')">Required</mat-error>
                  <mat-error *ngIf="registerForm.get('cgpa')?.hasError('min') || registerForm.get('cgpa')?.hasError('max')">0.0 to 10.0</mat-error>
                </mat-form-field>

                <mat-form-field appearance="outline">
                  <mat-label>Backlogs Count</mat-label>
                  <input matInput type="number" formControlName="backlogCount" placeholder="0" min="0">
                  <mat-icon matPrefix>warning</mat-icon>
                  <mat-error *ngIf="registerForm.get('backlogCount')?.hasError('required')">Required</mat-error>
                  <mat-error *ngIf="registerForm.get('backlogCount')?.hasError('min')">Cannot be negative</mat-error>
                </mat-form-field>
              </div>

              <mat-form-field appearance="outline" class="full-width">
                <mat-label>Skills (comma separated)</mat-label>
                <input matInput formControlName="skillsInput" placeholder="JavaScript, React, Node.js">
                <mat-icon matPrefix>code</mat-icon>
                <mat-error *ngIf="registerForm.get('skillsInput')?.hasError('required')">Skills are required</mat-error>
              </mat-form-field>

              <div formGroupName="passwords">
                <mat-form-field appearance="outline" class="full-width">
                  <mat-label>Password</mat-label>
                  <input matInput [type]="hidePass() ? 'password' : 'text'" formControlName="password" id="reg-password">
                  <mat-icon matPrefix>lock</mat-icon>
                  <button mat-icon-button matSuffix type="button" (click)="hidePass.set(!hidePass())" tabindex="-1">
                    <mat-icon>{{ hidePass() ? 'visibility_off' : 'visibility' }}</mat-icon>
                  </button>
                  <mat-error *ngIf="registerForm.get('passwords.password')?.hasError('required')">Password is required</mat-error>
                  <mat-error *ngIf="registerForm.get('passwords.password')?.hasError('minlength')">Minimum 6 characters</mat-error>
                </mat-form-field>

                <mat-form-field appearance="outline" class="full-width">
                  <mat-label>Confirm Password</mat-label>
                  <input matInput [type]="hidePass() ? 'password' : 'text'" formControlName="confirmPassword" id="reg-confirm-password">
                  <mat-icon matPrefix>lock_clock</mat-icon>
                  <mat-error *ngIf="registerForm.get('passwords')?.hasError('passwordMismatch')">Passwords do not match</mat-error>
                </mat-form-field>
              </div>

              <button mat-flat-button color="primary" type="submit"
                      class="submit-btn full-width"
                      [disabled]="registerForm.invalid || loading()"
                      id="register-submit-btn">
                <mat-icon *ngIf="!loading()">how_to_reg</mat-icon>
                {{ loading() ? 'Creating account...' : 'Create Account' }}
              </button>
            </form>

            <p class="auth-link">
              Already have an account? <a routerLink="/auth/login">Sign In</a>
            </p>
          </mat-card-content>
        </mat-card>
      </div>
    </div>
  `,
  styles: [`
    :host { display: block; }
    .auth-page {
      min-height: 100vh;
      background: linear-gradient(135deg, #0f0c29 0%, #302b63 50%, #24243e 100%);
      display: flex; align-items: center; justify-content: center;
      position: relative; overflow: hidden; padding: 24px 0;
    }
    .auth-bg { position: absolute; inset: 0; overflow: hidden; pointer-events: none; }
    .bg-circle { position: absolute; border-radius: 50%; background: radial-gradient(circle, rgba(102,126,234,0.15) 0%, transparent 70%); }
    .c1 { width: 600px; height: 600px; top: -200px; left: -200px; }
    .c2 { width: 400px; height: 400px; bottom: -100px; right: -100px; background: radial-gradient(circle, rgba(118,75,162,0.2) 0%, transparent 70%); }
    .auth-container { position: relative; z-index: 1; display: flex; flex-direction: column; align-items: center; gap: 24px; width: 100%; max-width: 480px; padding: 24px; }
    .auth-brand { text-align: center; color: white; }
    .brand-logo { width: 56px; height: 56px; background: linear-gradient(135deg, #667eea, #764ba2); border-radius: 16px; margin: 0 auto 12px; display: flex; align-items: center; justify-content: center; box-shadow: 0 8px 24px rgba(102,126,234,0.4); }
    .brand-logo mat-icon { font-size: 28px; width: 28px; height: 28px; color: white; }
    .auth-brand h1 { font-size: 26px; font-weight: 700; margin: 0; }
    .auth-brand p { color: rgba(255,255,255,0.6); margin: 4px 0 0; font-size: 14px; }
    .auth-card { width: 100%; border-radius: 20px !important; background: rgba(255,255,255,0.97) !important; box-shadow: 0 25px 50px rgba(0,0,0,0.4) !important; overflow: hidden; position: relative; }
    .card-loader { position: absolute; top: 0; left: 0; right: 0; }
    mat-card-content { padding: 32px !important; }
    .card-title { font-size: 22px; font-weight: 700; margin: 0; color: #1a1a2e; }
    .card-subtitle { color: #666; font-size: 14px; margin: 4px 0 24px; }
    .auth-form { display: flex; flex-direction: column; gap: 4px; }
    .full-width { width: 100%; }
    .form-row-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
    .submit-btn { height: 48px !important; border-radius: 12px !important; font-size: 15px !important; font-weight: 600 !important; background: linear-gradient(135deg, #667eea, #764ba2) !important; margin-top: 8px; box-shadow: 0 4px 15px rgba(102,126,234,0.4) !important; }
    .auth-link { text-align: center; color: #666; font-size: 14px; margin: 16px 0 0; }
    .auth-link a { color: #667eea; text-decoration: none; font-weight: 600; }
    @media (max-width: 480px) { .form-row-2 { grid-template-columns: 1fr; } }
  `]
})
export class RegisterComponent {
  private auth = inject(AuthService);
  private notify = inject(NotificationService);
  private router = inject(Router);
  private fb = inject(FormBuilder);

  loading = signal(false);
  hidePass = signal(true);

  registerForm = this.fb.group({
    name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    college: ['', Validators.required],
    cgpa: [null as number | null, [Validators.required, Validators.min(0), Validators.max(10)]],
    backlogCount: [0, [Validators.required, Validators.min(0)]],
    skillsInput: ['', Validators.required],
    passwords: this.fb.group({
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', Validators.required],
    }, { validators: passwordMatchValidator }),
  });

  onSubmit(): void {
    if (this.registerForm.invalid) return;
    this.loading.set(true);
    const { name, email, college, cgpa, backlogCount, skillsInput, passwords } = this.registerForm.value;

    const skills = skillsInput ? skillsInput.split(',').map(s => s.trim()).filter(Boolean) : [];

    this.auth.register({
      name: name!,
      email: email!,
      college: college!,
      cgpa: Number(cgpa),
      backlogCount: Number(backlogCount),
      skills,
      password: passwords!.password!,
    }).subscribe({
      next: () => {
        this.notify.success('Registration successful! Please verify the OTP sent to your email.');
        this.router.navigate(['/auth/verify-otp'], { queryParams: { email } });
      },
      error: () => this.loading.set(false),
      complete: () => this.loading.set(false),
    });
  }
}
