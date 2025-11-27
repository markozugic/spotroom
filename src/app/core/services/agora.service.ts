import {inject, Injectable} from '@angular/core';
import AgoraRTC, {ILocalTrack, IAgoraRTCClient} from 'agora-rtc-sdk-ng';
import {BehaviorSubject} from 'rxjs';
import {ConfigService} from './config.service';

@Injectable({
  providedIn: 'root'
})
export class AgoraService {
  private client: IAgoraRTCClient;
  private config = inject(ConfigService);

  private channelJoinedSource = new BehaviorSubject<boolean>(false);
  channelJoined$ = this.channelJoinedSource.asObservable();

  constructor() {
    if (this.config.getAgoraAppId() == '')
      console.error('APPID REQUIRED -- Open AgoraService.ts and update appId ')
    this.client = AgoraRTC.createClient({mode: 'rtc', codec: 'vp9'})
  }

  async joinChannel(channelName: string, uid: string | null) {
    const appId = this.config.getAgoraAppId() as string;
    await this.client.join(appId, channelName, null, uid)
    this.channelJoinedSource.next(true)
  }

  async leaveChannel() {
    await this.client.leave()
    this.channelJoinedSource.next(false)
  }

  setupLocalTracks(): Promise<ILocalTrack[]> {
    return AgoraRTC.createMicrophoneAndCameraTracks();
  }

  getClient() {
    return this.client
  }
}
