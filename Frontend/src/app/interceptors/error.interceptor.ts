import { HttpInterceptorFn, HttpRequest, HttpHandlerFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { NotificationService } from '../services/notification.service';

export const errorInterceptor: HttpInterceptorFn = (
  req: HttpRequest<unknown>,
  next: HttpHandlerFn
) => {
  const auth = inject(AuthService);
  const notify = inject(NotificationService);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      let message = 'An unexpected error occurred. Please try again.';

      if (error.error?.message) {
        message = error.error.message;
      } else if (error.status === 0) {
        message = 'Cannot connect to server. Please check your connection.';
      } else if (error.status === 400) {
        message = error.error?.message || 'Invalid request.';
      } else if (error.status === 401) {
        message = 'Session expired. Please login again.';
        auth.logout();
      } else if (error.status === 403) {
        message = 'You do not have permission to perform this action.';
      } else if (error.status === 404) {
        message = error.error?.message || 'Resource not found.';
      } else if (error.status === 422) {
        message = error.error?.message || 'Validation failed.';
      } else if (error.status >= 500) {
        message = 'Server error. Please try again later.';
      }

      notify.error(message);
      return throwError(() => error);
    })
  );
};
