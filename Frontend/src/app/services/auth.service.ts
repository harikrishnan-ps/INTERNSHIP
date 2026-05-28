import { Injectable, signal, computed } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { ApiService } from './api.service';
import { StorageService } from './storage.service';
import {
  AuthResponse,
  LoginRequest,
  RegisterRequest,
  OtpVerifyRequest,
  ForgotPasswordRequest,
  ResetPasswordRequest,
  User,
} from '../models/auth.model';
import { ApiResponse } from '../models/shared.model';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private currentUserSignal = signal<User | null>(null);

  readonly currentUser = computed(() => this.currentUserSignal());
  readonly isLoggedIn = computed(() => !!this.currentUserSignal());
  readonly isAdmin = computed(() => this.currentUserSignal()?.role === 'admin');
  readonly isStudent = computed(() => this.currentUserSignal()?.role === 'student');

  constructor(
    private api: ApiService,
    private storage: StorageService,
    private router: Router
  ) {
    this.restoreSession();
  }

  private restoreSession(): void {
    const user = this.storage.getUser<User>();
    const token = this.storage.getToken();
    if (user && token) {
      this.currentUserSignal.set(user);
    }
  }

  login(credentials: LoginRequest): Observable<ApiResponse<AuthResponse>> {
    return this.api.post<ApiResponse<AuthResponse>>('auth/login', credentials).pipe(
      tap((res) => {
        if (res.success && res.data) {
          this.storage.setToken(res.data.token);
          const user: User = {
            id: String(res.data.userId),
            name: res.data.name,
            email: res.data.email,
            role: res.data.role,
          };
          this.storage.setUser(user);
          this.currentUserSignal.set(user);
        }
      })
    );
  }

  register(data: RegisterRequest): Observable<ApiResponse<null>> {
    return this.api.post<ApiResponse<null>>('auth/register', data);
  }

  verifyOtp(data: OtpVerifyRequest): Observable<ApiResponse<null>> {
    return this.api.post<ApiResponse<null>>('auth/verify-otp', data);
  }

  resendOtp(email: string): Observable<ApiResponse<null>> {
    return this.api.post<ApiResponse<null>>('auth/resend-otp', { email });
  }

  forgotPassword(data: ForgotPasswordRequest): Observable<ApiResponse<null>> {
    return this.api.post<ApiResponse<null>>('auth/forgot-password', data);
  }

  resetPassword(data: ResetPasswordRequest): Observable<ApiResponse<null>> {
    return this.api.post<ApiResponse<null>>('auth/reset-password', data);
  }

  logout(): void {
    this.storage.clear();
    this.currentUserSignal.set(null);
    this.router.navigate(['/auth/login']);
  }

  getToken(): string | null {
    return this.storage.getToken();
  }
}
