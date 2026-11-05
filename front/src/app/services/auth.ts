import { Injectable, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private platformId = inject(PLATFORM_ID);

  private isBrowser(): boolean {
    return isPlatformBrowser(this.platformId);
  }

  getUser() {
    const demoUser = { prenom: 'Mohamed', nom: 'Ndiaye', role: { nom: 'agriculteur' } };
    if (!this.isBrowser()) return demoUser;
    const u = localStorage.getItem('user');
    return u ? JSON.parse(u) : demoUser;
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
    localStorage.removeItem('user');
    localStorage.removeItem('token');
  }
}
