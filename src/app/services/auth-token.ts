import { isPlatformBrowser } from '@angular/common';
import { Inject, Injectable, PLATFORM_ID } from '@angular/core';
import { UserRole } from './api';

interface TokenPayload {
  sub?: string;
  role?: UserRole;
  exp?: number;
}

@Injectable({ providedIn: 'root' })
export class AuthTokenService {
  private readonly key = 'nxpanel_token';

  constructor(@Inject(PLATFORM_ID) private readonly platformId: object) {}

  getToken(): string | null {
    if (!isPlatformBrowser(this.platformId)) {
      return null;
    }

    return window.localStorage.getItem(this.key);
  }

  setToken(token: string): void {
    if (isPlatformBrowser(this.platformId)) {
      window.localStorage.setItem(this.key, token);
    }
  }

  clearToken(): void {
    if (isPlatformBrowser(this.platformId)) {
      window.localStorage.removeItem(this.key);
    }
  }

  getTokenUser(): { name: string; role: UserRole } | null {
    const token = this.getToken();

    if (!token) {
      return null;
    }

    try {
      const payload = this.decodePayload(token);

      if (!payload.sub || !payload.role) {
        return null;
      }

      if (payload.exp && payload.exp <= Math.floor(Date.now() / 1000)) {
        this.clearToken();
        return null;
      }

      return {
        name: payload.sub,
        role: payload.role,
      };
    } catch {
      this.clearToken();
      return null;
    }
  }

  private decodePayload(token: string): TokenPayload {
    const payload = token.split('.')[1];

    if (!payload) {
      throw new Error('Invalid token');
    }

    const normalized = payload.replace(/-/g, '+').replace(/_/g, '/');
    const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, '=');
    return JSON.parse(window.atob(padded)) as TokenPayload;
  }
}
