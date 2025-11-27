import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'dashboard'
  },
  {
    path: 'dashboard',
    loadComponent: () => import('./pages/dashboard/dashboard.component').then(m => m.DashboardComponent),
    canMatch: [() => import('./core/guards/auth.guard').then(m => m.authMatch)],
    canActivate: [() => import('./core/guards/auth.guard').then(m => m.authGuard)],
    children: [
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'rooms'
      },
      {
        path: 'rooms',
        loadComponent: () => import('./pages/dashboard/rooms/rooms.component').then(m => m.RoomsComponent)
      }
    ]
  },
  {
    path: 'login',
    loadComponent: () => import('./pages/auth/login.component').then(m => m.LoginComponent),
  },
  {
    path: 'register',
    loadComponent: () => import('./pages/auth/register.component').then(m => m.RegisterComponent),
  },
  // Keep backward compatibility: redirect old /admin route to /dashboard
  { path: 'admin', redirectTo: 'dashboard', pathMatch: 'full' },
  {
    path: 'room/:roomId',
    loadComponent: () => import('./pages/room/video-room.component').then(m => m.VideoRoomComponent),
  },
  { path: '**', redirectTo: '' }
];
