import { inject } from '@angular/core';
import { CanActivateChildFn, CanActivateFn, Router } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { AuthService, dashboardRouteForRole } from './auth';

function verifierAcces(requiredRole: 'client' | 'agriculteur' | 'admin' | undefined, url: string) {
  const auth = inject(AuthService);
  const router = inject(Router);

  return auth.verifySession().pipe(
    map((user) => {
      if (!user) {
        return router.createUrlTree(['/inscription']);
      }

      if (!requiredRole || user.role?.nom === requiredRole) {
        return true;
      }

      return router.parseUrl(dashboardRouteForRole(user.role?.nom));
    }),
    catchError(() =>
      of(
        router.createUrlTree(['/connexion'], {
          queryParams: { verification: 'indisponible', returnUrl: url },
        }),
      ),
    ),
  );
}

function sessionGuard(requiredRole?: 'client' | 'agriculteur' | 'admin'): CanActivateFn {
  return (_route, state) => verifierAcces(requiredRole, state.url);
}

function sessionChildGuard(requiredRole: 'client' | 'agriculteur' | 'admin'): CanActivateChildFn {
  return (_childRoute, state) => verifierAcces(requiredRole, state.url);
}

/** Vérifie le token Sanctum auprès du backend avant d'ouvrir une page privée. */
export const authGuard = sessionGuard();

/** Réserve l'espace client aux comptes client authentifiés. */
export const clientGuard = sessionGuard('client');

/** Réserve l'espace agriculteur aux comptes agriculteur authentifiés. */
export const agriculteurGuard = sessionGuard('agriculteur');

/** Réserve l'administration aux comptes administrateur authentifiés. */
export const adminGuard = sessionGuard('admin');

/** Revalide aussi le rôle à chaque navigation vers une page enfant protégée. */
export const clientChildGuard = sessionChildGuard('client');
export const agriculteurChildGuard = sessionChildGuard('agriculteur');

/** Empêche un utilisateur déjà connecté de revenir aux formulaires d'accès. */
export const guestGuard: CanActivateFn = (_route, _state) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  return auth.verifySession().pipe(
    map((user) => {
      if (!user) {
        return true;
      }

      const destination = dashboardRouteForRole(user.role?.nom);
      return destination === '/inscription' ? true : router.parseUrl(destination);
    }),
    // L'indisponibilitÃ© du serveur ne doit pas bloquer l'accÃ¨s aux formulaires
    // d'inscription et de connexion : ils permettent de rÃ©tablir la session.
    catchError(() => of(true)),
  );
};
