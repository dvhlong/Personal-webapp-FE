import { CanActivateFn, Router } from "@angular/router";
import { AuthService } from "./auth";
import { inject } from "@angular/core";
import { API, ROUTES } from "../constants/app.const";
import { catchError, map, of } from "rxjs";
import { HttpErrorResponse } from "@angular/common/http";

export const guestGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  // If you access login page but loginInfo and token are exists -> navigate directly to HOME
  if (auth.loginInfo() && auth.getAccessToken()) {
    return router.createUrlTree([ROUTES.HOME]);
  }

  // If you reload login page, loginInfo isn't exists but accessToken are exists -> call fetchMe() to check session was expired
  if (auth.getAccessToken()) {
    return auth.fetchMe().pipe(
      map(() => router.createUrlTree([ROUTES.HOME])),
      catchError(() => {
        auth.logout();
        return of(false);
      })
    );
  }

  return true;
};

export const authGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  // If accessToken isn't exists, auto back to login page
  if (!auth.getAccessToken()) {
    void router.navigate([ROUTES.LOGIN]);
    return false;
  }

  if (auth.loginInfo()) return true;

  // If loginInfo isn't exists but accessToken are exists -> call fetchMe() to check session was expired
  return auth.fetchMe().pipe(
    map(() => true),
    catchError((err: HttpErrorResponse) => {
      if (err.status === API.STATUS_CODE.CONNECTION_REFUSED && auth.loginInfo()) {
        return of(true)
      };
      auth.logout();
      void router.navigate([ROUTES.LOGIN]);
      return of(false);
    })
  );
};
