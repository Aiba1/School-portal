import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);
  
  if (authService.isAuthenticated()) {
    return true;
  }
  
  router.navigate(['/login']);
  return false;
};

export const adminGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);
  
  if (authService.isAuthenticated() && authService.isAdmin()) {
    return true;
  }
  
  if (authService.isAuthenticated()) {
    router.navigate(['/home']);
  } else {
    router.navigate(['/login']);
  }
  return false;
};

export const teacherGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);
  
  if (authService.isAuthenticated() && (authService.isTeacher() || authService.isAdmin())) {
    return true;
  }
  
  if (authService.isAuthenticated()) {
    router.navigate(['/home']);
  } else {
    router.navigate(['/login']);
  }
  return false;
};

export const loginPageGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);
  
  if (authService.isAuthenticated()) {
    // Redirect authenticated users to dashboard
    router.navigate(['/dashboard']);
    return false;
  }
  
  return true;
};
