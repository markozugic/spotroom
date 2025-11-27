import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { map } from 'rxjs/operators';

// Blocks anonymous or unauthenticated users from accessing a route.
// Redirects them to /login. Use this on non-room routes to enforce strict room-only mode for guests.
export const anonymousBlockGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  return auth.user$.pipe(
    map(u => {
      if (!u || u.isAnonymous) {
        router.navigateByUrl('/login');
        return false;
        }
      return true;
    })
  );
};
