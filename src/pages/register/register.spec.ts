import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { MatDialog } from '@angular/material/dialog';
import { ToastrService } from 'ngx-toastr';
import { of } from 'rxjs';

import { RegisterComponent } from './register';
import { AuthService } from '../../services/auth';
import { MessageTranslateService } from '../../services/message';
import { ThemeService } from '../../services/theme';
import { ROUTES } from '../../constants/app.const';

describe('RegisterComponent', () => {
  let component: RegisterComponent;
  let auth: { register: ReturnType<typeof vi.fn> };
  let router: { navigate: ReturnType<typeof vi.fn> };
  let dialog: { open: ReturnType<typeof vi.fn> };
  let toastr: { success: ReturnType<typeof vi.fn> };

  beforeEach(async () => {
    auth = { register: vi.fn() };
    router = { navigate: vi.fn().mockResolvedValue(true) };
    toastr = { success: vi.fn() };
    dialog = {
      open: vi.fn().mockReturnValue({
        afterClosed: () => of(true),
      }),
    };

    await TestBed.configureTestingModule({
      imports: [RegisterComponent],
      providers: [
        { provide: AuthService, useValue: auth },
        { provide: Router, useValue: router },
        { provide: MatDialog, useValue: dialog },
        { provide: TranslateService, useValue: { instant: vi.fn(key => key) } },
        { provide: MessageTranslateService, useValue: {} },
        { provide: ToastrService, useValue: toastr },
        { provide: ThemeService, useValue: {} },
      ],
    }).compileComponents();

    component = TestBed.createComponent(RegisterComponent).componentInstance;
  });

  it('Init invalid form when blank', () => {
    expect(component.form.valid).toBe(false);
  });

  it('Check email, username and password', () => {
    component.form.patchValue({
      name: 'Nguyen Van A',
      email: 'khong-phai-email',
      username: 'user_1',
      password: 'short',
      confirmPassword: 'short',
    });

    expect(component.form.get('email')?.hasError('email')).toBe(true);
    expect(component.form.get('username')?.hasError('alphaNumeric')).toBe(true);
    expect(component.form.get('password')?.hasError('minlength')).toBe(true);
  });

  it('Notify error when passwords do not match', () => {
    component.form.patchValue({
      name: 'Nguyen Van A',
      email: 'a@example.com',
      username: 'user1',
      password: 'password1',
      confirmPassword: 'password2',
    });

    expect(component.form.get('confirmPassword')?.hasError('passwordMismatch')).toBe(true);
    expect(component.form.valid).toBe(false);
  });

  it('Send valid form, open OTP dialog and navigate after confirm successful', () => {
    auth.register.mockReturnValue(of({}));
    component.form.patchValue({
      name: 'Nguyen Van A',
      email: 'a@example.com',
      username: 'user1',
      password: 'password1',
      confirmPassword: 'password1',
    });

    component.onRegister();

    expect(auth.register).toHaveBeenCalledWith(
      'Nguyen Van A',
      'a@example.com',
      'user1',
      'password1',
      'password1',
    );
    expect(dialog.open).toHaveBeenCalled();
    expect(toastr.success).toHaveBeenCalled();
    expect(router.navigate).toHaveBeenCalledWith([ROUTES.LOGIN]);
  });

  it('Not call api if form is invalid', () => {
    component.onRegister();

    expect(auth.register).not.toHaveBeenCalled();
  });

  it('Navigate to login page', () => {
    component.navigateToLogin();

    expect(router.navigate).toHaveBeenCalledWith([ROUTES.LOGIN]);
  });
});
