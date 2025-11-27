import { Injectable } from '@angular/core';

export interface RuntimeEnv {
  AGORA_APP_ID?: string;
}

@Injectable({ providedIn: 'root' })
export class ConfigService {
  private env: RuntimeEnv = {};

  constructor() {
    // 1) Prefer window.__env injected at runtime (public/config.js or Electron preload)
    const w = (globalThis as any)?.window as (Window & { __env?: RuntimeEnv }) | undefined;
    if (w && w.__env) {
      this.env = { ...w.__env };
    }
    // 2) Fallback: meta tag <meta name="agora-app-id" content="...">
    if (!this.env.AGORA_APP_ID && typeof document !== 'undefined') {
      const meta = document.querySelector('meta[name="agora-app-id"]') as HTMLMetaElement | null;
      if (meta?.content) {
        this.env.AGORA_APP_ID = meta.content;
      }
    }
  }

  getAgoraAppId(): string | undefined {
    return this.env.AGORA_APP_ID;
  }
}
