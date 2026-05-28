import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  if (auth.isLoggedIn()) {
    return true;
  }
  router.navigate(['/auth/login']);
  return false;
};

export const studentGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  if (auth.isLoggedIn() && auth.isStudent()) {
    return true;
  }
  if (auth.isLoggedIn() && auth.isAdmin()) {
    router.navigate(['/admin/dashboard']);
    return false;
  }
  router.navigate(['/auth/login']);
  return false;
};

export const adminGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  if (auth.isLoggedIn() && auth.isAdmin()) {
    return true;
  }
  if (auth.isLoggedIn() && auth.isStudent()) {
    router.navigate(['/student/dashboard']);
    return false;
  }
  router.navigate(['/auth/admin-login']);
  return false;
};

export const guestGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  if (!auth.isLoggedIn()) {
    return true;
  }
  if (auth.isAdmin()) {
    router.navigate(['/admin/dashboard']);
  } else {
    router.navigate(['/student/dashboard']);
  }
  return false;
};
