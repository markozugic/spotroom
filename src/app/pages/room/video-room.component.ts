import {Component, DestroyRef, ElementRef, OnDestroy, OnInit, ViewChild, inject, signal, effect} from '@angular/core';
import {CommonModule} from '@angular/common';
import {ActivatedRoute, Router, RouterLink} from '@angular/router';
import { ConfigService } from '../../core/services/config.service';
import {AgoraService, RemoteStream} from '../../core/services/agora.service';
import {AuthService} from '../../core/services/auth.service';

@Component({
  selector: 'app-video-room',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="grid grid-cols-12 gap-4">
      <div class="col-span-9">
        <div class="aspect-video bg-black rounded relative overflow-hidden">
          <div #localPlayer class="absolute inset-0"></div>
        </div>
        <div class="mt-3 grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2">
          <div *ngFor="let r of agora.remoteUsers()" class="bg-black aspect-video rounded relative overflow-hidden">
            <div [attr.data-uid]="r.uid" class="absolute inset-0" #remoteContainer></div>
          </div>
        </div>
      </div>
      <div class="col-span-3">
        <div class="bg-white border rounded p-3 sticky top-4">
          <h2 class="font-semibold mb-2">Room Controls</h2>
          <p class="text-sm text-gray-600 break-all mb-3">Channel: {{ channel }}</p>
          <div class="flex gap-2">
            <button class="px-3 py-2 bg-red-600 text-white rounded" (click)="leave()">Leave</button>
          </div>
          <p *ngIf="leftCall() && (isGuest())" class="mt-2 text-sm text-gray-600">Call ended. You can close this tab.</p>
        </div>
      </div>
    </div>
  `
})
export class VideoRoomComponent implements OnInit, OnDestroy {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  agora = inject(AgoraService);
  private auth = inject(AuthService);
  private config = inject(ConfigService);
  private destroyRef = inject(DestroyRef);

  channel = '';
  leftCall = signal(false);

  @ViewChild('localPlayer', {static: true}) localPlayerRef!: ElementRef<HTMLDivElement>;


  constructor() {
    effect(() => {
      const list: RemoteStream[] = this.agora.remoteUsers();
      queueMicrotask(() => {
        list.forEach((r: RemoteStream) => {
          const container = document.querySelector(`[data-uid="${r.uid}"]`) as HTMLDivElement | null;
          if (container && r.videoTrack) {
            r.videoTrack.play(container);
          }
        });
      });
    });
  }

  async ngOnInit() {
    this.channel = this.route.snapshot.paramMap.get('roomId') ?? '';
    await this.auth.ensureAnonymous();
    const appId = this.config.getAgoraAppId();
    if (!appId) {
      alert('Agora App ID is not configured. Please provide it via public/config.js (window.__env.AGORA_APP_ID) or a <meta name="agora-app-id" content="..."> tag.');
      return;
    }
    await this.agora.join(appId, this.channel);

    // play local video
    if (this.agora.localVideo) {
      this.agora.localVideo.play(this.localPlayerRef.nativeElement);
    }

    this.destroyRef.onDestroy(() => stop());
  }

  async leave() {
    await this.agora.leave();
    this.leftCall.set(true);
    const user = this.auth.userSig();
    if (user && !user.isAnonymous) {
      // Authenticated users go back to dashboard
      await this.router.navigateByUrl('/dashboard');
    }
  }

  // Treat no user or anonymous user as guest
  isGuest(): boolean {
    const u = this.auth.userSig();
    return !u || !!u.isAnonymous;
  }

  async ngOnDestroy() {
    await this.agora.leave();
  }
}
