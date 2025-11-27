import { Injectable, computed, inject, signal } from '@angular/core';
import { Auth, GoogleAuthProvider, User, authState, signInAnonymously, signInWithEmailAndPassword, signInWithPopup, signInWithRedirect, signOut, createUserWithEmailAndPassword, updateProfile } from '@angular/fire/auth';
import { Firestore, doc, serverTimestamp, setDoc } from '@angular/fire/firestore';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private auth = inject(Auth);
  private router = inject(Router);
  private db = inject(Firestore);

  readonly user$ = authState(this.auth) as Observable<User | null>;
  readonly userSig = signal<User | null>(null);
  readonly isLoggedIn = computed(() => !!this.userSig());
  readonly isAnonymous = computed(() => this.userSig()?.isAnonymous ?? false);

  constructor() {
    this.user$.subscribe(async u => {
      this.userSig.set(u);
      // Ensure we have a profile document for real (non-anonymous) users
      if (u && !u.isAnonymous) {
        try {
          await this.upsertUserProfile(u);
        } catch (e) {
          // eslint-disable-next-line no-console
          console.warn('[DEBUG_LOG] Failed to upsert user profile', e);
        }
      }
    });
  }

  async loginEmail(email: string, password: string) {
    await signInWithEmailAndPassword(this.auth, email, password);
  }

  async registerEmail(name: string, email: string, password: string) {
    const cred = await createUserWithEmailAndPassword(this.auth, email, password);
    if (name) {
      await updateProfile(cred.user, { displayName: name });
    }
    await this.upsertUserProfile(cred.user);
  }

  async loginWithGoogle() {
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    // In Electron, popup windows may be blocked unless configured; attempt popup first
    try {
      const result = await signInWithPopup(this.auth, provider);
      if (result.user && !result.user.isAnonymous) {
        await this.upsertUserProfile(result.user);
      }
    } catch (err: any) {
      // Fallback for Electron or popup blockers
      const msg = String(err?.code || err?.message || err);
      const isElectron = typeof navigator !== 'undefined' && navigator.userAgent?.toLowerCase().includes('electron');
      const isPopupIssue = msg.includes('popup') || msg.includes('auth/popup');
      if (isElectron || isPopupIssue) {
        await signInWithRedirect(this.auth, provider);
        return;
      }
      throw err;
    }
  }

  async ensureAnonymous() {
    if (!this.auth.currentUser) {
      await signInAnonymously(this.auth);
    }
  }

  async logout() {
    await signOut(this.auth);
    await this.router.navigateByUrl('/login')
  }

  private async upsertUserProfile(user: User) {
    const ref = doc(this.db, `users/${user.uid}`);
    const provider = user.providerData?.[0]?.providerId ?? 'password';
    await setDoc(ref, {
      uid: user.uid,
      email: user.email ?? null,
      displayName: user.displayName ?? null,
      photoURL: user.photoURL ?? null,
      provider,
      updatedAt: serverTimestamp(),
      // createdAt set only on first write; merge will keep original if present
      createdAt: serverTimestamp(),
    }, { merge: true });
  }
}
