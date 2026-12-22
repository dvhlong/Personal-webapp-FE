import { Injectable, signal } from '@angular/core';
import { ApiService } from './api';
import { tap } from 'rxjs';
import { API, ROUTES } from '../constants/app.const';
import { Router } from '@angular/router';

export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  loginInfo: LoginInfo;
}

export interface LoginInfo {
  name: string;
  email: string;
  roles: string[];
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  constructor(
    private readonly api: ApiService,
    private readonly router: Router
  ) {}

  readonly loginInfo = signal<LoginInfo | null>(null);

  hasRole(role: string): boolean {
    const info = this.loginInfo();
    return info?.roles?.includes(role) ?? false;
  }

  login(email: string, password: string) {
    return this.api.post<LoginResponse>(API.END_POINT.LOGIN, { email, password }).pipe(
      tap(res => this.saveTokens(res))
    );
  }

  refreshToken() {
    const refreshToken = this.getRefreshToken();
    return this.api.post<LoginResponse>(API.END_POINT.REFRESH_TOKEN, refreshToken ).pipe(
      tap(res => this.saveTokens(res))
    );
  }

  logout() {
    document.cookie = 'accessToken=; Max-Age=0; path=/';
    document.cookie = 'refreshToken=; Max-Age=0; path=/';
    this.loginInfo.set(null);
    void this.router.navigate([ROUTES.LOGIN]);
  }

  getAccessToken(): string {
    return this.getCookie('accessToken');
  }

  getRefreshToken(): string {
    return this.getCookie('refreshToken');
  }

  public saveTokens(res: LoginResponse) {
    document.cookie = `accessToken=${res.accessToken}; path=/; SameSite=Strict`;
    document.cookie = `refreshToken=${res.refreshToken}; path=/; SameSite=Strict`;
    this.loginInfo.set(res.loginInfo);
  }

  fetchMe() {
    return this.api.get<LoginInfo>(API.END_POINT.ME).pipe(
      tap(info => this.loginInfo.set(info))
    );
  }

  private getCookie(name: string): string {
    return document.cookie.split('; ').find(r => r.startsWith(`${name}=`))?.split('=')[1] ?? '';
  }

  register(name: string, email: string, username: string, password: string, confirmPassword: string) {
    return this.api.post<LoginResponse>(API.END_POINT.REGISTER, { name, email, username, password, confirmPassword });
  }

  verifyOtp(email: string, otp: string) {
    return this.api.post<void>(API.END_POINT.VERIFY_OTP, { email, otp });
  }

  resendOtp(email: string) {
    return this.api.post<void>(API.END_POINT.RESEND_OTP, { email });
  }
}
