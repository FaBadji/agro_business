import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { API_URL } from '../services/api.service';
import { AuthService } from '../services/auth';

/**
 * Intercepteur HTTP : chaque requête envoyée vers l'API Laravel reçoit
 * automatiquement l'en-tête "Authorization: Bearer <token>" si un token
 * Sanctum est présent dans le localStorage.
 */
export const apiInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);

  let request = req.clone({ setHeaders: { Accept: 'application/json' } });

  if (req.url.startsWith(API_URL)) {
    const token = auth.getToken();
    if (token) {
      request = request.clone({ setHeaders: { Authorization: `Bearer ${token}` } });
    }
  }

  return next(request);
};
