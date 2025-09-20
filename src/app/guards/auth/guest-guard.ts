import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../../services/user/auth-service';

export const guestGuard: CanActivateFn = async () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  const user = await authService.getCurrentUser();

   if (user) {
    return router.createUrlTree(['/home']); // Redirect authenticated users to home
  }
  
  return true; // Allow access for non-authenticated users
};
