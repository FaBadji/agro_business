import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom, of, throwError } from 'rxjs';
import { ApiService, ApiUser } from './api.service';
import { AuthService } from './auth';

describe('AuthService', () => {
  const api = {
    me: vi.fn(),
  };

  beforeEach(() => {
    localStorage.clear();
    api.me.mockReset();
    TestBed.configureTestingModule({
      providers: [
        { provide: PLATFORM_ID, useValue: 'browser' },
        { provide: ApiService, useValue: api },
      ],
    });
  });

  it('confirms a stored token with Laravel and refreshes the user', async () => {
    const user: ApiUser = {
      id: 12,
      nom: 'Fall',
      prenom: 'Awa',
      telephone: '776667788',
      role: { id: 1, nom: 'client' },
    };
    localStorage.setItem('token', 'valid-token');
    api.me.mockReturnValue(of(user));

    await firstValueFrom(TestBed.inject(AuthService).verifySession());

    expect(api.me).toHaveBeenCalledOnce();
    expect(JSON.parse(localStorage.getItem('user') ?? 'null')).toEqual(user);
  });

  it('clears a token rejected by Laravel', async () => {
    localStorage.setItem('token', 'expired-token');
    api.me.mockReturnValue(throwError(() => ({ status: 401 })));

    const user = await firstValueFrom(TestBed.inject(AuthService).verifySession());

    expect(user).toBeNull();
    expect(localStorage.getItem('token')).toBeNull();
  });
});
