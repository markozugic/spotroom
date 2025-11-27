import { Injectable, inject } from '@angular/core';
import { Firestore, Timestamp, addDoc, collection, collectionData, orderBy, query } from '@angular/fire/firestore';
import { Auth } from '@angular/fire/auth';
import { Observable } from 'rxjs';

export interface ChatMessage {
  id?: string;
  uid: string | null;
  displayName?: string | null;
  text: string;
  createdAt: any;
}

@Injectable({ providedIn: 'root' })
export class ChatService {
  private db = inject(Firestore);
  private auth = inject(Auth);

  messages$(roomId: string): Observable<ChatMessage[]> {
    const col = collection(this.db, `rooms/${roomId}/messages`);
    const q = query(col, orderBy('createdAt', 'asc'));
    return collectionData(q, { idField: 'id' }) as Observable<ChatMessage[]>;
  }

  async send(roomId: string, text: string): Promise<void> {
    const user = this.auth.currentUser;
    const msg: ChatMessage = {
      uid: user?.uid ?? null,
      displayName: user?.displayName ?? user?.email ?? null,
      text: text.trim(),
      createdAt: Timestamp.now(),
    };
    const col = collection(this.db, `rooms/${roomId}/messages`);
    await addDoc(col, msg as any);
  }
}
