import { Routes } from '@angular/router';
import { LoginComponent } from '../pages/login/login';
import { ROUTES } from '../constants/app.const';
import { RegisterComponent } from '../pages/register/register';

export const routes: Routes = [
  { path: '', redirectTo: ROUTES.LOGIN, pathMatch: 'full' },
  { path: ROUTES.LOGIN, component: LoginComponent },
  { path: ROUTES.REGISTER, component: RegisterComponent }
];
