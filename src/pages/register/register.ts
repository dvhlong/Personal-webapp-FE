import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, AbstractControl, ValidationErrors } from '@angular/forms';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { Common, ROUTES, I18N } from '../../constants/app.const';
import { AuthService } from '../../services/auth';
import { MatDialog } from '@angular/material/dialog';
import { OtpDialogComponent } from '../../components/otp-dialog/otp-dialog';

function passwordMatchValidator(control: AbstractControl): ValidationErrors | null {
  const password = control.get('password')?.value;
  const confirmPassword = control.get('confirmPassword')?.value;
  if (password !== confirmPassword) {
    control.get('confirmPassword')?.setErrors({ passwordMismatch: true });
    return { passwordMismatch: true };
  }

  control.get('confirmPassword')?.setErrors(null);
  return null;
}

@Component({
  selector: 'app-register',
  templateUrl: './register.html',
  styleUrl: './register.scss',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    TranslateModule
  ]
})
export class RegisterComponent {
  form: FormGroup;
  hidePassword = true;
  hideConfirmPassword = true;
  errorMessage = Common.EMPTY_SRING;
  protected readonly I18N = I18N;

  constructor(
    private readonly fb: FormBuilder,
    private readonly router: Router,
    private readonly auth: AuthService,
    private readonly translate: TranslateService,
    private readonly dialog: MatDialog
  ) {
    this.form = this.fb.group({
      name: [Common.INPUT_DEFAULT_VALUE_EMPTY, Validators.required],
      email: [Common.INPUT_DEFAULT_VALUE_EMPTY, [Validators.required, Validators.email]],
      password: [Common.INPUT_DEFAULT_VALUE_EMPTY, [Validators.required, Validators.minLength(8)]],
      confirmPassword: [Common.INPUT_DEFAULT_VALUE_EMPTY, Validators.required]
    }, { validators: passwordMatchValidator });
  }

  onRegister() {
    if (this.form.valid) {
      this.errorMessage = Common.EMPTY_SRING;
      this.auth.register(
        this.form.value.name,
        this.form.value.email,
        this.form.value.password
      ).subscribe({
        next: () => {
          const dialogRef = this.dialog.open(OtpDialogComponent, {
            width: '400px',
            disableClose: true,
            data: { email: this.form.value.email }
          });
          dialogRef.afterClosed().subscribe(success => {
            if (success) void this.router.navigate([ROUTES.LOGIN]);
          });
        },
        error: (err) => this.errorMessage = err.error?.message ?? this.translate.instant(I18N.MESSAGE.ERROR.REGISTER_FAILED)
      });
    }
  }

  navigateToLogin() {
    this.router.navigate([ROUTES.LOGIN]);
  }
}
