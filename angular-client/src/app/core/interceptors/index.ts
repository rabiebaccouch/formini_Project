// ============================================================
// src/app/core/interceptors/jwt.interceptor.ts
// ============================================================
import { HttpInterceptorFn, HttpRequest, HttpHandlerFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, switchMap, throwError } from 'rxjs';
import { AuthService } from '../services';
import { Router } from '@angular/router';

export const jwtInterceptor: HttpInterceptorFn = (
  req: HttpRequest<unknown>,
  next: HttpHandlerFn
) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const token = authService.getAccessToken();

  // Skip auth endpoints
  const skipUrls = ['/auth/login', '/auth/register', '/auth/refresh', '/auth/forgot-password', '/auth/reset-password', '/auth/verify-email'];
  const shouldSkip = skipUrls.some(url => req.url.includes(url));

  const authReq = token && !shouldSkip
    ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
    : req;

  return next(authReq).pipe(
    catchError((err: HttpErrorResponse) => {
      if (err.status === 401 && !shouldSkip) {
        // Try to refresh
        const refreshToken = authService.getRefreshToken();
        if (refreshToken) {
          return authService.refreshToken().pipe(
            switchMap(res => {
              const newReq = req.clone({ setHeaders: { Authorization: `Bearer ${res.data.accessToken}` } });
              return next(newReq);
            }),
            catchError(() => {
              authService.logout();
              return throwError(() => err);
            })
          );
        }
        authService.logout();
      }
      return throwError(() => err);
    })
  );
};

// ============================================================
// src/app/core/interceptors/loading.interceptor.ts
// ============================================================
import { LoadingService } from '../services/loading.service';

export const loadingInterceptor: HttpInterceptorFn = (req, next) => {
  const loadingService = inject(LoadingService);
  // Skip background polling requests
  if (req.headers.has('X-Skip-Loading')) return next(req);
  loadingService.show();
  return next(req).pipe(finalize(() => loadingService.hide()));
};

// ============================================================
// src/app/core/guards/auth.guard.ts
// ============================================================

export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.isAuthenticated) {
    return true;
  }
  router.navigate(['/auth/login'], { queryParams: { returnUrl: state.url } });
  return false;
};

// ============================================================
// src/app/core/guards/role.guard.ts
// ============================================================

export const roleGuard = (allowedRoles: string[]): CanActivateFn => {
  return () => {
    const authService = inject(AuthService);
    const router = inject(Router);
    const role = authService.userRole;

    if (!authService.isAuthenticated) {
      router.navigate(['/auth/login']);
      return false;
    }

    if (allowedRoles.includes(role)) return true;

    // Redirect to appropriate dashboard
    const redirectMap: Record<string, string> = {
      CANDIDAT: '/candidat/dashboard',
      FORMATEUR: '/formateur/dashboard',
      ADMIN: '/admin/dashboard',
    };
    router.navigate([redirectMap[role] ?? '/']);
    return false;
  };
};

// ============================================================
// src/app/core/guards/guest.guard.ts
// ============================================================

export const guestGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (!authService.isAuthenticated) return true;

  const role = authService.userRole;
  const redirectMap: Record<string, string> = {
    CANDIDAT: '/candidat/dashboard',
    FORMATEUR: '/formateur/dashboard',
    ADMIN: '/admin/dashboard',
  };
  router.navigate([redirectMap[role] ?? '/']);
  return false;
};

// ============================================================
// src/app/core/services/loading.service.ts
// ============================================================

@Injectable({ providedIn: 'root' })
export class LoadingService {
  private _count = 0;
  private _isLoading = signal(false);
  isLoading = this._isLoading.asReadonly();

  show(): void { this._count++; this._isLoading.set(true); }
  hide(): void { this._count = Math.max(0, this._count - 1); if (this._count === 0) this._isLoading.set(false); }
  reset(): void { this._count = 0; this._isLoading.set(false); }
}
