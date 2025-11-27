import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Room, RoomService } from '../../../core/services/room.service';

@Component({
  selector: 'app-rooms',
  standalone: true,
  imports: [CommonModule, RouterLink, DatePipe, FormsModule],
  template: `
    <div class="bg-white border rounded p-4">
      <div class="flex items-center justify-between mb-4">
        <h1 class="text-xl font-semibold">Rooms</h1>
        <form class="flex items-center gap-2" (ngSubmit)="create()" #createForm="ngForm">
          <input [(ngModel)]="newName" name="name" type="text" placeholder="Room name" class="border rounded px-3 py-2" required />
          <button class="px-3 py-2 bg-blue-600 text-white rounded" [disabled]="!newName.trim()">Create</button>
        </form>
      </div>

      <div *ngIf="rooms()?.length; else empty">
        <table class="w-full text-sm">
          <thead>
            <tr class="text-left border-b">
              <th class="py-2">Name</th>
              <th class="py-2">Room ID</th>
              <th class="py-2">Created</th>
              <th class="py-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let r of rooms()" class="border-b">
              <td class="py-2">
                <div *ngIf="editingId !== r.id; else editTpl" class="flex items-center gap-2">
                  <span class="font-medium">{{ r.name || 'Untitled room' }}</span>
                  <button class="text-blue-600" (click)="startEdit(r)">Rename</button>
                </div>
                <ng-template #editTpl>
                  <input [(ngModel)]="editName" name="editName" type="text" class="border rounded px-2 py-1" />
                  <button class="ml-2 px-2 py-1 border rounded" (click)="saveEdit(r)">Save</button>
                  <button class="ml-1 px-2 py-1 border rounded" (click)="cancelEdit()">Cancel</button>
                </ng-template>
              </td>
              <td class="py-2 font-mono">{{ r.id }}</td>
              <td class="py-2">{{ r.createdAt?.toDate?.() || r.createdAt | date:'short' }}</td>
              <td class="py-2 flex gap-2">
                <a class="px-2 py-1 border rounded" [routerLink]="['/room', r.id]">Open</a>
                <button class="px-2 py-1 border rounded" (click)="copy(r)">Copy link</button>
                <button class="px-2 py-1 border rounded" (click)="share(r)">Email</button>
                <button class="px-2 py-1 border rounded text-red-600" (click)="remove(r.id)">Delete</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <ng-template #empty>
        <p class="text-gray-600">No rooms yet.</p>
      </ng-template>
    </div>
  `
})
export class RoomsComponent implements OnInit {
  private roomsSvc = inject(RoomService);
  rooms = signal<Room[]>([]);
  newName = '';

  editingId: string | null = null;
  editName = '';

  ngOnInit(): void {
    this.roomsSvc.myRooms().subscribe(list => this.rooms.set(list));
  }

  async create() {
    const name = this.newName.trim();
    if (!name) return;
    try {
      const r = await this.roomsSvc.createRoom(name);
      this.newName = '';
      this.copy(r);
    } catch (err) {
      console.error('Create room failed', err);
      alert('Failed to create room: ' + (err as any)?.message || String(err));
    }
  }

  startEdit(r: Room) {
    this.editingId = r.id;
    this.editName = r.name || '';
  }

  cancelEdit() {
    this.editingId = null;
    this.editName = '';
  }

  async saveEdit(r: Room) {
    const name = this.editName.trim();
    if (!name) return;
    try {
      await this.roomsSvc.renameRoom(r.id, name);
      this.cancelEdit();
    } catch (err) {
      console.error('Rename failed', err);
      alert('Failed to rename room: ' + (err as any)?.message || String(err));
    }
  }

  async remove(id: string) {
    if (!confirm('Delete this room?')) return;
    try {
      await this.roomsSvc.deleteRoom(id);
    } catch (err) {
      console.error('Delete failed', err);
      alert('Failed to delete room: ' + (err as any)?.message || String(err));
    }
  }

  copy(r: Room) {
    const link = `${window.location.origin}/room/${r.id}`;
    navigator.clipboard.writeText(link);
    alert('Copied link');
  }

  share(r: Room) {
    const link = `${window.location.origin}/room/${r.id}`;
    const subject = encodeURIComponent('Join my Spotroom room');
    const body = encodeURIComponent(`Join the video call: ${link}`);
    window.location.href = `mailto:?subject=${subject}&body=${body}`;
  }
}
