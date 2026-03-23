import { HttpClient, HttpInterceptorFn, HttpRequest } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, switchMap, throwError } from 'rxjs';
import { AuthService, LoginResponse } from './auth';
import { Router } from '@angular/router';
import { ROUTES, API } from '../constants/app.const';
import { environment } from '../environments/environment';
import { LanguageService } from './language';
import { MatDialog } from '@angular/material/dialog';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const http = inject(HttpClient);
  const lang = inject(LanguageService);
  const dialog = inject(MatDialog);

  const reqWithHeaders = req.clone({
    setHeaders: {
      'Accept-Language': lang.current(),
      ...(auth.getAccessToken() ? { Authorization: `Bearer ${auth.getAccessToken()}` } : {})
    }
  });

  return next(addToken(req, auth.getAccessToken())).pipe(
    catchError(err => {
      if (err.status === API.STATUS_CODE.INTERNAL_SERVER_ERROR) {
        if (auth.getAccessToken()) auth.logout();
        dialog.closeAll();
        router.navigate([ROUTES.SYSTEM_ERROR]);
        return throwError(() => err);
      }
      if (err.status === API.STATUS_CODE.UNAUTHORIZED) {
        return http.post<LoginResponse>(
          `${environment.apiUrl}/${API.END_POINT.REFRESH_TOKEN}`,
          { refreshToken: auth.getRefreshToken() }
        ).pipe(
          switchMap(res => {
            auth.saveTokens(res);
            return next(reqWithHeaders);
          }),
          catchError(() => {
            auth.logout();
            router.navigate([ROUTES.LOGIN]);
            return throwError(() => err);
          })
        );
      }
      return throwError(() => err);
    })
  );
};

function addToken(req: HttpRequest<unknown>, token: string) {
  return req.clone({
    setHeaders: { Authorization: `Bearer ${token}` }
  });
}
