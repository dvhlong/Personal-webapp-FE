import { HttpClient, HttpInterceptorFn, HttpRequest } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, switchMap, throwError } from 'rxjs';
import { AuthService, LoginResponse } from './auth';
import { Router } from '@angular/router';
import { ROUTES, API, I18N } from '../constants/app.const';
import { environment } from '../environments/environment';
import { LanguageService } from './language';
import { MatDialog } from '@angular/material/dialog';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const http = inject(HttpClient);
  const lang = inject(LanguageService);
  const dialog = inject(MatDialog);
  const toastr = inject(ToastrService);
  const translate = inject(TranslateService);

  return next(getReqWithHeaders(req, lang, auth)).pipe(
    catchError(err => {
      if (err.status === API.STATUS_CODE.INTERNAL_SERVER_ERROR) {
        if (auth.getAccessToken()) auth.logout();
        dialog.closeAll();
        router.navigate([ROUTES.SYSTEM_ERROR]);
        return throwError(() => err);
      }
      if (err.status === API.STATUS_CODE.UNAUTHORIZED) {
        if (isAuthEndpoint(req.url)) {
          return throwError(() => err);
        }
        let refreshToken = auth.getRefreshToken();
        if (!refreshToken) {
          fnNoToken(auth, toastr, translate, router);
          return throwError(() => err);
        }
        return http.post<LoginResponse>(
          `${environment.apiUrl}/${API.END_POINT.REFRESH_TOKEN}`,
          { refreshToken: auth.getRefreshToken() }
        ).pipe(
          switchMap(res => {
            auth.saveTokens(res);
            return next(getReqWithHeaders(req, lang, auth));
          }),
          catchError(() => {
            fnNoToken(auth, toastr, translate, router);
            return throwError(() => err);
          })
        );
      }
      return throwError(() => err);
    })
  );
};

export const authEndpoints = [
  API.END_POINT.LOGIN,
  API.END_POINT.REFRESH_TOKEN
];

function isAuthEndpoint(url: string): boolean {
  return authEndpoints.some(endpoint => url.includes(endpoint));
}

function fnNoToken(auth: AuthService, toastr: ToastrService, translate: TranslateService, router: Router) {
  auth.logout();
  toastr.error(
    translate.instant(I18N.AUTH.SESSION_EXPIRED),
    translate.instant(I18N.AUTH.SESSION_EXPIRED_TITLE)
  );
  router.navigate([ROUTES.LOGIN]);
}

function getReqWithHeaders(req: HttpRequest<unknown>, lang: LanguageService, auth: AuthService) {
  return req.clone({
    setHeaders: {
      'Accept-Language': lang.current(),
      ...(auth.getAccessToken() ? { Authorization: `Bearer ${auth.getAccessToken()}` } : {})
    }
  });
}
