import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
import {NgIf} from '@angular/common';
import { AuthService } from './core/services/auth.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, NgIf],
  template: `
    <header *ngIf="!isRoomRoute()" class="border-b px-4 py-3 flex items-center justify-between bg-white">
      <a routerLink="/dashboard" class="font-semibold text-lg">Spotroom</a>
      <nav class="flex items-center gap-3">
        <!-- Show Dashboard link only for fully authenticated (non-anonymous) users -->
        <a *ngIf="auth.isLoggedIn() && !auth.isAnonymous()" routerLink="/dashboard" class="hover:underline">Dashboard</a>

        <!-- Always show Logout on the Dashboard route; otherwise only for fully authenticated users -->
        <button *ngIf="(auth.isLoggedIn() && !auth.isAnonymous()) || isDashboardRoute()"
                (click)="auth.logout()"
                class="px-3 py-1.5 border rounded hover:bg-gray-50">Logout</button>

        <!-- Hide Login on Dashboard or when already logged in -->
        <a *ngIf="!auth.isLoggedIn() && !isDashboardRoute()" routerLink="/login" class="hover:underline">Login</a>
      </nav>
    </header>
    <main class="p-4">
      <router-outlet />
    </main>
  `
})
export class App {
  private router = inject(Router);
  protected auth = inject(AuthService);
  protected readonly title = signal('spotroom');
  protected readonly isRoomRoute = signal<boolean>(false);
  protected readonly isDashboardRoute = signal<boolean>(false);

  constructor() {
    // Initialize and react to URL changes to decide if we're on a room route
    const update = () => {
      const url = this.router.url || '';
      this.isRoomRoute.set(url.startsWith('/room/'));
      this.isDashboardRoute.set(url === '/dashboard' || url.startsWith('/dashboard/'));
    };
    update();
    // Angular Router emits events on navigation; use a simple microtask to update
    const sub = this.router.events.subscribe(() => update());
    // Clean up subscription when app component is destroyed (rare for root, but safe)
    // Using DestroyRef would be ideal, but keep minimal footprint
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (this as any).ngOnDestroy = () => sub.unsubscribe();
  }
}
