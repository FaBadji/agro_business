import { Injectable, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private platformId = inject(PLATFORM_ID);

  private isBrowser(): boolean {
    return isPlatformBrowser(this.platformId);
  }

  getUser() {
    if (!this.isBrowser()) return null;
    const u = localStorage.getItem('user');
    return u ? JSON.parse(u) : null;
  }

  getToken(): string {
    if (!this.isBrowser()) return '';
    return localStorage.getItem('token') ?? '';
  }

  setSession(user: any, token: string) {
    if (!this.isBrowser()) return;
    localStorage.setItem('user', JSON.stringify(user));
    localStorage.setItem('token', token);
  }

  clear() {
    if (!this.isBrowser()) return;
    localStorage.clear();
  }
}
