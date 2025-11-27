import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="max-w-md mx-auto bg-white border rounded-lg p-6">
      <h1 class="text-xl font-semibold mb-4">Create account</h1>
      <form (ngSubmit)="register()" class="space-y-3">
        <div>
          <label class="block text-sm mb-1">Name</label>
          <input [(ngModel)]="name" name="name" type="text" class="w-full border rounded px-3 py-2" />
        </div>
        <div>
          <label class="block text-sm mb-1">Email</label>
          <input [(ngModel)]="email" name="email" type="email" class="w-full border rounded px-3 py-2" required />
        </div>
        <div>
          <label class="block text-sm mb-1">Password</label>
          <input [(ngModel)]="password" name="password" type="password" class="w-full border rounded px-3 py-2" required />
        </div>
        <button class="w-full bg-blue-600 text-white rounded py-2">Register</button>
      </form>
      <button class="w-full mt-3 border border-gray-300 rounded py-2 bg-white hover:bg-gray-50 transition flex items-center justify-center gap-3" (click)="google()" aria-label="Continue with Google">
        <svg width="18" height="18" viewBox="0 0 48 48" class="shrink-0" aria-hidden="true">
          <path fill="#EA4335" d="M24 9.5c3.54 0 6 1.54 7.38 2.84l5.02-4.91C33.64 4.36 29.3 2.5 24 2.5 14.82 2.5 6.93 7.98 3.64 16.02l5.88 4.56C11.1 14.62 16.98 9.5 24 9.5z"/>
          <path fill="#4285F4" d="M46.5 24.5c0-1.64-.15-3.2-.43-4.7H24v9.02h12.7c-.55 2.98-2.2 5.5-4.7 7.18l7.18 5.58C43.63 37.78 46.5 31.7 46.5 24.5z"/>
          <path fill="#FBBC05" d="M9.52 28.58A14.5 14.5 0 0 1 9 24c0-1.59.27-3.12.76-4.56l-5.88-4.56A21.43 21.43 0 0 0 2.5 24c0 3.47.83 6.75 2.3 9.66l6.72-5.08z"/>
          <path fill="#34A853" d="M24 46.5c5.85 0 10.76-1.93 14.35-5.26l-7.18-5.58c-2 1.35-4.58 2.14-7.17 2.14-6.02 0-11.13-4.07-12.98-9.62l-6.72 5.08C7.59 41.02 15.17 46.5 24 46.5z"/>
          <path fill="none" d="M2.5 2.5h43v43h-43z"/>
        </svg>
        <span class="text-gray-700">Continue with Google</span>
      </button>
      <p class="text-sm mt-4">Already have an account? <a routerLink="/login" class="text-blue-600 hover:underline">Login</a></p>
    </div>
  `
})
export class RegisterComponent {
  private auth = inject(AuthService);
  private router = inject(Router);

  name = '';
  email = '';
  password = '';

  async register() {
    await this.auth.registerEmail(this.name, this.email, this.password);
    this.router.navigateByUrl('/');
  }

  async google() {
    await this.auth.loginWithGoogle();
    this.router.navigateByUrl('/');
  }
}
