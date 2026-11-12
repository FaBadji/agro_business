import { Injectable, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Observable, catchError, map, of, tap, throwError } from 'rxjs';
import { ApiService } from './api.service';
import type { ApiUser } from './api.service';

export function dashboardRouteForRole(role?: string | null): string {
  if (role === 'admin') return '/admin';
  if (role === 'agriculteur') return '/agriculteur';
  if (role === 'client') return '/client';
  return '/inscription';
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private platformId = inject(PLATFORM_ID);
  private readonly api = inject(ApiService);
  private verifiedToken = '';
  private verifiedUser: ApiUser | null = null;
  private verifiedAt = 0;

  private isBrowser(): boolean {
    return isPlatformBrowser(this.platformId);
  }

  getUser(): ApiUser | null {
    if (!this.isBrowser()) return null;
    const u = localStorage.getItem('user');
    if (!u) return null;

    try {
      return JSON.parse(u) as ApiUser;
    } catch {
      localStorage.removeItem('user');
      return null;
    }
  }

  getToken(): string {
    if (!this.isBrowser()) return '';
    return localStorage.getItem('token') ?? '';
  }

  setSession(user: ApiUser, token: string): void {
    if (!this.isBrowser()) return;
    localStorage.setItem('user', JSON.stringify(user));
    localStorage.setItem('token', token);
    this.cacheVerification(user, token);
    // Le guard revalide le token auprès de Laravel à chaque entrée privée.
  }

  /** Confirme le token auprès de Laravel avant d'ouvrir un espace privé. */
  verifySession(): Observable<ApiUser | null> {
    const token = this.getToken();
    if (!token) {
      this.clearVerificationCache();
      return of(null);
    }
    if (this.verifiedToken === token && this.verifiedUser && Date.now() - this.verifiedAt < 3000) {
      return of(this.verifiedUser);
    }

    return this.api.me().pipe(
      tap((user) => {
        if (this.getToken() === token) {
          if (this.isBrowser()) localStorage.setItem('user', JSON.stringify(user));
          this.cacheVerification(user, token);
        }
      }),
      map((user) => user),
      catchError((error: unknown) => {
        if (typeof error === 'object' && error !== null && 'status' in error && error.status === 401) {
          this.clear();
          return of(null);
        }
        return throwError(() => error);
      }),
    );
  }

  clear() {
    if (!this.isBrowser()) return;
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    this.clearVerificationCache();
  }

  private cacheVerification(user: ApiUser, token: string): void {
    this.verifiedUser = user;
    this.verifiedToken = token;
    this.verifiedAt = Date.now();
  }

  private clearVerificationCache(): void {
    this.verifiedUser = null;
    this.verifiedToken = '';
    this.verifiedAt = 0;
  }
}
