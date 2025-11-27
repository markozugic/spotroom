import { Injectable, inject } from '@angular/core';
import { Firestore, Timestamp, collection, collectionData, doc, docData, query, setDoc, where } from '@angular/fire/firestore';
import { Auth, authState } from '@angular/fire/auth';
import { map, Observable, switchMap } from 'rxjs';

export interface Room {
  id: string;
  ownerUid: string;
  name: string;
  createdAt: any;
  active: boolean;
}

@Injectable({ providedIn: 'root' })
export class RoomService {
  private db = inject(Firestore);
  private auth = inject(Auth);

  async createRoom(name: string): Promise<Room> {
    const user = this.auth.currentUser;
    const uid = user?.uid;
    if (!uid) throw new Error('Not authenticated');
    if (user?.isAnonymous) {
      throw new Error('Please sign in with an account to create a room');
    }
    const id = crypto.randomUUID();
    const ref = doc(this.db, `rooms/${id}`);
    const room: Room = {
      id,
      ownerUid: uid,
      name: name?.trim() || 'Untitled room',
      createdAt: Timestamp.now(),
      active: true,
    };
    // Temporary diagnostics to help track permission issues
    // eslint-disable-next-line no-console
    console.debug('[DEBUG_LOG] Creating room', { uid, isAnonymous: user.isAnonymous, room });
    try {
      await setDoc(ref, room);
      return room;
    } catch (err: any) {
      // eslint-disable-next-line no-console
      console.error('[DEBUG_LOG] setDoc failed', { code: err?.code, message: err?.message, uid, isAnonymous: user.isAnonymous, room });
      // Rethrow with enriched context so UI can show useful info
      const code = err?.code || 'unknown';
      const message = err?.message || String(err);
      throw new Error(`Firestore write failed (${code}): ${message}`);
    }
  }

  myRooms(): Observable<Room[]> {
    // Build the query reactively based on auth state to avoid early "undefined uid" queries
    return authState(this.auth).pipe(
      map(u => (u && !u.isAnonymous ? u.uid : '__none__')),
      switchMap(uid => {
        const colRef = collection(this.db, `rooms`);
        const q = query(colRef, where('ownerUid', '==', uid));
        return collectionData(q, { idField: 'id' }) as Observable<Room[]>;
      })
    );
  }

  room$(id: string): Observable<Room | null> {
    const ref = doc(this.db, `rooms/${id}`);
    return docData(ref, { idField: 'id' }).pipe(map(r => (r as Room) ?? null));
  }

  async renameRoom(id: string, name: string): Promise<void> {
    const user = this.auth.currentUser;
    if (!user?.uid) throw new Error('Not authenticated');
    const ref = doc(this.db, `rooms/${id}`);
    // eslint-disable-next-line no-console
    console.debug('[DEBUG_LOG] Renaming room', { id, name });
    const { updateDoc } = await import('@angular/fire/firestore');
    await updateDoc(ref, { name: name?.trim() || 'Untitled room' } as Partial<Room>);
  }

  async deleteRoom(id: string): Promise<void> {
    const user = this.auth.currentUser;
    if (!user?.uid) throw new Error('Not authenticated');
    const ref = doc(this.db, `rooms/${id}`);
    const { deleteDoc } = await import('@angular/fire/firestore');
    await deleteDoc(ref);
  }
}
