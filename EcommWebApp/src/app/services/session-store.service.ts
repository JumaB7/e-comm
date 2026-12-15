import { isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, inject } from '@angular/core';

/**
 * Opaque session keys in sessionStorage only (never localStorage) — limits XSS persistence.
 * Do not log token values.
 */
@Injectable({ providedIn: 'root' })
export class SessionStoreService {
  /** Storage exists only in the browser: prerendering runs without it. */
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly session = this.browser ? sessionStorage : null;
  private readonly local = this.browser ? localStorage : null;
  private readonly tokenKey = 'veld-token';
  private readonly refreshTokenKey = 'veld-refresh-token';
  private readonly bagKey = 'veld-bag';
  /** Signed-out users' bags, keyed by email — restored on the next sign-in. */
  private readonly bagsByEmailKey = 'veld-bags-by-email';
  private readonly receiptKey = 'veld-receipt';
  private readonly legacyProfileKeys = [
    'veld-name',
    'veld-email',
    'veld-phone',
    'veld-role',
  ] as const;

  getToken(): string | null {
    return this.session?.getItem(this.tokenKey) ?? null;
  }

  setToken(token: string): void {
    this.scrubTokenFromLocalStorage();
    this.session?.setItem(this.tokenKey, token);
  }

  clearToken(): void {
    this.session?.removeItem(this.tokenKey);
    this.scrubTokenFromLocalStorage();
  }

  getRefreshToken(): string | null {
    return this.session?.getItem(this.refreshTokenKey) ?? null;
  }

  setRefreshToken(token: string): void {
    this.scrubTokenFromLocalStorage();
    this.session?.setItem(this.refreshTokenKey, token);
  }

  clearRefreshToken(): void {
    this.session?.removeItem(this.refreshTokenKey);
    this.scrubTokenFromLocalStorage();
  }

  getBag(): string | null {
    return this.session?.getItem(this.bagKey) ?? null;
  }

  setBag(raw: string): void {
    this.session?.setItem(this.bagKey, raw);
  }

  clearBag(): void {
    this.session?.removeItem(this.bagKey);
  }

  stashBagFor(email: string, raw: string): void {
    const key = email.trim().toLowerCase();
    if (!key) {
      return;
    }
    const map = this.readBagsByEmail();
    map[key] = raw;
    this.session?.setItem(this.bagsByEmailKey, JSON.stringify(map));
  }

  takeStashedBag(email: string): string | null {
    const key = email.trim().toLowerCase();
    if (!key) {
      return null;
    }
    const map = this.readBagsByEmail();
    const raw = map[key] ?? null;
    if (raw !== null) {
      delete map[key];
      this.session?.setItem(this.bagsByEmailKey, JSON.stringify(map));
    }
    return raw;
  }

  getReceipt(): string | null {
    return this.session?.getItem(this.receiptKey) ?? null;
  }

  setReceipt(key: string): void {
    this.session?.setItem(this.receiptKey, key);
  }

  clearReceipt(): void {
    this.session?.removeItem(this.receiptKey);
  }

  /** Removes old app-written profile copies; identity lives in the JWT + memory. */
  scrubLegacyProfileKeys(): void {
    for (const key of this.legacyProfileKeys) {
      this.session?.removeItem(key);
      this.local?.removeItem(key);
    }
    this.scrubTokenFromLocalStorage();
  }

  clearAuth(): void {
    this.clearToken();
    this.clearRefreshToken();
    this.scrubLegacyProfileKeys();
  }

  private scrubTokenFromLocalStorage(): void {
    this.local?.removeItem(this.tokenKey);
    this.local?.removeItem(this.refreshTokenKey);
  }

  private readBagsByEmail(): Record<string, string> {
    try {
      const raw = this.session?.getItem(this.bagsByEmailKey);
      if (!raw) {
        return {};
      }
      const parsed = JSON.parse(raw) as Record<string, string>;
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
    } catch {
      return {};
    }
  }
}
