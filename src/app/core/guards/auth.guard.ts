import { inject } from '@angular/core';
import { CanActivateFn, CanMatchFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { map, take } from 'rxjs/operators';

export const authGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  return auth.user$.pipe(
    take(1),
    map(u => (u && !u.isAnonymous) ? true : router.createUrlTree(['/login']))
  );
};

// Early route blocking at the matcher level so unauthorized users cannot even match the admin route
export const authMatch: CanMatchFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  return auth.user$.pipe(
    take(1),
    map(u => (u && !u.isAnonymous) ? true : router.createUrlTree(['/login']))
  );
};
