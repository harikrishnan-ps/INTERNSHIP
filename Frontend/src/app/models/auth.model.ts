export interface User {
  id: string;
  email: string;
  role: 'student' | 'admin';
  name: string;
}

export interface AuthResponse {
  token: string;
  role: 'student' | 'admin';
  userId: number;
  name: string;
  email: string;
}

export interface LoginRequest {
  email: string;
  password: string;
  role: 'student' | 'admin';
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  college: string;
  cgpa: number;
  backlogCount: number;
  skills: string[];
}

export interface OtpVerifyRequest {
  email: string;
  otpCode: string;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ResetPasswordRequest {
  email: string;
  otpCode: string;
  newPassword: string;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}
