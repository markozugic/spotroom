import {Component, DestroyRef, ElementRef, OnDestroy, OnInit, ViewChild, inject, signal, effect} from '@angular/core';
import {CommonModule} from '@angular/common';
import { FormsModule } from '@angular/forms';
import {ActivatedRoute, Router, RouterLink} from '@angular/router';
import { ConfigService } from '../../core/services/config.service';
import {AgoraService, RemoteStream} from '../../core/services/agora.service';
import {AuthService} from '../../core/services/auth.service';
import { ChatService, ChatMessage } from '../../core/services/chat.service';

@Component({
  selector: 'app-video-room',
  standalone: true,
  imports: [CommonModule, FormsModule],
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
        <div class="bg-white border rounded p-3 sticky top-4 space-y-3">
          <div>
            <h2 class="font-semibold mb-2">Room Controls</h2>
            <p class="text-sm text-gray-600 break-all mb-3">Channel: {{ channel }}</p>
            <div class="flex gap-2">
              <button class="px-3 py-2 bg-red-600 text-white rounded" (click)="leave()">Leave</button>
              <button class="px-3 py-2 border rounded" (click)="toggleChat()">{{ showChat() ? 'Hide' : 'Show' }} chat</button>
            </div>
            <p *ngIf="leftCall() && (isGuest())" class="mt-2 text-sm text-gray-600">Call ended. You can close this tab.</p>
          </div>

          <!-- Toggleable Chat Panel -->
          <div *ngIf="showChat()" class="border rounded p-2">
            <div class="font-medium mb-2">Room chat</div>
            <div class="h-64 overflow-y-auto space-y-2 mb-2">
              <div *ngFor="let m of messages()" class="text-sm">
                <div class="text-gray-500 text-[11px]">{{ m.displayName || 'Guest' }}</div>
                <div class="bg-gray-100 rounded px-2 py-1 inline-block break-words max-w-full">{{ m.text }}</div>
              </div>
            </div>
            <form class="flex items-center gap-2" (ngSubmit)="send()">
              <input [(ngModel)]="draft" name="draft" type="text" placeholder="Message" class="flex-1 border rounded px-2 py-1 text-sm" />
              <button class="px-3 py-1.5 bg-blue-600 text-white rounded text-sm" [disabled]="!draft.trim()">Send</button>
            </form>
          </div>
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
  private chat = inject(ChatService);

  channel = '';
  leftCall = signal(false);
  showChat = signal(false);
  messages = signal<ChatMessage[]>([]);
  draft = '';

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
    // Subscribe to chat after joining
    this.subscribeChat();

    this.destroyRef.onDestroy(() => { /* cleanup handled in ngOnDestroy */ });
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

  toggleChat() {
    this.showChat.set(!this.showChat());
  }

  private subscribeChat() {
    this.chat.messages$(this.channel).subscribe(list => this.messages.set(list));
  }

  async send() {
    const text = this.draft.trim();
    if (!text) return;
    try {
      await this.chat.send(this.channel, text);
      this.draft = '';
    } catch (e) {
      // eslint-disable-next-line no-console
      console.error('[DEBUG_LOG] Chat send failed', e);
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
