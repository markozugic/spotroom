import { Injectable, signal } from '@angular/core';
import AgoraRTC, { IAgoraRTCClient, ICameraVideoTrack, IMicrophoneAudioTrack, IRemoteVideoTrack, IRemoteAudioTrack, IAgoraRTCRemoteUser} from 'agora-rtc-sdk-ng';

export interface RemoteStream {
  uid: string | number;
  videoTrack?: IRemoteVideoTrack | null;
  audioTrack?: IRemoteAudioTrack | null;
}

@Injectable({providedIn: 'root'})
export class AgoraService {
  private client?: IAgoraRTCClient;
  localAudio?: IMicrophoneAudioTrack;
  localVideo?: ICameraVideoTrack;

  readonly joined = signal(false);
  readonly remoteUsers = signal<RemoteStream[]>([]);

  createClient() {
    if (!this.client) {
      this.client = AgoraRTC.createClient({mode: 'rtc', codec: 'vp8'});
      this.client.on('user-published', async (user, mediaType) => {
        await this.client?.subscribe(user, mediaType);
        this.updateRemote(user);
      });
      this.client.on('user-unpublished', (user) => {
        this.removeRemote(user);
      });
      this.client.on('user-joined', (user) => this.updateRemote(user));
      this.client.on('user-left', (user) => this.removeRemote(user));
    }
    return this.client;
  }

  private updateRemote(user: IAgoraRTCRemoteUser) {
    const list = this.remoteUsers();
    const idx = list.findIndex(u => u.uid === user.uid);
    const entry: RemoteStream = {
      uid: user.uid,
      videoTrack: user.videoTrack ?? null,
      audioTrack: user.audioTrack ?? null,
    };
    if (idx >= 0) list[idx] = entry; else list.push(entry);
    this.remoteUsers.set([...list]);
  }

  private removeRemote(user: IAgoraRTCRemoteUser) {
    const list = this.remoteUsers().filter(u => u.uid !== user.uid);
    this.remoteUsers.set(list);
  }

  async join(appId: string, channel: string, token?: string | null, uid?: string | number) {
    const client = this.createClient();
    await client.join(appId, channel, token ?? null, uid ?? null);
    [this.localAudio, this.localVideo] = await AgoraRTC.createMicrophoneAndCameraTracks();
    await client.publish([this.localAudio, this.localVideo]);
    this.joined.set(true);
  }

  async leave() {
    if (this.localAudio) {
      this.localAudio.stop();
      this.localAudio.close();
      this.localAudio = undefined;
    }
    if (this.localVideo) {
      this.localVideo.stop();
      this.localVideo.close();
      this.localVideo = undefined;
    }
    await this.client?.leave();
    this.remoteUsers.set([]);
    this.joined.set(false);
  }
}
