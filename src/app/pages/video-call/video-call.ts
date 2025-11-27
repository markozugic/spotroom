import {Component, ViewChild} from '@angular/core';
import {RemoteStreamComponent} from '../../components/remote-stream.component/remote-stream.component';
import {LocalStreamComponent} from '../../components/local-stream.component/local-stream.component';
import {JoinModalComponent} from '../../components/join-modal.component/join-modal.component';
import {NgIf} from '@angular/common';

@Component({
  selector: 'app-video-call',
  imports: [
    RemoteStreamComponent,
    LocalStreamComponent,
    JoinModalComponent,
    NgIf
  ],
  templateUrl: './video-call.html',
  styleUrl: './video-call.scss',
})
export class VideoCall {
  @ViewChild('remoteStreamsContainer') remoteStreamsComponent!: RemoteStreamComponent;
  title = 'agora-angular-demo';

  isJoinModalVisible = true;
  isLocalStreamVisible = false;

  handleJoinChannel() {
    this.isJoinModalVisible = false;
    this.isLocalStreamVisible = true;
  }

  handleLeaveChannel() {
    this.isLocalStreamVisible = false;
    this.isJoinModalVisible = true;
    this.remoteStreamsComponent.clearRemoteUsers()
  }
}
