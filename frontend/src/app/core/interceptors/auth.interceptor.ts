import { DOCUMENT } from '@angular/common';
import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth.service';

export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const token = inject(AuthService).session()?.accessToken;
  const origin = inject(DOCUMENT).defaultView?.location.origin;
  if (!token || !origin) return next(request);

  try {
    const url = new URL(request.url, origin);
    const isCrimeTrackApi = url.origin === origin && url.pathname.startsWith('/api/');
    if (!isCrimeTrackApi) return next(request);
  } catch {
    return next(request);
  }

  return next(request.clone({ setHeaders: { Authorization: `Bearer ${token}` } }));
};
