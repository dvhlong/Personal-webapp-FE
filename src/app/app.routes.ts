import { Routes } from '@angular/router';
import { LoginComponent } from '../pages/login/login';
import { ROUTES } from '../constants/app.const';
import { RegisterComponent } from '../pages/register/register';
import { SystemErrorComponent } from '../pages/system-error/system-error';
import { authGuard, guestGuard } from '../services/auth.guard';
import { HomeComponent } from '../pages/home/home';

export const routes: Routes = [
  { path: '', redirectTo: ROUTES.LOGIN, pathMatch: 'full' },
  { path: ROUTES.LOGIN, component: LoginComponent, canActivate: [guestGuard] },
  { path: ROUTES.REGISTER, component: RegisterComponent },
  { path: ROUTES.SYSTEM_ERROR, component: SystemErrorComponent },
  { path: ROUTES.HOME, component: HomeComponent, canActivate: [authGuard] }
];
