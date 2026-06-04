import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  if(authService.isAuthenticated) return true;
  router.navigate(['/auth/login'], { queryParams: { returnUrl: state.url } });
  return false;
};

export const roleGuard = (allowedRoles: string[]): CanActivateFn => () => {
  const authService = inject(AuthService);
  const router = inject(Router);
  if(!authService.isAuthenticated) { router.navigate(['/auth/login']); return false; }
  if(allowedRoles.includes(authService.userRole)) return true;
  const map: Record<string,string> = { CANDIDAT:'/candidat/dashboard', FORMATEUR:'/formateur/dashboard', ADMIN:'/admin/dashboard' };
  router.navigate([map[authService.userRole] ?? '/']);
  return false;
};

export const guestGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);
  if(!authService.isAuthenticated) return true;
  const map: Record<string,string> = { CANDIDAT:'/candidat/dashboard', FORMATEUR:'/formateur/dashboard', ADMIN:'/admin/dashboard' };
  router.navigate([map[authService.userRole] ?? '/']);
  return false;
};
