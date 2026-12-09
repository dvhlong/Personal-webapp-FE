import { CanActivateFn, Router } from "@angular/router";
import { AuthService } from "./auth";
import { inject } from "@angular/core";
import { ROUTES } from "../constants/app.const";
import { catchError, map, of } from "rxjs";

export const authGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  if (!auth.getAccessToken()) {
    void router.navigate([ROUTES.LOGIN]);
    return false;
  }

  if (auth.loginInfo()) return true;

  return auth.fetchMe().pipe(
    map(() => true),
    catchError(() => {
      auth.logout();
      void router.navigate([ROUTES.LOGIN]);
      return of(false);
    })
  );
};
