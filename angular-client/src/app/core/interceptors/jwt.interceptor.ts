import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, switchMap, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { Router } from '@angular/router';

export const jwtInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const token = authService.getAccessToken();
  const skipUrls = ['/auth/login','/auth/register','/auth/refresh','/auth/forgot-password','/auth/reset-password'];
  const shouldSkip = skipUrls.some(u => req.url.includes(u));
  const authReq = token && !shouldSkip ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : req;
  return next(authReq).pipe(
    catchError((err: HttpErrorResponse) => {
      if(err.status===401 && !shouldSkip) {
        const refresh = authService.getRefreshToken();
        if(refresh) {
          return authService.refreshToken().pipe(
            switchMap(res => next(req.clone({ setHeaders: { Authorization: `Bearer ${res.data.accessToken}` } }))),
            catchError(() => { authService.logout(); return throwError(() => err); })
          );
        }
        authService.logout();
      }
      return throwError(() => err);
    })
  );
};
