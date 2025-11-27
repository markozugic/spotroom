import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterOutlet],
  template: `
    <div class="grid grid-cols-12 gap-4">
      <aside class="col-span-3">
        <div class="bg-white border rounded p-4">
          <div class="font-semibold">Dashboard</div>
          <ul class="mt-3 space-y-2 text-sm">
            <li><a routerLink="/dashboard/rooms" class="text-blue-600 hover:underline">Rooms</a></li>
          </ul>
        </div>
      </aside>
      <main class="col-span-9">
        <router-outlet />
      </main>
    </div>
  `
})
export class DashboardComponent {}
