import { Injectable } from '@angular/core';
import { ApiService } from './api';
import { tap } from 'rxjs';
import { API } from '../constants/app.const';

export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  constructor(private readonly api: ApiService) {}

  login(email: string, password: string) {
    return this.api.post<LoginResponse>(API.END_POINT.LOGIN, { email, password }).pipe(
      tap(res => this.saveTokens(res))
    );
  }

  refreshToken() {
    const token = this.getRefreshToken();
    return this.api.post<LoginResponse>(API.END_POINT.REFRESH_TOKEN, { refreshToken: token }).pipe(
      tap(res => this.saveTokens(res))
    );
  }

  logout() {
    document.cookie = 'accessToken=; Max-Age=0; path=/';
    document.cookie = 'refreshToken=; Max-Age=0; path=/';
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
  }

  private getCookie(name: string): string {
    return document.cookie.split('; ').find(r => r.startsWith(`${name}=`))?.split('=')[1] ?? '';
  }

  register(name: string, email: string, password: string) {
    return this.api.post<LoginResponse>(API.END_POINT.REGISTER, { name, email, password });
  }

  verifyOtp(email: string, otp: string) {
    return this.api.post<void>(API.END_POINT.VERIFY_OTP, { email, otp });
  }

  resendOtp(email: string) {
    return this.api.post<void>(API.END_POINT.RESEND_OTP, { email });
  }
}
