import { HttpClient, HttpEvent, HttpHandlerFn, HttpInterceptorFn, HttpRequest } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, Observable, switchMap, throwError } from 'rxjs';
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
        return handleInternalServerError(auth, dialog, router, err);
      }
      if (err.status === API.STATUS_CODE.FORBIDDEN) {
        toastr.error(
          translate.instant(err.error.code)
        );
        return throwError(() => err);
      }
      if (err.status === API.STATUS_CODE.CONNECTION_REFUSED) {
        toastr.error(
          translate.instant(I18N.MESSAGE.ERROR.CONNECTION_REFUSED)
        );
        return throwError(() => err);
      }
      if (err.status === API.STATUS_CODE.UNAUTHORIZED) {
        return handleUnauthorized(
          {req, err, auth, toastr, translate, router, http, next, lang}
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

function handleInternalServerError(
  auth: AuthService, dialog: MatDialog, router: Router, err: any
): Observable<HttpEvent<unknown>> {
  if (auth.getAccessToken()) auth.logout();
  dialog.closeAll();
  void router.navigate([ROUTES.SYSTEM_ERROR]);
  return throwError(() => err);
}

interface UnauthorizedContext {
  req: HttpRequest<unknown>;
  err: unknown;
  auth: AuthService;
  toastr: ToastrService;
  translate: TranslateService;
  router: Router;
  http: HttpClient;
  next: HttpHandlerFn;
  lang: LanguageService;
}

function handleUnauthorized(ctx: UnauthorizedContext): Observable<HttpEvent<unknown>> {
  const {req, err, auth, toastr, translate, router, http, next, lang} = ctx;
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

function isAuthEndpoint(url: string): boolean {
  return authEndpoints.some(endpoint => url.includes(endpoint));
}

function fnNoToken(auth: AuthService, toastr: ToastrService, translate: TranslateService, router: Router) {
  auth.logout();
  toastr.error(
    translate.instant(I18N.MESSAGE.ERROR.SESSION_EXPIRED)
  );
  void router.navigate([ROUTES.LOGIN]);
}

function getReqWithHeaders(req: HttpRequest<unknown>, lang: LanguageService, auth: AuthService) {
  return req.clone({
    setHeaders: {
      'Accept-Language': lang.current(),
      ...(auth.getAccessToken() ? { Authorization: `Bearer ${auth.getAccessToken()}` } : {})
    }
  });
}
