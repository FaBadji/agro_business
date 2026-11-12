import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot, UrlTree, provideRouter } from '@angular/router';
import { Observable, firstValueFrom, of } from 'rxjs';
import { AuthService } from './auth';
import { adminGuard, authGuard, clientGuard } from './exiger-connexion';

describe('route guards', () => {
  const auth = {
    verifySession: vi.fn(),
  };

  beforeEach(() => {
    auth.verifySession.mockReset();
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: AuthService, useValue: auth }],
    });
  });

  async function runGuard(guard: typeof authGuard): Promise<boolean | UrlTree> {
    const result = TestBed.runInInjectionContext(() =>
      guard({} as ActivatedRouteSnapshot, { url: '/client' } as RouterStateSnapshot),
    );
    return firstValueFrom(result as Observable<boolean | UrlTree>);
  }

  it('redirects visitors without a valid backend session to registration', async () => {
    auth.verifySession.mockReturnValue(of(null));

    const result = await runGuard(authGuard);

    expect(TestBed.inject(Router).serializeUrl(result as UrlTree)).toBe('/inscription');
  });

  it('redirects an authenticated farmer away from the client area', async () => {
    auth.verifySession.mockReturnValue(of({ role: { nom: 'agriculteur' } }));

    const result = await runGuard(clientGuard);

    expect(TestBed.inject(Router).serializeUrl(result as UrlTree)).toBe('/agriculteur');
  });

  it('redirects a non-admin user away from administration', async () => {
    auth.verifySession.mockReturnValue(of({ role: { nom: 'client' } }));

    const result = await runGuard(adminGuard);

    expect(TestBed.inject(Router).serializeUrl(result as UrlTree)).toBe('/client');
  });
});
